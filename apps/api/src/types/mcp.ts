/**
 * MCP (Model Context Protocol) Type Definitions
 *
 * TypeScript interfaces for MCP servers, tools, and related data structures
 * as returned by Docker MCP CLI commands.
 */

/**
 * Represents an MCP server instance
 */
export interface MCPServer {
  /** Unique name of the MCP server */
  name: string;
  /** Human-readable description */
  description: string;
  /** Whether OAuth authentication is configured */
  oauth: boolean;
  /** Whether secrets are configured */
  secrets: boolean;
  /** Whether config is present */
  config: boolean;
  /** Whether the server is currently enabled */
  enabled: boolean;
}

/**
 * Represents an MCP tool (basic info)
 */
export interface MCPTool {
  /** Tool name (e.g., "create_branch") */
  name: string;
  /** Server name the tool belongs to */
  server: string;
  /** Tool description */
  description: string;
}

/**
 * Tool argument definition
 */
export interface MCPToolArgument {
  /** Argument name */
  name: string;
  /** Argument type (e.g., "string", "number", "boolean") */
  type: string;
  /** Argument description */
  desc: string;
  /** Whether this argument is required */
  required?: boolean;
}

/**
 * Detailed tool information including schema
 */
export interface MCPToolDetails extends MCPTool {
  /** Tool arguments/parameters */
  arguments: MCPToolArgument[];
}

/**
 * Response for GET /mcp/servers
 */
export interface MCPServersResponse {
  servers: MCPServer[];
}

/**
 * Response for GET /mcp/tools
 */
export interface MCPToolsResponse {
  /** Flat list of all tools */
  tools: MCPTool[];
  /** Tools grouped by server name */
  byServer: Record<string, MCPTool[]>;
}

/**
 * Response for GET /mcp/tools/:name
 */
export interface MCPToolDetailsResponse {
  tool: MCPToolDetails;
}

/**
 * Error response for MCP endpoints
 */
export interface MCPErrorResponse {
  error: string;
  message: string;
  details?: string;
}
