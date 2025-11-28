/**
 * Temporal Client
 *
 * Provides methods to start workflows and send signals.
 * Used by the API layer to interact with workflows.
 */
import { Client, Connection } from '@temporalio/client';

import { getTemporalConfig } from './config';
import {
  taskExecutionWorkflow,
  approveChangesSignal,
  cancelExecutionSignal,
  getStatusQuery,
  getProposedChangesQuery,
  type TaskExecutionInput,
  type TaskExecutionResult,
  type WorkflowStatus,
} from './workflows';
import type { ProposedChange } from './activities';

// Re-export types for consumers
export type { TaskExecutionInput, TaskExecutionResult, WorkflowStatus };
export type { ProposedChange };

export class OrchestratorClient {
  private client: Client | null = null;
  private config = getTemporalConfig();

  async connect(): Promise<void> {
    const connection = await Connection.connect({
      address: this.config.address,
    });

    this.client = new Client({
      connection,
      namespace: this.config.namespace,
    });
  }

  private getClient(): Client {
    if (!this.client) {
      throw new Error('Client not connected. Call connect() first.');
    }
    return this.client;
  }

  /**
   * Start a new task execution workflow
   */
  async startTaskExecution(
    input: TaskExecutionInput
  ): Promise<{ workflowId: string; runId: string }> {
    const client = this.getClient();
    const workflowId = `task-${input.taskId}-${Date.now()}`;

    const handle = await client.workflow.start(taskExecutionWorkflow, {
      taskQueue: this.config.taskQueue,
      workflowId,
      args: [input],
    });

    return {
      workflowId: handle.workflowId,
      runId: handle.firstExecutionRunId,
    };
  }

  /**
   * Get the status of a running workflow
   */
  async getWorkflowStatus(workflowId: string): Promise<WorkflowStatus> {
    const client = this.getClient();
    const handle = client.workflow.getHandle(workflowId);
    return handle.query(getStatusQuery);
  }

  /**
   * Get proposed changes from a workflow awaiting approval
   */
  async getProposedChanges(workflowId: string): Promise<ProposedChange[]> {
    const client = this.getClient();
    const handle = client.workflow.getHandle(workflowId);
    return handle.query(getProposedChangesQuery);
  }

  /**
   * Approve or reject proposed changes
   */
  async approveChanges(workflowId: string, approved: boolean, reason?: string): Promise<void> {
    const client = this.getClient();
    const handle = client.workflow.getHandle(workflowId);
    await handle.signal(approveChangesSignal, approved, reason);
  }

  /**
   * Cancel a running workflow
   */
  async cancelWorkflow(workflowId: string, reason: string): Promise<void> {
    const client = this.getClient();
    const handle = client.workflow.getHandle(workflowId);
    await handle.signal(cancelExecutionSignal, reason);
  }

  /**
   * Wait for a workflow to complete and return the result
   */
  async waitForResult(workflowId: string): Promise<TaskExecutionResult> {
    const client = this.getClient();
    const handle = client.workflow.getHandle<typeof taskExecutionWorkflow>(workflowId);
    return handle.result();
  }
}

// Singleton instance for convenience
let clientInstance: OrchestratorClient | null = null;

export async function getOrchestratorClient(): Promise<OrchestratorClient> {
  if (!clientInstance) {
    clientInstance = new OrchestratorClient();
    await clientInstance.connect();
  }
  return clientInstance;
}
