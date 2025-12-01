/**
 * Agent Session Workflow
 *
 * A workflow designed for executing Claude Code agents with real-time
 * session tracking. The UI can query this workflow to discover agent
 * session info and observe output.
 */
import { proxyActivities, defineSignal, defineQuery, setHandler } from '@temporalio/workflow';

import type * as activities from '../activities';

// Activity proxy with extended timeout for agent execution
const { executeAgentWithSession } = proxyActivities<typeof activities>({
  startToCloseTimeout: '30 minutes',
  heartbeatTimeout: '1 minute',
  retry: { maximumAttempts: 1 },
});

// ============================================================================
// Types
// ============================================================================

export interface AgentOutputPayload {
  sessionId: string;
  chunk: string;
}

export interface AgentCompletePayload {
  sessionId: string;
  status: 'completed' | 'failed' | 'interrupted';
  error?: string;
}

export interface UserInputPayload {
  sessionId: string;
  message: string;
}

export type AgentSessionStatus =
  | 'pending'
  | 'starting'
  | 'running'
  | 'completed'
  | 'failed'
  | 'cancelled';

export interface AgentSessionInfo {
  sessionId: string;
  runtimeUrl: string;
  status: AgentSessionStatus;
  startedAt?: string;
  completedAt?: string;
}

export interface WorkflowState {
  status: AgentSessionStatus;
  agentSession: AgentSessionInfo | null;
  output: string[];
  error?: string;
  startedAt: string;
  completedAt?: string;
}

export interface AgentSessionInput {
  prompt: string;
  runtimeUrl: string;
  sessionId?: string;
  timeoutMs?: number;
  config?: {
    allowedTools?: string[];
    systemPrompt?: string;
    model?: string;
  };
}

export interface AgentSessionResult {
  status: 'completed' | 'failed' | 'cancelled' | 'timeout';
  sessionId: string;
  error?: string;
}

// ============================================================================
// Signals & Queries
// ============================================================================

export const agentOutputSignal = defineSignal<[AgentOutputPayload]>('agentOutput');
export const agentCompleteSignal = defineSignal<[AgentCompletePayload]>('agentComplete');
export const userInputSignal = defineSignal<[UserInputPayload]>('userInput');
export const cancelSignal = defineSignal<[string]>('cancel');

export const getStatusQuery = defineQuery<WorkflowState>('getStatus');
export const getAgentSessionQuery = defineQuery<AgentSessionInfo | null>('getAgentSession');
export const getAgentOutputQuery = defineQuery<string[]>('getAgentOutput');

// ============================================================================
// Constants
// ============================================================================

const MAX_OUTPUT_BUFFER = 500;
const DEFAULT_TIMEOUT_MS = 10 * 60 * 1000;

// ============================================================================
// Workflow Implementation
// ============================================================================

export async function agentSessionWorkflow(input: AgentSessionInput): Promise<AgentSessionResult> {
  const sessionId = input.sessionId ?? generateSessionId();
  const timeoutMs = input.timeoutMs ?? DEFAULT_TIMEOUT_MS;

  const state: WorkflowState = {
    status: 'pending',
    agentSession: null,
    output: [],
    startedAt: new Date().toISOString(),
  };

  // Register handlers
  registerSignalHandlers(state, sessionId);
  registerQueryHandlers(state);

  // Initialize session
  state.status = 'starting';
  state.agentSession = {
    sessionId,
    runtimeUrl: input.runtimeUrl,
    status: 'starting',
    startedAt: new Date().toISOString(),
  };

  try {
    state.status = 'running';
    state.agentSession.status = 'running';

    const result = await executeAgentWithSession({
      runtimeUrl: input.runtimeUrl,
      prompt: input.prompt,
      sessionId,
      workflowId: undefined,
      config: input.config,
      timeoutMs,
    });

    // Map activity status to workflow result status
    const resultStatus = result.status === 'interrupted' ? 'cancelled' : result.status;
    updateStateOnComplete(state, result.status, result.error);
    return { status: resultStatus, sessionId, error: result.error };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    updateStateOnComplete(state, 'failed', errorMessage);
    return { status: 'failed', sessionId, error: errorMessage };
  }
}

function registerSignalHandlers(state: WorkflowState, sessionId: string): void {
  setHandler(agentOutputSignal, (payload: AgentOutputPayload) => {
    if (payload.sessionId === sessionId) {
      state.output.push(payload.chunk);
      if (state.output.length > MAX_OUTPUT_BUFFER) {
        state.output.shift();
      }
    }
  });

  setHandler(agentCompleteSignal, (payload: AgentCompletePayload) => {
    if (payload.sessionId === sessionId) {
      state.status = payload.status === 'completed' ? 'completed' : 'failed';
      state.completedAt = new Date().toISOString();
      if (payload.error) state.error = payload.error;
    }
  });

  setHandler(userInputSignal, () => {
    // User input handled by agent runtime directly
  });

  setHandler(cancelSignal, (reason: string) => {
    state.status = 'cancelled';
    state.completedAt = new Date().toISOString();
    state.error = reason;
  });
}

function registerQueryHandlers(state: WorkflowState): void {
  setHandler(getStatusQuery, () => state);
  setHandler(getAgentSessionQuery, () => state.agentSession);
  setHandler(getAgentOutputQuery, () => state.output);
}

function updateStateOnComplete(
  state: WorkflowState,
  status: 'completed' | 'failed' | 'interrupted',
  error?: string
): void {
  state.status = status === 'completed' ? 'completed' : 'failed';
  state.completedAt = new Date().toISOString();
  if (error) state.error = error;

  if (state.agentSession) {
    state.agentSession.status = state.status;
    state.agentSession.completedAt = state.completedAt;
  }
}

function generateSessionId(): string {
  const chars = 'abcdefghijklmnopqrstuvwxyz0123456789';
  let result = 'sess-';
  for (let i = 0; i < 8; i++) {
    // eslint-disable-next-line sonarjs/pseudo-random -- Not security critical, just for session identification
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}
