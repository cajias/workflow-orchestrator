/**
 * Temporal Activities
 *
 * Activities are the building blocks of workflows - they perform the actual work
 * like calling APIs, executing tools, or interacting with external systems.
 */

// Re-export agent execution activities
export {
  executeAgent,
  executeAgentWithSession,
  interruptAgent,
  checkAgentHealth,
  getAgentAttachInfo,
  listActiveSessions,
  getSessionByTaskId,
  type AgentExecutionInput,
  type AgentExecutionResult,
  type AgentSessionInput,
  type AgentSessionResult,
} from './agent';

export interface TaskContext {
  taskId: string;
  title: string;
  description: string;
  repository: string;
  labels: string[];
}

export interface AgentResult {
  status: 'completed' | 'failed' | 'needs_approval';
  proposedChanges: ProposedChange[];
  reasoning: string;
  iterations: number;
}

export interface ProposedChange {
  filePath: string;
  changeType: 'create' | 'modify' | 'delete';
  diff: string;
  explanation: string;
}

/**
 * Fetch task context from GitHub
 */
export function fetchTaskContext(taskId: string): Promise<TaskContext> {
  // TODO: Implement GitHub API integration
  // eslint-disable-next-line no-console
  console.log(`Fetching task context for: ${taskId}`);

  return Promise.resolve({
    taskId,
    title: 'Placeholder task',
    description: 'Task description will be fetched from GitHub',
    repository: 'owner/repo',
    labels: ['agent-task'],
  });
}

/**
 * Execute Claude Code agent for the given task.
 * This wraps the generic executeAgent activity with task-specific logic.
 */
export async function executeClaudeAgent(
  context: TaskContext,
  tools: string[],
  runtimeUrl = 'http://localhost:3001'
): Promise<AgentResult> {
  const { executeAgent } = await import('./agent');

  const prompt = `
Task: ${context.title}

Description:
${context.description}

Repository: ${context.repository}

Please analyze this task and propose changes. Use the following tools if needed: ${tools.join(', ')}
`.trim();

  const result = await executeAgent({
    runtimeUrl,
    prompt,
    config: {
      allowedTools: tools,
      systemPrompt: {
        type: 'preset',
        preset: 'claude_code',
        append: `You are working on task ${context.taskId} in repository ${context.repository}.`,
      },
    },
    timeoutMs: 600000, // 10 minutes for complex tasks
  });

  // Transform agent result to AgentResult format
  // TODO: Parse the messages to extract proposed changes
  return {
    status: result.status === 'completed' ? 'needs_approval' : 'failed',
    proposedChanges: [],
    reasoning: result.error ?? 'Agent execution completed',
    iterations: result.messages.length,
  };
}

/**
 * Discover available MCP tools from registry
 */
export function discoverTools(domain: string): Promise<string[]> {
  // TODO: Implement tool registry query
  // eslint-disable-next-line no-console
  console.log(`Discovering tools for domain: ${domain}`);

  return Promise.resolve(['Read', 'Write', 'Edit', 'Glob', 'Grep']);
}

/**
 * Apply approved changes to the repository
 */
export function applyChanges(
  taskId: string,
  changes: ProposedChange[]
): Promise<{ prUrl: string }> {
  // TODO: Implement GitHub PR creation
  // eslint-disable-next-line no-console
  console.log(`Applying ${changes.length} changes for task: ${taskId}`);

  return Promise.resolve({
    prUrl: `https://github.com/owner/repo/pull/123`,
  });
}

/**
 * Update task status in GitHub
 */
export function updateTaskStatus(taskId: string, status: string, comment: string): Promise<void> {
  // TODO: Implement GitHub issue update
  // eslint-disable-next-line no-console
  console.log(`Updating task ${taskId} status to: ${status}, comment: ${comment}`);

  return Promise.resolve();
}

/**
 * Send notification for approval request
 */
export function sendApprovalNotification(taskId: string, changes: ProposedChange[]): Promise<void> {
  // TODO: Implement notification via event bus
  // eslint-disable-next-line no-console
  console.log(`Sending approval notification for task: ${taskId}, changes: ${changes.length}`);

  return Promise.resolve();
}
