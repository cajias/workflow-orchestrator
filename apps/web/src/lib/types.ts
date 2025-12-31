/**
 * Workflow DSL Types
 */
export interface WorkflowDSL {
  version: '1.0';
  name: string;
  description?: string;
  input?: {
    properties?: Record<string, { type: string; description?: string }>;
    required?: string[];
  };
  tools?: ToolDefinition[];
  tasks: TaskDefinition[];
  timeout?: string;
}

export interface ToolDefinition {
  name: string;
  type: string;
  description?: string;
  requiresPermission?: boolean;
}

export type TaskDefinition = AgentTask | SequenceTask | ParallelTask | ConditionalTask;

export interface AgentTask {
  name: string;
  type: 'agent';
  agentType?: string;
  prompt: string;
  runtimeUrl?: string;
  config?: {
    allowedTools?: string[];
    systemPrompt?: string;
    model?: string;
  };
  timeout?: string;
  await?: boolean;
}

export interface SequenceTask {
  name: string;
  type: 'sequence';
  tasks: TaskDefinition[];
}

export interface ParallelTask {
  name: string;
  type: 'parallel';
  tasks: TaskDefinition[];
}

export interface ConditionalTask {
  name: string;
  type: 'conditional';
  condition: string;
  then: TaskDefinition[];
  else?: TaskDefinition[];
}

/**
 * API Types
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

export interface CreateWorkflowRequest {
  name: string;
  description?: string;
  yaml: string;
}

export interface RunWorkflowRequest {
  input?: Record<string, unknown>;
}

/**
 * MCP Types
 */
export interface McpServer {
  name: string;
  description: string;
  oauth: boolean;
  secrets: boolean;
  config: boolean;
  enabled: boolean;
}

export interface McpTool {
  name: string;
  server: string;
  description: string;
}

export interface McpToolDetails extends McpTool {
  arguments: McpToolArgument[];
}

export interface McpToolArgument {
  name: string;
  type: string;
  desc: string;
  required?: boolean;
}
