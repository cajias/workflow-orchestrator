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

export type AgentExecutionStatus = 'completed' | 'failed' | 'interrupted';

export interface AgentExecutionResult {
  status: AgentExecutionStatus;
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
 * Convert an HTTP URL to a WebSocket URL with the specified path.
 *
 * @param httpUrl - HTTP or HTTPS URL
 * @param path - Path to append (default: '/ws')
 * @returns WebSocket URL (ws:// or wss://)
 */
function getWebSocketUrl(httpUrl: string, path = '/ws'): string {
  const url = new URL(httpUrl);
  url.protocol = url.protocol === 'https:' ? 'wss:' : 'ws:';
  url.pathname = path;
  return url.toString();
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
    wsUrl: getWebSocketUrl(runtimeUrl),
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

// ============================================================================
// HTTP-based Agent Execution (for use with Zigflow/workflows)
// ============================================================================

export interface AgentSessionInput {
  /** URL of the agent runtime (e.g., http://agent-runtime:3000) */
  runtimeUrl: string;
  /** Prompt to send to the agent */
  prompt: string;
  /** Optional session ID (will be generated if not provided) */
  sessionId?: string;
  /** Workflow ID for signal routing (filled automatically if undefined) */
  workflowId?: string;
  /** Optional agent configuration */
  config?: {
    allowedTools?: string[];
    systemPrompt?: string | { type: 'preset'; preset: 'claude_code'; append?: string };
    model?: string;
  };
  /** Timeout in milliseconds */
  timeoutMs?: number;
}

export interface AgentSessionResult {
  status: 'completed' | 'failed' | 'interrupted';
  sessionId: string;
  error?: string;
}

/**
 * Execute an agent using the HTTP /execute endpoint.
 *
 * This is designed for use with Zigflow and other workflow DSLs that
 * need synchronous HTTP calls. The agent runtime will send signals
 * back to the workflow for real-time updates.
 */
export async function executeAgentWithSession(
  input: AgentSessionInput
): Promise<AgentSessionResult> {
  const { runtimeUrl, prompt, sessionId, workflowId, config, timeoutMs = 600000 } = input;

  const requestBody = {
    prompt,
    sessionId,
    workflowId,
    config,
    timeoutMs,
  };

  try {
    const response = await globalThis.fetch(`${runtimeUrl}/execute`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(requestBody),
    });

    if (!response.ok) {
      const errorText = await response.text();
      return {
        status: 'failed',
        sessionId: sessionId ?? 'unknown',
        error: `HTTP ${response.status}: ${errorText}`,
      };
    }

    const result = (await response.json()) as {
      sessionId: string;
      status: 'completed' | 'failed' | 'interrupted';
      error?: string;
    };

    return {
      status: result.status,
      sessionId: result.sessionId,
      error: result.error,
    };
  } catch (error) {
    return {
      status: 'failed',
      sessionId: sessionId ?? 'unknown',
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}
