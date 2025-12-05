/**
 * MCP CLI Parser Utility
 *
 * Parses output from Docker MCP CLI commands into structured TypeScript objects.
 */
import { exec } from 'child_process';
import { promisify } from 'util';

import type { MCPServer, MCPTool, MCPToolDetails } from '../types/mcp';

const execAsync = promisify(exec);

/**
 * Execute Docker MCP CLI command
 */
async function executeMCPCommand(command: string): Promise<string> {
  try {
    const { stdout } = await execAsync(`docker mcp ${command}`);
    return stdout;
  } catch (error) {
    if (error instanceof Error && 'code' in error && error.code === 'ENOENT') {
      throw new Error('Docker MCP CLI not found. Please ensure Docker is installed.');
    }
    throw error;
  }
}

/**
 * Parse OAuth/Secrets/Config status from CLI output
 */
function parseStatus(status: string): boolean {
  return status.includes('✓') || status.toLowerCase().includes('done');
}

/**
 * Parse server list output from `docker mcp server ls`
 *
 * Example output:
 * MCP Servers (3 enabled)
 *
 * NAME                        OAUTH          SECRETS        CONFIG         DESCRIPTION
 * ----------------------------------------------------------------------------------------------------------------------
 * github-official             ✓ done         ✓ done         -              Official GitHub MCP Server...
 * notion                      -              ✓ done         -              Official Notion MCP Server.
 */
export function parseServerList(output: string): MCPServer[] {
  const servers: MCPServer[] = [];
  const lines = output.split('\n');

  // Find the separator line to identify where data starts
  const separatorIndex = lines.findIndex((line) => line.includes('---'));
  if (separatorIndex === -1) {
    return servers;
  }

  // Parse header to find column positions
  const headerLine = lines[separatorIndex - 1];
  if (!headerLine) return servers;

  const nameStart = headerLine.indexOf('NAME');
  const oauthStart = headerLine.indexOf('OAUTH');
  const secretsStart = headerLine.indexOf('SECRETS');
  const configStart = headerLine.indexOf('CONFIG');
  const descStart = headerLine.indexOf('DESCRIPTION');

  // Parse data lines
  for (let i = separatorIndex + 1; i < lines.length; i++) {
    const line = lines[i];
    if (!line || line.trim() === '' || line.startsWith('Tip:')) {
      break;
    }

    const name = line.substring(nameStart, oauthStart).trim();
    const oauthStatus = line.substring(oauthStart, secretsStart).trim();
    const secretsStatus = line.substring(secretsStart, configStart).trim();
    const configStatus = line.substring(configStart, descStart).trim();
    const description = line.substring(descStart).trim();

    if (name) {
      servers.push({
        name,
        description,
        oauth: parseStatus(oauthStatus),
        secrets: parseStatus(secretsStatus),
        config: parseStatus(configStatus),
        enabled: true, // All listed servers are enabled
      });
    }
  }

  return servers;
}

/**
 * Infer server name from tool name patterns
 */
function inferServerFromToolName(toolName: string): string {
  if (toolName.startsWith('API-')) {
    return 'notion';
  }
  if (toolName.startsWith('browser_')) {
    return 'playwright';
  }
  if (
    toolName.includes('issue') ||
    toolName.includes('branch') ||
    toolName.includes('repository') ||
    toolName.includes('pull_request')
  ) {
    return 'github-official';
  }
  return 'unknown';
}

/**
 * Parse single tool line from CLI output
 */
function parseToolLine(line: string): MCPTool | null {
  // Match lines like " - tool_name - Description"
  const trimmed = line.trim();
  if (!trimmed.startsWith('-')) {
    return null;
  }

  // Remove leading "- " and find the separator
  const withoutDash = trimmed.substring(1).trim();
  const separatorIndex = withoutDash.indexOf(' - ');
  if (separatorIndex === -1) {
    return null;
  }

  const toolName = withoutDash.substring(0, separatorIndex).trim();
  const fullDesc = withoutDash.substring(separatorIndex + 3).trim();

  if (!toolName || !fullDesc) {
    return null;
  }

  // Parse description - format can be "Description" or "Server | Description"
  const pipeIndex = fullDesc.indexOf('|');
  let server: string;
  let description: string;

  if (pipeIndex > 0) {
    server = fullDesc.substring(0, pipeIndex).trim().toLowerCase();
    description = fullDesc.substring(pipeIndex + 1).trim();
  } else {
    server = inferServerFromToolName(toolName);
    description = fullDesc.trim();
  }

  return { name: toolName, server, description };
}

/**
 * Parse tools list output from `docker mcp tools ls`
 *
 * Example output:
 * 87 tools:
 *  - create_branch - Create a new branch in a GitHub repository
 *  - API-post-search - Notion | Search by title
 */
export function parseToolsList(output: string): MCPTool[] {
  const tools: MCPTool[] = [];
  const lines = output.split('\n');

  for (const line of lines) {
    const tool = parseToolLine(line);
    if (tool) {
      tools.push(tool);
    }
  }

  return tools;
}

/**
 * Group tools by server name
 */
export function groupToolsByServer(tools: MCPTool[]): Record<string, MCPTool[]> {
  const grouped: Record<string, MCPTool[]> = Object.create(null);

  for (const tool of tools) {
    const serverName = tool.server;
    if (!Object.prototype.hasOwnProperty.call(grouped, serverName)) {
      grouped[serverName] = [];
    }
    const serverTools = grouped[serverName];
    if (serverTools) {
      serverTools.push(tool);
    }
  }

  return grouped;
}

/**
 * Parse tool inspect output from `docker mcp tools inspect <name>`
 *
 * Example output:
 * Name: create_branch
 * Description: Create a new branch in a GitHub repository
 * Input schema: Complex schema (detailed inspection not yet implemented)
 *
 * Note: Argument parsing will be added when Docker MCP CLI provides detailed schema output.
 */
export function parseToolInspect(output: string, toolName: string): MCPToolDetails {
  const lines = output.split('\n');
  let name = toolName;
  let description = '';
  const args: MCPToolDetails['arguments'] = [];

  for (const line of lines) {
    if (line.startsWith('Name:')) {
      name = line.substring(5).trim();
    } else if (line.startsWith('Description:')) {
      description = line.substring(12).trim();
    }
  }

  // Infer server from tool name
  const server = inferServerFromToolName(name);

  return {
    name,
    server,
    description,
    arguments: args,
  };
}

/**
 * Fetch all MCP servers from Docker MCP CLI
 */
export async function fetchMCPServers(): Promise<MCPServer[]> {
  const output = await executeMCPCommand('server ls');
  return parseServerList(output);
}

/**
 * Fetch all MCP tools from Docker MCP CLI
 */
export async function fetchMCPTools(): Promise<MCPTool[]> {
  const output = await executeMCPCommand('tools ls');
  return parseToolsList(output);
}

/**
 * Fetch detailed information about a specific tool
 */
export async function fetchMCPToolDetails(toolName: string): Promise<MCPToolDetails> {
  const output = await executeMCPCommand(`tools inspect ${toolName}`);
  return parseToolInspect(output, toolName);
}
