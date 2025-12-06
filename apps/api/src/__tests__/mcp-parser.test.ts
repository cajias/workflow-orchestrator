/**
 * MCP Parser Unit Tests
 *
 * Tests for parsing Docker MCP CLI output.
 */
import { describe, it, expect } from 'vitest';

import {
  parseServerList,
  parseToolsList,
  parseToolInspect,
  groupToolsByServer,
} from '../utils/mcp-parser';
import type { MCPTool } from '../types/mcp';

describe('MCP Parser', () => {
  describe('parseServerList', () => {
    it('should parse server list output correctly', () => {
      const output = `MCP Servers (3 enabled)

NAME                        OAUTH          SECRETS        CONFIG         DESCRIPTION
----------------------------------------------------------------------------------------------------------------------
github-official             ✓ done         ✓ done         -              Official GitHub MCP Server, by GitHub. Pro...
notion                      -              ✓ done         -              Official Notion MCP Server.
playwright                  -              -              -              Playwright MCP server.

Tip: To use these servers, connect to a client (IE: claude/cursor) with docker mcp client connect <client-name>`;

      const servers = parseServerList(output);

      expect(servers).toHaveLength(3);

      expect(servers[0]).toEqual({
        name: 'github-official',
        description: 'Official GitHub MCP Server, by GitHub. Pro...',
        oauth: true,
        secrets: true,
        config: false,
        enabled: true,
      });

      expect(servers[1]).toEqual({
        name: 'notion',
        description: 'Official Notion MCP Server.',
        oauth: false,
        secrets: true,
        config: false,
        enabled: true,
      });

      expect(servers[2]).toEqual({
        name: 'playwright',
        description: 'Playwright MCP server.',
        oauth: false,
        secrets: false,
        config: false,
        enabled: true,
      });
    });

    it('should return empty array for invalid output', () => {
      const output = 'Invalid output';
      const servers = parseServerList(output);
      expect(servers).toEqual([]);
    });

    it('should return empty array for empty output', () => {
      const output = '';
      const servers = parseServerList(output);
      expect(servers).toEqual([]);
    });
  });

  describe('parseToolsList', () => {
    it('should parse tools list with server prefixes', () => {
      const output = `87 tools:
 - API-post-search - Notion | Search by title
 - API-create-a-database - Notion | Create a database
 - create_branch - Create a new branch in a GitHub repository
 - browser_click - Click`;

      const tools = parseToolsList(output);

      expect(tools).toHaveLength(4);

      expect(tools[0]).toEqual({
        name: 'API-post-search',
        server: 'notion',
        description: 'Search by title',
      });

      expect(tools[1]).toEqual({
        name: 'API-create-a-database',
        server: 'notion',
        description: 'Create a database',
      });

      expect(tools[2]).toEqual({
        name: 'create_branch',
        server: 'github-official',
        description: 'Create a new branch in a GitHub repository',
      });

      expect(tools[3]).toEqual({
        name: 'browser_click',
        server: 'playwright',
        description: 'Click',
      });
    });

    it('should infer server from tool name patterns', () => {
      const output = `5 tools:
 - API-get-user - Get a user
 - browser_navigate - Navigate to URL
 - create_issue - Create an issue`;

      const tools = parseToolsList(output);

      expect(tools[0].server).toBe('notion');
      expect(tools[1].server).toBe('playwright');
      expect(tools[2].server).toBe('github-official');
    });

    it('should return empty array for invalid output', () => {
      const output = 'No tools found';
      const tools = parseToolsList(output);
      expect(tools).toEqual([]);
    });
  });

  describe('groupToolsByServer', () => {
    it('should group tools by server name', () => {
      const tools: MCPTool[] = [
        { name: 'create_branch', server: 'github-official', description: 'Create branch' },
        { name: 'create_issue', server: 'github-official', description: 'Create issue' },
        { name: 'API-post-search', server: 'notion', description: 'Search' },
        { name: 'browser_click', server: 'playwright', description: 'Click' },
      ];

      const grouped = groupToolsByServer(tools);

      expect(Object.keys(grouped)).toHaveLength(3);
      expect(grouped['github-official']).toHaveLength(2);
      expect(grouped['notion']).toHaveLength(1);
      expect(grouped['playwright']).toHaveLength(1);
    });

    it('should handle empty tool list', () => {
      const tools: MCPTool[] = [];
      const grouped = groupToolsByServer(tools);
      expect(grouped).toEqual({});
    });
  });

  describe('parseToolInspect', () => {
    it('should parse tool inspect output', () => {
      const output = `Name: create_branch
Description: Create a new branch in a GitHub repository
Input schema: Complex schema (detailed inspection not yet implemented)`;

      const tool = parseToolInspect(output, 'create_branch');

      expect(tool).toEqual({
        name: 'create_branch',
        server: 'github-official',
        description: 'Create a new branch in a GitHub repository',
        arguments: [],
      });
    });

    it('should infer server from tool name', () => {
      const output = `Name: API-post-search
Description: Search by title
Input schema: Complex schema`;

      const tool = parseToolInspect(output, 'API-post-search');

      expect(tool.server).toBe('notion');
    });

    it('should handle minimal output', () => {
      const output = `Name: test_tool`;

      const tool = parseToolInspect(output, 'test_tool');

      expect(tool).toEqual({
        name: 'test_tool',
        server: 'unknown',
        description: '',
        arguments: [],
      });
    });
  });
});
