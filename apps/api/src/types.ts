/**
 * API Types
 *
 * Shared types for the API layer.
 */

export interface WorkflowDefinition {
  id: string;
  name: string;
  description?: string;
  yaml: string;
  createdAt: string;
  updatedAt: string;
}

export interface WorkflowExecution {
  id: string;
  workflowId: string;
  workflowName: string;
  status: ExecutionStatus;
  startedAt: string;
  completedAt?: string;
  error?: string;
  input?: Record<string, unknown>;
  output?: Record<string, unknown>;
}

export type ExecutionStatus = 'pending' | 'running' | 'completed' | 'failed' | 'cancelled';

export interface AgentSessionInfo {
  sessionId: string;
  runtimeUrl: string;
  status: 'starting' | 'running' | 'completed' | 'failed';
  startedAt?: string;
  completedAt?: string;
}

export interface CreateWorkflowRequest {
  name: string;
  description?: string;
  yaml: string;
}

export interface RunWorkflowRequest {
  input?: Record<string, unknown>;
}

export interface ApiError {
  error: string;
  message: string;
  statusCode: number;
}
