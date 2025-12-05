/**
 * Agent Registry
 *
 * Registry for available agent implementations.
 * Select agent via AGENT_TYPE environment variable.
 *
 * Uses dynamic imports for agents with heavy dependencies (claude-agent)
 * to allow running lightweight agents without all dependencies installed.
 */
import type { Agent, AgentName } from './types';
import { MockAgent } from './mock-agent';
import { EchoAgent } from './echo-agent';

// Re-export types and agents
export type { Agent, AgentName } from './types';
export { MockAgent } from './mock-agent';
export { EchoAgent } from './echo-agent';

// Cache for dynamically loaded agents
const agentCache: Partial<Record<AgentName, Agent>> = {
  mock: new MockAgent(),
  echo: new EchoAgent(),
};

/**
 * Default agent name.
 */
const DEFAULT_AGENT: AgentName = 'claude';

/**
 * Available agent names.
 */
const AVAILABLE_AGENTS: AgentName[] = ['claude', 'mock', 'echo'];

/**
 * Get the currently selected agent name from environment.
 */
export function getSelectedAgentName(): AgentName {
  const envAgent = process.env['AGENT_TYPE']?.toLowerCase();
  if (envAgent && AVAILABLE_AGENTS.includes(envAgent as AgentName)) {
    return envAgent as AgentName;
  }
  return DEFAULT_AGENT;
}

/**
 * Dynamically load the Claude agent.
 * This allows running without @anthropic-ai/claude-agent-sdk installed.
 */
async function loadClaudeAgent(): Promise<Agent> {
  try {
    const { ClaudeAgent } = await import('./claude-agent');
    return new ClaudeAgent();
  } catch (error) {
    throw new Error(
      `Failed to load Claude agent. Is @anthropic-ai/claude-agent-sdk installed? ${error}`
    );
  }
}

/**
 * Get an agent by name (async for dynamic loading).
 */
export async function getAgent(name?: AgentName): Promise<Agent> {
  const agentName = name ?? getSelectedAgentName();

  // Return cached agent if available
  if (agentCache[agentName]) {
    return agentCache[agentName];
  }

  // Dynamically load claude agent
  if (agentName === 'claude') {
    const agent = await loadClaudeAgent();
    agentCache[agentName] = agent;
    return agent;
  }

  throw new Error(`Unknown agent: ${agentName}. Available: ${listAgents().join(', ')}`);
}

/**
 * Get the currently selected agent (async for dynamic loading).
 */
export async function getSelectedAgent(): Promise<Agent> {
  return getAgent(getSelectedAgentName());
}

/**
 * List all available agent names.
 */
export function listAgents(): AgentName[] {
  return [...AVAILABLE_AGENTS];
}

/**
 * Get agent info for all registered agents.
 */
export function getAgentInfo(): Array<{ name: string; description: string; selected: boolean }> {
  const selectedName = getSelectedAgentName();
  const descriptions: Record<AgentName, string> = {
    claude: 'Real Claude Code agent using Claude Agent SDK',
    mock: 'Controllable mock agent for testing edge cases',
    echo: 'Simple agent that echoes input (for integration tests)',
  };

  return AVAILABLE_AGENTS.map((name) => ({
    name,
    description: descriptions[name],
    selected: name === selectedName,
  }));
}
