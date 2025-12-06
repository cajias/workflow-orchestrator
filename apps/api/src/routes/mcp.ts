/**
 * MCP (Model Context Protocol) API Routes
 *
 * Endpoints for interacting with Docker MCP Gateway:
 *   GET /mcp/servers       - List all MCP servers
 *   GET /mcp/tools         - List all MCP tools
 *   GET /mcp/tools/:name   - Get detailed tool information
 */
import { logger } from '../logger';
import type {
  MCPServersResponse,
  MCPToolsResponse,
  MCPToolDetailsResponse,
  MCPErrorResponse,
} from '../types/mcp';
import {
  fetchMCPServers,
  fetchMCPTools,
  fetchMCPToolDetails,
  groupToolsByServer,
} from '../utils/mcp-parser';
import { jsonResponse } from '../utils';

/**
 * Handle GET /mcp/servers
 *
 * Returns a list of all configured MCP servers with their status.
 */
export async function handleGetServers(): Promise<Response> {
  try {
    const servers = await fetchMCPServers();

    const response: MCPServersResponse = { servers };
    return jsonResponse(response);
  } catch (error) {
    logger.error({ err: error }, 'Failed to fetch MCP servers');

    // Check for Docker MCP not available
    if (error instanceof Error && error.message.includes('Docker MCP CLI')) {
      const errorResponse: MCPErrorResponse = {
        error: 'mcp_not_available',
        message: 'Docker MCP CLI is not available',
        details:
          'Please ensure Docker is installed and the MCP CLI is accessible via "docker mcp" command.',
      };
      return jsonResponse(errorResponse, 503);
    }

    const errorResponse: MCPErrorResponse = {
      error: 'fetch_failed',
      message: 'Failed to fetch MCP servers',
      details: error instanceof Error ? error.message : 'Unknown error',
    };
    return jsonResponse(errorResponse, 500);
  }
}

/**
 * Handle GET /mcp/tools
 *
 * Returns a flat list of all tools and tools grouped by server.
 */
export async function handleGetTools(): Promise<Response> {
  try {
    const tools = await fetchMCPTools();
    const byServer = groupToolsByServer(tools);

    const response: MCPToolsResponse = { tools, byServer };
    return jsonResponse(response);
  } catch (error) {
    logger.error({ err: error }, 'Failed to fetch MCP tools');

    // Check for Docker MCP not available
    if (error instanceof Error && error.message.includes('Docker MCP CLI')) {
      const errorResponse: MCPErrorResponse = {
        error: 'mcp_not_available',
        message: 'Docker MCP CLI is not available',
        details:
          'Please ensure Docker is installed and the MCP CLI is accessible via "docker mcp" command.',
      };
      return jsonResponse(errorResponse, 503);
    }

    const errorResponse: MCPErrorResponse = {
      error: 'fetch_failed',
      message: 'Failed to fetch MCP tools',
      details: error instanceof Error ? error.message : 'Unknown error',
    };
    return jsonResponse(errorResponse, 500);
  }
}

/**
 * Handle GET /mcp/tools/:name
 *
 * Returns detailed information about a specific tool including its schema.
 */
export async function handleGetToolDetails(toolName: string): Promise<Response> {
  if (!toolName || toolName.trim() === '') {
    const errorResponse: MCPErrorResponse = {
      error: 'invalid_tool_name',
      message: 'Tool name is required',
    };
    return jsonResponse(errorResponse, 400);
  }

  try {
    const tool = await fetchMCPToolDetails(toolName);

    const response: MCPToolDetailsResponse = { tool };
    return jsonResponse(response);
  } catch (error) {
    logger.error({ err: error, toolName }, 'Failed to fetch tool details');

    // Check for Docker MCP not available (check this first as it's more specific)
    if (error instanceof Error && error.message.includes('Docker MCP CLI')) {
      const errorResponse: MCPErrorResponse = {
        error: 'mcp_not_available',
        message: 'Docker MCP CLI is not available',
        details:
          'Please ensure Docker is installed and the MCP CLI is accessible via "docker mcp" command.',
      };
      return jsonResponse(errorResponse, 503);
    }

    // Check for tool not found
    if (error instanceof Error && error.message.includes('not found')) {
      const errorResponse: MCPErrorResponse = {
        error: 'tool_not_found',
        message: `Tool "${toolName}" not found`,
        details: 'Please verify the tool name is correct and the tool exists.',
      };
      return jsonResponse(errorResponse, 404);
    }

    const errorResponse: MCPErrorResponse = {
      error: 'fetch_failed',
      message: 'Failed to fetch tool details',
      details: error instanceof Error ? error.message : 'Unknown error',
    };
    return jsonResponse(errorResponse, 500);
  }
}

/**
 * Route MCP requests to appropriate handlers
 */
export async function handleMCPRoute(req: Request, path: string): Promise<Response | null> {
  // GET /mcp/servers
  if (path === '/mcp/servers' && req.method === 'GET') {
    return handleGetServers();
  }

  // GET /mcp/tools
  if (path === '/mcp/tools' && req.method === 'GET') {
    return handleGetTools();
  }

  // GET /mcp/tools/:name
  const toolMatch = /^\/mcp\/tools\/([^/]+)$/.exec(path);
  if (toolMatch && req.method === 'GET') {
    const toolName = decodeURIComponent(toolMatch[1]);
    return handleGetToolDetails(toolName);
  }

  // Not an MCP route
  return null;
}
