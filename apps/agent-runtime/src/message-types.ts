/**
 * WebSocket message types for agent communication
 *
 * Based on claude-agent-server by dzhng
 * https://github.com/dzhng/claude-agent-server
 */
import type {
  AgentDefinition,
  McpHttpServerConfig,
  McpSSEServerConfig,
  SDKMessage,
  SDKUserMessage,
} from '@anthropic-ai/claude-agent-sdk';

// WebSocket input messages (client -> server)
export type WSInputMessage = { type: 'user_message'; data: SDKUserMessage } | { type: 'interrupt' };

// WebSocket output messages (server -> client)
export type WSOutputMessage =
  | { type: 'connected' }
  | { type: 'sdk_message'; data: SDKMessage }
  | { type: 'error'; error: string }
  | { type: 'info'; data: string };

// eslint-disable-next-line @typescript-eslint/no-redundant-type-constituents
export type McpRemoteServerConfig = McpHttpServerConfig | McpSSEServerConfig;

// Configuration for agent query options
export interface QueryConfig {
  agents?: Record<string, AgentDefinition>;
  allowedTools?: string[];
  systemPrompt?: string | { type: 'preset'; preset: 'claude_code'; append?: string };
  model?: string;
  mcpServers?: Record<string, McpRemoteServerConfig>;
  // Authentication is handled via mounted ~/.claude credentials (OAuth)
  // No API key needed for Claude Max/Pro subscribers
}
