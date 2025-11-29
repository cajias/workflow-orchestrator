/**
 * Temporal Client
 *
 * Connects to the Temporal server for workflow management.
 */
import { Client, Connection } from '@temporalio/client';

let client: Client | null = null;

export async function getTemporalClient(): Promise<Client> {
  if (client) return client;

  const address = process.env['TEMPORAL_ADDRESS'] ?? 'localhost:7233';
  const namespace = process.env['TEMPORAL_NAMESPACE'] ?? 'default';

  const connection = await Connection.connect({ address });
  client = new Client({ connection, namespace });

  return client;
}

export async function closeTemporalClient(): Promise<void> {
  if (client) {
    await client.connection.close();
    client = null;
  }
}

export interface WorkflowExecutionInfo {
  workflowId: string;
  runId: string;
  status: string;
  startTime: Date;
  closeTime?: Date;
  taskQueue: string;
}

/**
 * List workflow executions with optional filtering.
 */
export async function listWorkflowExecutions(query?: string): Promise<WorkflowExecutionInfo[]> {
  const temporalClient = await getTemporalClient();
  const executions: WorkflowExecutionInfo[] = [];

  for await (const workflow of temporalClient.workflow.list({
    query: query ?? 'WorkflowType = "agentSessionWorkflow"',
  })) {
    executions.push({
      workflowId: workflow.workflowId,
      runId: workflow.runId,
      status: workflow.status.name,
      startTime: workflow.startTime,
      closeTime: workflow.closeTime ?? undefined,
      taskQueue: workflow.taskQueue,
    });
  }

  return executions;
}

/**
 * Get a workflow handle for querying/signaling.
 */
export async function getWorkflowHandle(workflowId: string) {
  const temporalClient = await getTemporalClient();
  return temporalClient.workflow.getHandle(workflowId);
}

/**
 * Start a new workflow execution.
 */
export async function startWorkflow<T>(
  workflowId: string,
  taskQueue: string,
  workflowType: string,
  args: T[]
): Promise<{ workflowId: string; runId: string }> {
  const temporalClient = await getTemporalClient();

  const handle = await temporalClient.workflow.start(workflowType, {
    taskQueue,
    workflowId,
    args,
  });

  return {
    workflowId: handle.workflowId,
    runId: handle.firstExecutionRunId,
  };
}
