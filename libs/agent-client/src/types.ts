/**
 * Agent Client Types
 *
 * Types for communicating with the agent runtime over WebSocket.
 */

// Re-export SDK types that clients need
export interface SDKUserMessage {
  type: 'user';
  session_id?: string;
  message: {
    role: 'user';
    content: string | Array<{ type: 'text'; text: string }>;
  };
}

export interface SDKMessage {
  type: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  [key: string]: any;
}

// WebSocket input messages (client -> server)
export type WSInputMessage = { type: 'user_message'; data: SDKUserMessage } | { type: 'interrupt' };

// WebSocket output messages (server -> client)
export type WSOutputMessage =
  | { type: 'connected' }
  | { type: 'sdk_message'; data: SDKMessage }
  | { type: 'error'; error: string }
  | { type: 'info'; data: string };

// Agent configuration
export interface AgentConfig {
  allowedTools?: string[];
  systemPrompt?: string | { type: 'preset'; preset: 'claude_code'; append?: string };
  model?: string;
  mcpServers?: Record<string, McpServerConfig>;
  // Authentication is handled via mounted ~/.claude credentials (OAuth)
  // No API key config needed - use `claude` CLI to login first
}

export interface McpServerConfig {
  url: string;
  transport?: 'http' | 'sse';
}

// Client options
export interface AgentClientOptions {
  /** WebSocket URL of the agent runtime */
  url: string;
  /** Auto-reconnect on disconnect */
  autoReconnect?: boolean;
  /** Reconnect delay in ms */
  reconnectDelay?: number;
  /** Max reconnect attempts */
  maxReconnectAttempts?: number;
}

// Client events
export type AgentClientEvent =
  | { type: 'connected' }
  | { type: 'disconnected'; reason?: string }
  | { type: 'message'; data: SDKMessage }
  | { type: 'info'; data: string }
  | { type: 'error'; error: string };

export type AgentClientEventHandler = (event: AgentClientEvent) => void;
