/**
 * Agent Execution Activities
 *
 * Activities for executing AI agents via the agent runtime.
 * Uses the agent-client library to communicate over WebSocket.
 */
import {
  AgentClient,
  type AgentClientEvent,
  type AgentConfig,
  type SDKMessage,
} from '@temp-workspace/agent-client';

import { agentRegistry } from '../agent-registry';

export interface AgentExecutionInput {
  /** URL of the agent runtime (e.g., http://localhost:3001) */
  runtimeUrl: string;
  /** Initial prompt to send to the agent */
  prompt: string;
  /** Optional session ID for resuming conversations */
  sessionId?: string;
  /** Optional task ID for tracking */
  taskId?: string;
  /** Agent configuration */
  config?: AgentConfig;
  /** Timeout in milliseconds (default: 5 minutes) */
  timeoutMs?: number;
}

export interface AgentExecutionResult {
  status: 'completed' | 'failed' | 'interrupted';
  messages: SDKMessage[];
  error?: string;
}

interface ExecutionContext {
  messages: SDKMessage[];
  timeoutId: ReturnType<typeof setTimeout>;
  resolve: (result: AgentExecutionResult) => void;
  client: AgentClient;
}

function createEventHandler(ctx: ExecutionContext) {
  return (event: AgentClientEvent): void => {
    switch (event.type) {
      case 'connected':
        break;
      case 'message': {
        const msg = event.data;
        ctx.messages.push(msg);
        if (msg.type === 'result') {
          clearTimeout(ctx.timeoutId);
          ctx.client.disconnect();
          ctx.resolve({ status: 'completed', messages: ctx.messages });
        }
        break;
      }
      case 'error':
        clearTimeout(ctx.timeoutId);
        ctx.client.disconnect();
        ctx.resolve({ status: 'failed', messages: ctx.messages, error: event.error });
        break;
      case 'disconnected':
        break;
    }
  };
}

/**
 * Execute an agent with the given prompt and wait for completion.
 */
// eslint-disable-next-line max-lines-per-function
export async function executeAgent(input: AgentExecutionInput): Promise<AgentExecutionResult> {
  const { runtimeUrl, prompt, sessionId, taskId, config, timeoutMs = 300000 } = input;
  const client = new AgentClient({ url: runtimeUrl, autoReconnect: false });
  const messages: SDKMessage[] = [];

  // Generate session ID if not provided
  const effectiveSessionId = sessionId ?? globalThis.crypto.randomUUID();

  // Register the session for interactive attach
  agentRegistry.register({
    sessionId: effectiveSessionId,
    wsUrl: runtimeUrl.replace(/^http/, 'ws') + '/ws',
    httpUrl: runtimeUrl,
    taskId,
    createdAt: new Date(),
    status: 'starting',
  });

  let resolveExecution: (result: AgentExecutionResult) => void;
  const executionPromise = new Promise<AgentExecutionResult>((resolve) => {
    resolveExecution = resolve;
  });

  const timeoutId = setTimeout(() => {
    client.disconnect();
    agentRegistry.update(effectiveSessionId, { status: 'failed' });
    resolveExecution({ status: 'failed', messages, error: `Timed out after ${timeoutMs}ms` });
  }, timeoutMs);

  const ctx: ExecutionContext = { messages, timeoutId, resolve: resolveExecution, client };
  const unsubscribe = client.onEvent(createEventHandler(ctx));

  try {
    await client.connect();
    agentRegistry.update(effectiveSessionId, { status: 'running' });
    if (config) await client.configure(config);
    client.send(prompt, effectiveSessionId);
    const result = await executionPromise;
    agentRegistry.update(effectiveSessionId, { status: 'stopped' });
    return result;
  } catch (error) {
    clearTimeout(timeoutId);
    unsubscribe();
    client.disconnect();
    agentRegistry.update(effectiveSessionId, { status: 'failed' });
    return {
      status: 'failed',
      messages,
      error: error instanceof Error ? error.message : 'Unknown',
    };
  }
}

/**
 * Interrupt a running agent execution.
 *
 * This sends an interrupt signal to the agent runtime, which will
 * stop the current execution gracefully.
 */
export async function interruptAgent(runtimeUrl: string): Promise<void> {
  const client = new AgentClient({
    url: runtimeUrl,
    autoReconnect: false,
  });

  try {
    await client.connect();
    client.interrupt();
    client.disconnect();
  } catch {
    // Ignore errors when interrupting
  }
}

/**
 * Check if the agent runtime is healthy.
 */
export async function checkAgentHealth(runtimeUrl: string): Promise<boolean> {
  try {
    const response = await globalThis.fetch(`${runtimeUrl}/health`);
    return response.ok;
  } catch {
    return false;
  }
}

/**
 * Get attach info for an agent session.
 * Returns the WebSocket URL that a UI can use to dial into the running agent.
 */
export function getAgentAttachInfo(
  sessionId: string
): { wsUrl: string; httpUrl: string } | undefined {
  return agentRegistry.getAttachInfo(sessionId);
}

/**
 * List all active agent sessions.
 */
export function listActiveSessions(): Array<{
  sessionId: string;
  taskId?: string;
  status: string;
  createdAt: Date;
}> {
  return agentRegistry.listActive().map((s) => ({
    sessionId: s.sessionId,
    taskId: s.taskId,
    status: s.status,
    createdAt: s.createdAt,
  }));
}

/**
 * Get agent session for a task.
 */
export function getSessionByTaskId(
  taskId: string
): { sessionId: string; wsUrl: string } | undefined {
  const session = agentRegistry.getByTaskId(taskId);
  if (!session) return undefined;
  return { sessionId: session.sessionId, wsUrl: session.wsUrl };
}
