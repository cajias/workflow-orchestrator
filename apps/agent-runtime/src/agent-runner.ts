/**
 * Agent Runner
 *
 * Runs agent sessions using the selected agent implementation.
 * Agent selection is controlled via AGENT_TYPE environment variable.
 */
import type { QueryConfig } from './message-types';
import type { AgentSession, ExecuteResult } from './session-manager';
import { getSelectedAgent, getSelectedAgentName } from './agents';

/**
 * Run an agent session using the currently selected agent.
 */
export async function runAgentSession(
  session: AgentSession,
  initialPrompt: string,
  config: QueryConfig,
  signal?: AbortSignal
): Promise<ExecuteResult> {
  const agent = await getSelectedAgent();
  return agent.run(session, initialPrompt, config, signal);
}

/**
 * Get the name of the currently selected agent.
 */
export function getCurrentAgentName(): string {
  return getSelectedAgentName();
}
