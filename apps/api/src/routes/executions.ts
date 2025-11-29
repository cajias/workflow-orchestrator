/**
 * Execution Routes
 *
 * REST endpoints for managing workflow executions.
 * Interacts with Temporal to start, query, and cancel workflows.
 */
import { getWorkflowHandle, listWorkflowExecutions, startWorkflow } from '../temporal-client';
import type { AgentSessionInfo, RunWorkflowRequest, WorkflowExecution } from '../types';

const TASK_QUEUE = 'orchestrator';

function jsonResponse(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

function mapTemporalStatus(
  status: string
): 'pending' | 'running' | 'completed' | 'failed' | 'cancelled' {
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

function generateRandomSuffix(): string {
  const chars = 'abcdefghijklmnopqrstuvwxyz0123456789';
  let result = '';
  for (let i = 0; i < 6; i++) {
    // eslint-disable-next-line sonarjs/pseudo-random -- Not security critical
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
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
  const body = (await req.json()) as RunWorkflowRequest & {
    prompt: string;
    runtimeUrl?: string;
  };

  if (!body.prompt) {
    return jsonResponse({ error: 'validation_error', message: 'prompt is required' }, 400);
  }

  const workflowId = `exec-${Date.now()}-${generateRandomSuffix()}`;
  // eslint-disable-next-line sonarjs/no-clear-text-protocols -- Internal docker network
  const runtimeUrl = body.runtimeUrl ?? 'http://agent-runtime:3000';

  try {
    const result = await startWorkflow(workflowId, TASK_QUEUE, 'agentSessionWorkflow', [
      { prompt: body.prompt, runtimeUrl, sessionId: workflowId },
    ]);

    return jsonResponse(
      {
        id: result.workflowId,
        runId: result.runId,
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

    const execution: WorkflowExecution & {
      agentSession?: AgentSessionInfo | null;
      output?: string[];
    } = {
      id,
      workflowId: id,
      workflowName: describe.type,
      status: mapTemporalStatus(describe.status.name),
      startedAt: describe.startTime.toISOString(),
      completedAt: describe.closeTime?.toISOString(),
      agentSession,
      output,
    };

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
  const body = (await req.json()) as { message: string };

  if (!body.message) {
    return jsonResponse({ error: 'validation_error', message: 'message is required' }, 400);
  }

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

  const idMatch = /^\/executions\/([^/]+)(\/.*)?$/.exec(path);
  if (!idMatch) return null;

  const id = idMatch[1];
  const action = idMatch[2];

  if (!action && method === 'GET') return handleGetExecution(id);
  if (action === '/cancel' && method === 'POST') return handleCancelExecution(id, req);
  if (action === '/input' && method === 'POST') return handleSendInput(id, req);

  return null;
}
