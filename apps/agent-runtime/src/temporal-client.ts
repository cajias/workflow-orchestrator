/**
 * Temporal Client
 *
 * Sends signals to Temporal workflows to report agent output and completion.
 */
import { Client, Connection } from '@temporalio/client';
import type { SDKMessage } from '@anthropic-ai/claude-agent-sdk';

// Signal names (must match workflow definitions)
const AGENT_OUTPUT_SIGNAL = 'agentOutput';
const AGENT_COMPLETE_SIGNAL = 'agentComplete';

export interface AgentCompletePayload {
  sessionId: string;
  status: 'completed' | 'failed' | 'interrupted';
  output: SDKMessage[];
  error?: string;
}

let client: Client | null = null;

/**
 * Get or create the Temporal client
 */
async function getClient(): Promise<Client> {
  if (client) return client;

  const address = process.env['TEMPORAL_ADDRESS'] || 'localhost:7233';
  const namespace = process.env['TEMPORAL_NAMESPACE'] || 'default';

  try {
    const connection = await Connection.connect({ address });
    client = new Client({ connection, namespace });
    // eslint-disable-next-line no-console
    console.log(`Connected to Temporal at ${address}`);
    return client;
  } catch (error) {
    // eslint-disable-next-line no-console
    console.warn(`Failed to connect to Temporal at ${address}:`, error);
    throw error;
  }
}

/**
 * Send agent output to a workflow
 */
export async function sendAgentOutput(
  workflowId: string,
  sessionId: string,
  chunk: string
): Promise<void> {
  try {
    const c = await getClient();
    const handle = c.workflow.getHandle(workflowId);
    await handle.signal(AGENT_OUTPUT_SIGNAL, { sessionId, chunk });
  } catch (error) {
    // Log but don't throw - we don't want to fail the agent if Temporal is unavailable
    // eslint-disable-next-line no-console
    console.warn(`Failed to send output signal to workflow ${workflowId}:`, error);
  }
}

/**
 * Send agent completion to a workflow
 */
export async function sendAgentComplete(
  workflowId: string,
  payload: AgentCompletePayload
): Promise<void> {
  try {
    const c = await getClient();
    const handle = c.workflow.getHandle(workflowId);
    await handle.signal(AGENT_COMPLETE_SIGNAL, payload);
  } catch (error) {
    // eslint-disable-next-line no-console
    console.warn(`Failed to send complete signal to workflow ${workflowId}:`, error);
  }
}

/**
 * Check if Temporal is available
 */
export async function isTemporalAvailable(): Promise<boolean> {
  try {
    await getClient();
    return true;
  } catch {
    return false;
  }
}

/**
 * Close the Temporal connection
 */
export async function closeTemporalConnection(): Promise<void> {
  if (client) {
    await client.connection.close();
    client = null;
  }
}
