/**
 * Task Execution Workflow
 *
 * Orchestrates the execution of a single coding task by an AI agent.
 * Handles the full lifecycle: context fetching, tool discovery, agent execution,
 * human approval, and change application.
 */
import {
  proxyActivities,
  defineSignal,
  defineQuery,
  setHandler,
  condition,
} from '@temporalio/workflow';

import type * as activities from '../activities';

// Proxy activities with retry configuration
const {
  fetchTaskContext,
  executeClaudeAgent,
  discoverTools,
  applyChanges,
  updateTaskStatus,
  sendApprovalNotification,
} = proxyActivities<typeof activities>({
  startToCloseTimeout: '10 minutes',
  retry: {
    maximumAttempts: 3,
    initialInterval: '1 second',
    backoffCoefficient: 2,
  },
});

// Signals for external control
export const approveChangesSignal = defineSignal<[boolean, string?]>('approveChanges');
export const cancelExecutionSignal = defineSignal<[string]>('cancelExecution');

// Queries for workflow state
export const getStatusQuery = defineQuery<WorkflowStatus>('getStatus');
export const getProposedChangesQuery =
  defineQuery<activities.ProposedChange[]>('getProposedChanges');

export interface TaskExecutionInput {
  taskId: string;
  taskSource: 'github' | 'api';
  domain?: string;
}

export interface WorkflowStatus {
  phase:
    | 'initializing'
    | 'fetching_context'
    | 'discovering_tools'
    | 'executing_agent'
    | 'awaiting_approval'
    | 'applying_changes'
    | 'completed'
    | 'failed'
    | 'cancelled';
  taskId: string;
  startedAt: string;
  lastUpdated: string;
  error?: string;
}

export interface TaskExecutionResult {
  status: 'completed' | 'failed' | 'cancelled' | 'rejected';
  prUrl?: string;
  error?: string;
  reasoning?: string;
}

interface WorkflowState {
  phase: WorkflowStatus['phase'];
  proposedChanges: activities.ProposedChange[];
  approvalReceived: boolean;
  approved: boolean;
  rejectionReason?: string;
  cancelled: boolean;
  cancelReason?: string;
  startedAt: string;
}

const APPROVAL_TIMEOUT_HOURS = 48;

function createCancelledResult(reason?: string): TaskExecutionResult {
  return { status: 'cancelled', error: reason };
}

// eslint-disable-next-line max-lines-per-function, complexity, sonarjs/cognitive-complexity
export async function taskExecutionWorkflow(
  input: TaskExecutionInput
): Promise<TaskExecutionResult> {
  const state: WorkflowState = {
    phase: 'initializing',
    proposedChanges: [],
    approvalReceived: false,
    approved: false,
    cancelled: false,
    startedAt: new Date().toISOString(),
  };

  // Register signal handlers
  setHandler(approveChangesSignal, (isApproved: boolean, reason?: string) => {
    state.approvalReceived = true;
    state.approved = isApproved;
    if (!isApproved) state.rejectionReason = reason;
  });

  setHandler(cancelExecutionSignal, (reason: string) => {
    state.cancelled = true;
    state.cancelReason = reason;
  });

  // Register query handlers
  setHandler(
    getStatusQuery,
    (): WorkflowStatus => ({
      phase: state.phase,
      taskId: input.taskId,
      startedAt: state.startedAt,
      lastUpdated: new Date().toISOString(),
    })
  );

  setHandler(getProposedChangesQuery, () => state.proposedChanges);

  try {
    // Phase 1: Fetch task context
    state.phase = 'fetching_context';
    if (state.cancelled) return createCancelledResult(state.cancelReason);
    const context = await fetchTaskContext(input.taskId);

    // Phase 2: Discover available tools
    state.phase = 'discovering_tools';
    if (state.cancelled) return createCancelledResult(state.cancelReason);
    const tools = await discoverTools(input.domain || 'default');

    // Phase 3: Execute Claude agent
    state.phase = 'executing_agent';
    if (state.cancelled) return createCancelledResult(state.cancelReason);
    const agentResult = await executeClaudeAgent(context, tools);

    if (agentResult.status === 'failed') {
      state.phase = 'failed';
      await updateTaskStatus(input.taskId, 'failed', 'Agent execution failed');
      return { status: 'failed', error: 'Agent execution failed' };
    }

    // Phase 4: Await human approval (if changes proposed)
    if (agentResult.status === 'needs_approval' && agentResult.proposedChanges.length > 0) {
      const approvalResult = await handleApprovalPhase(state, input, agentResult.proposedChanges);
      if (approvalResult) return approvalResult;
    }

    // Phase 5: Apply approved changes
    state.phase = 'applying_changes';
    if (state.cancelled) return createCancelledResult(state.cancelReason);

    let prUrl: string | undefined;
    if (state.proposedChanges.length > 0) {
      const result = await applyChanges(input.taskId, state.proposedChanges);
      prUrl = result.prUrl;
    }

    // Phase 6: Update task status
    state.phase = 'completed';
    const statusMsg = prUrl ? `Changes applied: ${prUrl}` : 'Task completed (no changes)';
    await updateTaskStatus(input.taskId, 'completed', statusMsg);

    return { status: 'completed', prUrl, reasoning: agentResult.reasoning };
  } catch (error) {
    state.phase = 'failed';
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    await updateTaskStatus(input.taskId, 'failed', errorMessage);
    return { status: 'failed', error: errorMessage };
  }
}

async function handleApprovalPhase(
  state: WorkflowState,
  input: TaskExecutionInput,
  changes: activities.ProposedChange[]
): Promise<TaskExecutionResult | null> {
  state.phase = 'awaiting_approval';
  state.proposedChanges = changes;

  await sendApprovalNotification(input.taskId, state.proposedChanges);

  const approvalTimeoutMs = APPROVAL_TIMEOUT_HOURS * 60 * 60 * 1000;
  const gotApproval = await condition(
    () => state.approvalReceived || state.cancelled,
    approvalTimeoutMs
  );

  if (state.cancelled) {
    state.phase = 'cancelled';
    await updateTaskStatus(input.taskId, 'cancelled', state.cancelReason || 'Cancelled by user');
    return createCancelledResult(state.cancelReason);
  }

  if (!gotApproval) {
    state.phase = 'failed';
    await updateTaskStatus(input.taskId, 'timeout', 'Approval timeout');
    return { status: 'failed', error: 'Approval timeout' };
  }

  if (!state.approved) {
    state.phase = 'completed';
    await updateTaskStatus(input.taskId, 'rejected', state.rejectionReason || 'Changes rejected');
    return { status: 'rejected', reasoning: state.rejectionReason };
  }

  return null;
}
