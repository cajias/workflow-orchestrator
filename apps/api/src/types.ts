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
  /** Zigflow workflow type name (from document.name in YAML) */
  workflowType?: string;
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

// Webhook types
export type WebhookEventType =
  | 'execution.started'
  | 'execution.completed'
  | 'execution.failed'
  | 'execution.cancelled';

export interface WebhookRegistration {
  id: string;
  url: string;
  events: WebhookEventType[];
  secret?: string;
  createdAt: string;
  active: boolean;
}

export interface CreateWebhookRequest {
  url: string;
  events: WebhookEventType[];
  secret?: string;
}

export interface WebhookPayload {
  id: string;
  event: WebhookEventType;
  timestamp: string;
  data: {
    executionId: string;
    workflowId: string;
    status: ExecutionStatus;
    error?: string;
    output?: Record<string, unknown>;
  };
}
