/**
 * Workflow DSL Parser
 *
 * Parses YAML workflow definitions into executable workflows.
 */
import type {
  AgentTask,
  CompiledTask,
  CompiledWorkflow,
  ConditionalTask,
  ParallelTask,
  SequenceTask,
  TaskDefinition,
  WorkflowDSL,
} from './types';

// Simple YAML parser (basic implementation - in production use a proper YAML lib)
function parseYaml(yaml: string): unknown {
  // For now, we'll expect JSON or simple YAML
  // In production, use js-yaml or similar
  try {
    return JSON.parse(yaml);
  } catch {
    throw new Error('Invalid YAML format. Currently only JSON format is supported.');
  }
}

/**
 * Parse and validate a workflow definition from YAML.
 */
export function parseWorkflow(yamlContent: string): WorkflowDSL {
  const parsed = parseYaml(yamlContent);
  return validateWorkflowDSL(parsed);
}

/**
 * Validate a parsed workflow against the DSL schema.
 */
function validateWorkflowDSL(obj: unknown): WorkflowDSL {
  if (!obj || typeof obj !== 'object') {
    throw new Error('Workflow must be an object');
  }

  const workflow = obj as Record<string, unknown>;

  if (workflow.version !== '1.0') {
    throw new Error('Workflow version must be "1.0"');
  }

  if (typeof workflow.name !== 'string' || !workflow.name) {
    throw new Error('Workflow name is required');
  }

  if (!Array.isArray(workflow.tasks) || workflow.tasks.length === 0) {
    throw new Error('Workflow must have at least one task');
  }

  // Validate each task
  const validatedTasks = workflow.tasks.map((task, index) => validateTask(task, `tasks[${index}]`));

  return {
    version: '1.0',
    name: workflow.name,
    description: typeof workflow.description === 'string' ? workflow.description : undefined,
    input: validateInputSchema(workflow.input),
    tasks: validatedTasks,
    timeout: typeof workflow.timeout === 'string' ? workflow.timeout : undefined,
  };
}

function validateInputSchema(input: unknown): WorkflowDSL['input'] | undefined {
  if (!input) return undefined;
  if (typeof input !== 'object') throw new Error('Input schema must be an object');
  return input as WorkflowDSL['input'];
}

function validateTask(task: unknown, path: string): TaskDefinition {
  if (!task || typeof task !== 'object') {
    throw new Error(`${path}: Task must be an object`);
  }

  const t = task as Record<string, unknown>;

  if (typeof t.name !== 'string' || !t.name) {
    throw new Error(`${path}: Task name is required`);
  }

  if (typeof t.type !== 'string') {
    throw new Error(`${path}: Task type is required`);
  }

  switch (t.type) {
    case 'agent':
      return validateAgentTask(t, path);
    case 'sequence':
      return validateSequenceTask(t, path);
    case 'parallel':
      return validateParallelTask(t, path);
    case 'conditional':
      return validateConditionalTask(t, path);
    default:
      throw new Error(`${path}: Unknown task type "${String(t.type)}"`);
  }
}

function validateAgentTask(t: Record<string, unknown>, path: string): AgentTask {
  if (typeof t.prompt !== 'string' || !t.prompt) {
    throw new Error(`${path}: Agent task requires a prompt`);
  }

  return {
    name: t.name as string,
    type: 'agent',
    prompt: t.prompt,
    runtimeUrl: typeof t.runtimeUrl === 'string' ? t.runtimeUrl : undefined,
    config: t.config as AgentTask['config'],
    timeout: typeof t.timeout === 'string' ? t.timeout : undefined,
    await: typeof t.await === 'boolean' ? t.await : true,
  };
}

function validateSequenceTask(t: Record<string, unknown>, path: string): SequenceTask {
  if (!Array.isArray(t.tasks) || t.tasks.length === 0) {
    throw new Error(`${path}: Sequence task requires tasks array`);
  }

  return {
    name: t.name as string,
    type: 'sequence',
    tasks: t.tasks.map((task, i) => validateTask(task, `${path}.tasks[${i}]`)),
  };
}

function validateParallelTask(t: Record<string, unknown>, path: string): ParallelTask {
  if (!Array.isArray(t.tasks) || t.tasks.length === 0) {
    throw new Error(`${path}: Parallel task requires tasks array`);
  }

  return {
    name: t.name as string,
    type: 'parallel',
    tasks: t.tasks.map((task, i) => validateTask(task, `${path}.tasks[${i}]`)),
  };
}

function validateConditionalTask(t: Record<string, unknown>, path: string): ConditionalTask {
  if (typeof t.condition !== 'string' || !t.condition) {
    throw new Error(`${path}: Conditional task requires a condition`);
  }

  if (!Array.isArray(t.then) || t.then.length === 0) {
    throw new Error(`${path}: Conditional task requires then tasks`);
  }

  return {
    name: t.name as string,
    type: 'conditional',
    condition: t.condition,
    then: t.then.map((task, i) => validateTask(task, `${path}.then[${i}]`)),
    else: Array.isArray(t.else)
      ? t.else.map((task, i) => validateTask(task, `${path}.else[${i}]`))
      : undefined,
  };
}

/**
 * Parse ISO 8601 duration to milliseconds.
 * Supports: PT1H, PT30M, PT1H30M, PT5M30S, etc.
 */
function parseDuration(duration: string): number {
  const match = /^PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?$/i.exec(duration);
  if (!match) {
    throw new Error(`Invalid duration format: ${duration}`);
  }

  const hours = parseInt(match[1] ?? '0', 10);
  const minutes = parseInt(match[2] ?? '0', 10);
  const seconds = parseInt(match[3] ?? '0', 10);

  return (hours * 60 * 60 + minutes * 60 + seconds) * 1000;
}

/**
 * Compile a validated workflow into an executable format.
 */
export function compileWorkflow(workflow: WorkflowDSL): CompiledWorkflow {
  const defaultTimeoutMs = workflow.timeout ? parseDuration(workflow.timeout) : 10 * 60 * 1000;

  return {
    name: workflow.name,
    description: workflow.description,
    inputSchema: workflow.input,
    tasks: workflow.tasks.map((task) => compileTask(task, defaultTimeoutMs)),
  };
}

function compileTask(task: TaskDefinition, defaultTimeoutMs: number): CompiledTask {
  switch (task.type) {
    case 'agent':
      return {
        name: task.name,
        type: 'agent',
        prompt: task.prompt,
        runtimeUrl: task.runtimeUrl,
        config: task.config,
        timeoutMs: task.timeout ? parseDuration(task.timeout) : defaultTimeoutMs,
        await: task.await ?? true,
      };

    case 'sequence':
      return {
        name: task.name,
        type: 'sequence',
        tasks: task.tasks.map((t) => compileTask(t, defaultTimeoutMs)),
      };

    case 'parallel':
      return {
        name: task.name,
        type: 'parallel',
        tasks: task.tasks.map((t) => compileTask(t, defaultTimeoutMs)),
      };

    case 'conditional':
      return {
        name: task.name,
        type: 'conditional',
        condition: task.condition,
        thenTasks: task.then.map((t) => compileTask(t, defaultTimeoutMs)),
        elseTasks: task.else?.map((t) => compileTask(t, defaultTimeoutMs)),
      };
  }
}
