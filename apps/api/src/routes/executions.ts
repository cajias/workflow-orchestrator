/**
 * Execution Routes
 *
 * REST endpoints for managing workflow executions.
 * Interacts with Temporal to start, query, and cancel workflows.
 */
import { CreateExecutionSchema, SendMessageSchema, validateRequest } from '../schemas';
import { getWorkflowHandle, listWorkflowExecutions, startWorkflow } from '../temporal-client';
import type { AgentSessionInfo, WorkflowExecution } from '../types';
import { generateRandomSuffix, jsonResponse } from '../utils';

import { dispatchWebhook } from './webhooks';

const TASK_QUEUE = 'workflow-orchestrator-queue';

// Track which executions have had completion webhooks dispatched
const dispatchedCompletions = new Set<string>();

type MappedStatus = 'pending' | 'running' | 'completed' | 'failed' | 'cancelled';

function mapTemporalStatus(status: string): MappedStatus {
  switch (status) {
    case 'RUNNING':
      return 'running';
    case 'COMPLETED':
      return 'completed';
    case 'FAILED':
    case 'TIMED_OUT':
      return 'failed';
    case 'CANCELLED':
    case 'TERMINATED':
      return 'cancelled';
    default:
      return 'pending';
  }
}

function isTerminalStatus(status: MappedStatus): boolean {
  return status === 'completed' || status === 'failed' || status === 'cancelled';
}

function dispatchCompletionWebhook(
  executionId: string,
  status: MappedStatus,
  error?: string
): void {
  if (dispatchedCompletions.has(executionId)) return;
  if (!isTerminalStatus(status)) return;

  dispatchedCompletions.add(executionId);

  let eventType: 'execution.completed' | 'execution.cancelled' | 'execution.failed';
  if (status === 'completed') {
    eventType = 'execution.completed';
  } else if (status === 'cancelled') {
    eventType = 'execution.cancelled';
  } else {
    eventType = 'execution.failed';
  }

  void dispatchWebhook(eventType, executionId, executionId, status, error);
}

async function handleListExecutions(): Promise<Response> {
  try {
    const workflowExecutions = await listWorkflowExecutions();

    const mapped: WorkflowExecution[] = workflowExecutions.map((e) => ({
      id: e.workflowId,
      workflowId: e.workflowId,
      workflowName: 'agentSessionWorkflow',
      status: mapTemporalStatus(e.status),
      startedAt: e.startTime.toISOString(),
      completedAt: e.closeTime?.toISOString(),
    }));

    return jsonResponse(mapped);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    return jsonResponse({ error: 'temporal_error', message }, 500);
  }
}

async function handleStartExecution(req: Request): Promise<Response> {
  const result = validateRequest(CreateExecutionSchema, await req.json());
  if (!result.success) {
    return jsonResponse({ error: 'validation_error', message: result.error }, 400);
  }
  const body = result.data;

  const workflowId = `exec-${Date.now()}-${generateRandomSuffix()}`;
  // eslint-disable-next-line sonarjs/no-clear-text-protocols -- Internal docker network
  const runtimeUrl = body.runtimeUrl ?? 'http://agent-runtime:3000';

  try {
    const workflowResult = await startWorkflow(workflowId, TASK_QUEUE, 'agentSessionWorkflow', [
      { prompt: body.prompt, runtimeUrl, sessionId: workflowId },
    ]);

    // Dispatch webhook for execution started
    void dispatchWebhook(
      'execution.started',
      workflowResult.workflowId,
      workflowResult.workflowId,
      'pending'
    );

    return jsonResponse(
      {
        id: workflowResult.workflowId,
        runId: workflowResult.runId,
        status: 'pending',
        startedAt: new Date().toISOString(),
      },
      201
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    return jsonResponse({ error: 'start_failed', message }, 500);
  }
}

async function handleGetExecution(id: string): Promise<Response> {
  try {
    const handle = await getWorkflowHandle(id);
    const describe = await handle.describe();

    let agentSession: AgentSessionInfo | null = null;
    let output: string[] = [];

    if (describe.status.name === 'RUNNING') {
      try {
        agentSession = await handle.query<AgentSessionInfo | null>('getAgentSession');
        output = await handle.query<string[]>('getAgentOutput');
      } catch {
        // Query may not be available yet
      }
    }

    const status = mapTemporalStatus(describe.status.name);

    const execution: WorkflowExecution & {
      agentSession?: AgentSessionInfo | null;
      output?: string[];
    } = {
      id,
      workflowId: id,
      workflowName: describe.type,
      status,
      startedAt: describe.startTime.toISOString(),
      completedAt: describe.closeTime?.toISOString(),
      agentSession,
      output,
    };

    // Dispatch completion webhook if terminal
    dispatchCompletionWebhook(id, status);

    return jsonResponse(execution);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    if (message.includes('not found')) {
      return jsonResponse({ error: 'not_found', message: 'Execution not found' }, 404);
    }
    return jsonResponse({ error: 'temporal_error', message }, 500);
  }
}

async function handleCancelExecution(id: string, req: Request): Promise<Response> {
  const body = (await req.json().catch(() => ({}))) as { reason?: string };

  try {
    const handle = await getWorkflowHandle(id);
    await handle.signal('cancel', body.reason ?? 'Cancelled by user');

    return jsonResponse({ success: true, message: 'Cancel signal sent' });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    if (message.includes('not found')) {
      return jsonResponse({ error: 'not_found', message: 'Execution not found' }, 404);
    }
    return jsonResponse({ error: 'cancel_failed', message }, 500);
  }
}

async function handleSendInput(id: string, req: Request): Promise<Response> {
  const result = validateRequest(SendMessageSchema, await req.json());
  if (!result.success) {
    return jsonResponse({ error: 'validation_error', message: result.error }, 400);
  }
  const body = result.data;

  try {
    const handle = await getWorkflowHandle(id);
    const agentSession = await handle.query<AgentSessionInfo | null>('getAgentSession');

    if (!agentSession) {
      return jsonResponse({ error: 'no_session', message: 'Agent session not started yet' }, 400);
    }

    await handle.signal('userInput', { sessionId: agentSession.sessionId, message: body.message });

    return jsonResponse({ success: true, message: 'Input sent to agent' });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    return jsonResponse({ error: 'input_failed', message }, 500);
  }
}

/**
 * Handle execution routes.
 */
// eslint-disable-next-line complexity -- Router pattern requires multiple path checks
export async function handleExecutionRoute(req: Request, path: string): Promise<Response | null> {
  const method = req.method;

  if (path === '/executions') {
    if (method === 'GET') return handleListExecutions();
    if (method === 'POST') return handleStartExecution(req);
    return null;
  }

  // Match /executions/:id or /executions/:id/action
  // Use simple pattern to avoid ReDoS with possessive quantifier
  if (!path.startsWith('/executions/')) return null;

  const parts = path.substring('/executions/'.length).split('/');
  if (parts.length === 0 || parts.length > 2) return null;

  const id = parts[0];
  const action = parts[1] ? `/${parts[1]}` : undefined;

  // Validate ID format (alphanumeric, hyphens, underscores only)
  if (!id || !/^[\w-]{1,100}$/.test(id)) return null;

  if (!action && method === 'GET') return handleGetExecution(id);
  if (action === '/cancel' && method === 'POST') return handleCancelExecution(id, req);
  if (action === '/input' && method === 'POST') return handleSendInput(id, req);

  return null;
}
