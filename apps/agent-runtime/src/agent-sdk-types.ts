/**
 * Agent SDK Type Definitions
 *
 * Local type definitions for agent messages that were previously imported
 * from @anthropic-ai/claude-agent-sdk. Now that we use the Claude Code CLI
 * directly, we define these types locally for compatibility with existing code.
 */

/**
 * User message sent to the agent
 */
export interface SDKUserMessage {
  type: 'user';
  session_id: string;
  message: {
    role: 'user';
    content: string;
  };
}

/**
 * Message received from the agent
 */
export interface SDKMessage {
  type: string;
  [key: string]: unknown;
}

/**
 * Agent query stream type (for activeStream reference)
 * This is a placeholder since we no longer use the SDK query function
 */
export type AgentStream = AsyncIterable<SDKMessage>;

/**
 * Agent definition (simplified from SDK)
 */
export interface AgentDefinition {
  name?: string;
  description?: string;
  [key: string]: unknown;
}

/**
 * MCP server config types (simplified from SDK)
 */
export interface McpHttpServerConfig {
  url: string;
  [key: string]: unknown;
}

export interface McpSSEServerConfig {
  url: string;
  [key: string]: unknown;
}
