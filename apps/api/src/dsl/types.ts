/**
 * Workflow DSL Types
 *
 * A simplified workflow DSL for defining agent-based workflows.
 * Based on concepts from the Serverless Workflow specification.
 */

/**
 * Root workflow definition.
 */
export interface WorkflowDSL {
  /** DSL version */
  version: '1.0';
  /** Workflow name */
  name: string;
  /** Optional description */
  description?: string;
  /** Input schema (JSON Schema) */
  input?: {
    properties?: Record<string, { type: string; description?: string }>;
    required?: string[];
  };
  /** Workflow tasks to execute */
  tasks: TaskDefinition[];
  /** Default timeout for agent tasks (ISO 8601 duration) */
  timeout?: string;
}

/**
 * Task definition - either an agent task or a control flow task.
 */
export type TaskDefinition = AgentTask | SequenceTask | ParallelTask | ConditionalTask;

/**
 * Agent task - runs a Claude Code agent with a prompt.
 */
export interface AgentTask {
  /** Task name (unique within workflow) */
  name: string;
  /** Task type */
  type: 'agent';
  /** Prompt to send to the agent */
  prompt: string;
  /** Optional runtime URL override */
  runtimeUrl?: string;
  /** Optional agent configuration */
  config?: {
    allowedTools?: string[];
    systemPrompt?: string;
    model?: string;
  };
  /** Timeout for this task (ISO 8601 duration) */
  timeout?: string;
  /** Whether to wait for completion before continuing */
  await?: boolean;
}

/**
 * Sequence task - runs tasks in order.
 */
export interface SequenceTask {
  name: string;
  type: 'sequence';
  tasks: TaskDefinition[];
}

/**
 * Parallel task - runs tasks concurrently.
 */
export interface ParallelTask {
  name: string;
  type: 'parallel';
  tasks: TaskDefinition[];
}

/**
 * Conditional task - runs tasks based on a condition.
 */
export interface ConditionalTask {
  name: string;
  type: 'conditional';
  /** JavaScript expression to evaluate */
  condition: string;
  /** Tasks to run if condition is true */
  then: TaskDefinition[];
  /** Tasks to run if condition is false */
  else?: TaskDefinition[];
}

/**
 * Compiled workflow ready for execution.
 */
export interface CompiledWorkflow {
  name: string;
  description?: string;
  inputSchema?: WorkflowDSL['input'];
  tasks: CompiledTask[];
}

/**
 * Compiled task with resolved configuration.
 */
export interface CompiledTask {
  name: string;
  type: 'agent' | 'sequence' | 'parallel' | 'conditional';
  prompt?: string;
  runtimeUrl?: string;
  config?: AgentTask['config'];
  timeoutMs?: number;
  await?: boolean;
  condition?: string;
  tasks?: CompiledTask[];
  thenTasks?: CompiledTask[];
  elseTasks?: CompiledTask[];
}
