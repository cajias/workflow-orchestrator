/**
 * Workflow DSL Executor
 *
 * Executes compiled workflows by starting Temporal workflows.
 */
import { getWorkflowHandle, startWorkflow } from '../temporal-client';

import type { CompiledTask, CompiledWorkflow } from './types';

const TASK_QUEUE = 'orchestrator';
// eslint-disable-next-line sonarjs/no-clear-text-protocols -- Internal docker network
const DEFAULT_RUNTIME_URL = 'http://agent-runtime:3000';

export interface ExecutionContext {
  workflowId: string;
  input?: Record<string, unknown>;
}

export interface TaskResult {
  taskName: string;
  status: 'completed' | 'failed' | 'skipped';
  workflowId?: string;
  error?: string;
}

export interface ExecutionResult {
  workflowId: string;
  status: 'completed' | 'failed' | 'cancelled';
  taskResults: TaskResult[];
  error?: string;
}

function generateExecutionId(): string {
  const chars = 'abcdefghijklmnopqrstuvwxyz0123456789';
  let result = 'wfexec-';
  for (let i = 0; i < 8; i++) {
    // eslint-disable-next-line sonarjs/pseudo-random -- Not security critical
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

/**
 * Execute a compiled workflow.
 */
export async function executeWorkflow(
  workflow: CompiledWorkflow,
  input?: Record<string, unknown>
): Promise<{ executionId: string; taskWorkflows: string[] }> {
  const executionId = generateExecutionId();
  const taskWorkflows: string[] = [];

  for (const task of workflow.tasks) {
    const result = await executeTask(task, executionId, input);
    taskWorkflows.push(...result);
  }

  return { executionId, taskWorkflows };
}

async function executeAgentTask(
  task: CompiledTask,
  parentId: string,
  input?: Record<string, unknown>
): Promise<string[]> {
  const workflowId = `${parentId}-${task.name}`;
  const runtimeUrl = task.runtimeUrl ?? DEFAULT_RUNTIME_URL;
  const prompt = interpolatePrompt(task.prompt ?? '', input);

  await startWorkflow(workflowId, TASK_QUEUE, 'agentSessionWorkflow', [
    { prompt, runtimeUrl, sessionId: workflowId, timeoutMs: task.timeoutMs, config: task.config },
  ]);

  if (task.await) {
    await waitForWorkflow(workflowId);
  }

  return [workflowId];
}

async function executeSequenceTask(
  task: CompiledTask,
  parentId: string,
  input?: Record<string, unknown>
): Promise<string[]> {
  const workflowIds: string[] = [];
  for (const subTask of task.tasks ?? []) {
    const ids = await executeTask(subTask, parentId, input);
    workflowIds.push(...ids);
  }
  return workflowIds;
}

async function executeParallelTask(
  task: CompiledTask,
  parentId: string,
  input?: Record<string, unknown>
): Promise<string[]> {
  const promises = (task.tasks ?? []).map((subTask) => executeTask(subTask, parentId, input));
  const results = await Promise.all(promises);
  return results.flat();
}

async function executeConditionalTask(
  task: CompiledTask,
  parentId: string,
  input?: Record<string, unknown>
): Promise<string[]> {
  const conditionResult = evaluateCondition(task.condition ?? 'false', input);
  const tasksToRun = conditionResult ? task.thenTasks : task.elseTasks;

  if (!tasksToRun) return [];

  const workflowIds: string[] = [];
  for (const subTask of tasksToRun) {
    const ids = await executeTask(subTask, parentId, input);
    workflowIds.push(...ids);
  }
  return workflowIds;
}

async function executeTask(
  task: CompiledTask,
  parentId: string,
  input?: Record<string, unknown>
): Promise<string[]> {
  switch (task.type) {
    case 'agent':
      return executeAgentTask(task, parentId, input);
    case 'sequence':
      return executeSequenceTask(task, parentId, input);
    case 'parallel':
      return executeParallelTask(task, parentId, input);
    case 'conditional':
      return executeConditionalTask(task, parentId, input);
    default:
      return [];
  }
}

async function waitForWorkflow(workflowId: string): Promise<void> {
  const handle = await getWorkflowHandle(workflowId);
  await handle.result();
}

function interpolatePrompt(prompt: string, input?: Record<string, unknown>): string {
  if (!input) return prompt;
  return prompt.replace(/\$\{(\w+)\}/g, (_, key: string) => {
    const value = input[key];
    return value === undefined ? `\${${key}}` : String(value);
  });
}

function evaluateCondition(condition: string, input?: Record<string, unknown>): boolean {
  if (condition === 'true') return true;
  if (condition === 'false') return false;

  const eqMatch = /^input\.(\w+)\s*===?\s*["']([^"']*)["']$/.exec(condition);
  if (eqMatch) return input?.[eqMatch[1]] === eqMatch[2];

  const neqMatch = /^input\.(\w+)\s*!==?\s*["']([^"']*)["']$/.exec(condition);
  if (neqMatch) return input?.[neqMatch[1]] !== neqMatch[2];

  const fieldMatch = /^input\.(\w+)$/.exec(condition);
  if (fieldMatch) return Boolean(input?.[fieldMatch[1]]);

  return false;
}
