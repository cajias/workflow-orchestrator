/**
 * MCP Routes Integration Tests
 *
 * Tests for MCP API endpoints.
 */
import { describe, it, expect, vi, beforeEach } from 'vitest';

import { handleMCPRoute } from '../routes/mcp';
import * as mcpParser from '../utils/mcp-parser';
import type { MCPServer, MCPTool, MCPToolDetails } from '../types/mcp';

// Mock the MCP parser functions
vi.mock('../utils/mcp-parser', () => ({
  fetchMCPServers: vi.fn(),
  fetchMCPTools: vi.fn(),
  fetchMCPToolDetails: vi.fn(),
  groupToolsByServer: vi.fn(),
  parseServerList: vi.fn(),
  parseToolsList: vi.fn(),
  parseToolInspect: vi.fn(),
}));

describe('MCP Routes', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('GET /mcp/servers', () => {
    it('should return list of MCP servers', async () => {
      const mockServers: MCPServer[] = [
        {
          name: 'github-official',
          description: 'GitHub MCP Server',
          oauth: true,
          secrets: true,
          config: false,
          enabled: true,
        },
        {
          name: 'notion',
          description: 'Notion MCP Server',
          oauth: false,
          secrets: true,
          config: false,
          enabled: true,
        },
      ];

      vi.mocked(mcpParser.fetchMCPServers).mockResolvedValue(mockServers);

      const req = new Request('http://localhost:3000/mcp/servers', {
        method: 'GET',
      });

      const response = await handleMCPRoute(req, '/mcp/servers');
      expect(response).toBeTruthy();

      if (response) {
        expect(response.status).toBe(200);
        const data = await response.json();
        expect(data.servers).toHaveLength(2);
        expect(data.servers[0].name).toBe('github-official');
        expect(data.servers[1].name).toBe('notion');
      }
    });

    it('should return 503 when Docker MCP is not available', async () => {
      vi.mocked(mcpParser.fetchMCPServers).mockRejectedValue(new Error('Docker MCP CLI not found'));

      const req = new Request('http://localhost:3000/mcp/servers', {
        method: 'GET',
      });

      const response = await handleMCPRoute(req, '/mcp/servers');
      expect(response).toBeTruthy();

      if (response) {
        expect(response.status).toBe(503);
        const data = await response.json();
        expect(data.error).toBe('mcp_not_available');
      }
    });

    it('should return 500 on other errors', async () => {
      vi.mocked(mcpParser.fetchMCPServers).mockRejectedValue(new Error('Unknown error'));

      const req = new Request('http://localhost:3000/mcp/servers', {
        method: 'GET',
      });

      const response = await handleMCPRoute(req, '/mcp/servers');
      expect(response).toBeTruthy();

      if (response) {
        expect(response.status).toBe(500);
        const data = await response.json();
        expect(data.error).toBe('fetch_failed');
      }
    });
  });

  describe('GET /mcp/tools', () => {
    it('should return list of MCP tools', async () => {
      const mockTools: MCPTool[] = [
        {
          name: 'create_branch',
          server: 'github-official',
          description: 'Create branch',
        },
        {
          name: 'API-post-search',
          server: 'notion',
          description: 'Search',
        },
      ];

      const mockGrouped = {
        'github-official': [mockTools[0]],
        notion: [mockTools[1]],
      };

      vi.mocked(mcpParser.fetchMCPTools).mockResolvedValue(mockTools);
      vi.mocked(mcpParser.groupToolsByServer).mockReturnValue(mockGrouped);

      const req = new Request('http://localhost:3000/mcp/tools', {
        method: 'GET',
      });

      const response = await handleMCPRoute(req, '/mcp/tools');
      expect(response).toBeTruthy();

      if (response) {
        expect(response.status).toBe(200);
        const data = await response.json();
        expect(data.tools).toHaveLength(2);
        expect(data.byServer).toEqual(mockGrouped);
      }
    });

    it('should return 503 when Docker MCP is not available', async () => {
      vi.mocked(mcpParser.fetchMCPTools).mockRejectedValue(new Error('Docker MCP CLI not found'));

      const req = new Request('http://localhost:3000/mcp/tools', {
        method: 'GET',
      });

      const response = await handleMCPRoute(req, '/mcp/tools');
      expect(response).toBeTruthy();

      if (response) {
        expect(response.status).toBe(503);
        const data = await response.json();
        expect(data.error).toBe('mcp_not_available');
      }
    });
  });

  describe('GET /mcp/tools/:name', () => {
    it('should return tool details', async () => {
      const mockTool: MCPToolDetails = {
        name: 'create_branch',
        server: 'github-official',
        description: 'Create a new branch',
        arguments: [],
      };

      vi.mocked(mcpParser.fetchMCPToolDetails).mockResolvedValue(mockTool);

      const req = new Request('http://localhost:3000/mcp/tools/create_branch', {
        method: 'GET',
      });

      const response = await handleMCPRoute(req, '/mcp/tools/create_branch');
      expect(response).toBeTruthy();

      if (response) {
        expect(response.status).toBe(200);
        const data = await response.json();
        expect(data.tool.name).toBe('create_branch');
        expect(data.tool.server).toBe('github-official');
      }
    });

    it('should handle URL encoded tool names', async () => {
      const mockTool: MCPToolDetails = {
        name: 'API-post-search',
        server: 'notion',
        description: 'Search',
        arguments: [],
      };

      vi.mocked(mcpParser.fetchMCPToolDetails).mockResolvedValue(mockTool);

      const req = new Request('http://localhost:3000/mcp/tools/API-post-search', {
        method: 'GET',
      });

      const response = await handleMCPRoute(req, '/mcp/tools/API-post-search');
      expect(response).toBeTruthy();

      if (response) {
        expect(response.status).toBe(200);
        const data = await response.json();
        expect(data.tool.name).toBe('API-post-search');
      }
    });

    it('should return 404 when tool not found', async () => {
      vi.mocked(mcpParser.fetchMCPToolDetails).mockRejectedValue(new Error('tool not found'));

      const req = new Request('http://localhost:3000/mcp/tools/nonexistent', {
        method: 'GET',
      });

      const response = await handleMCPRoute(req, '/mcp/tools/nonexistent');
      expect(response).toBeTruthy();

      if (response) {
        expect(response.status).toBe(404);
        const data = await response.json();
        expect(data.error).toBe('tool_not_found');
      }
    });

    it('should return 503 when Docker MCP is not available', async () => {
      vi.mocked(mcpParser.fetchMCPToolDetails).mockRejectedValue(
        new Error('Docker MCP CLI not found')
      );

      const req = new Request('http://localhost:3000/mcp/tools/create_branch', {
        method: 'GET',
      });

      const response = await handleMCPRoute(req, '/mcp/tools/create_branch');
      expect(response).toBeTruthy();

      if (response) {
        expect(response.status).toBe(503);
        const data = await response.json();
        expect(data.error).toBe('mcp_not_available');
      }
    });
  });

  describe('Invalid routes', () => {
    it('should return null for non-MCP routes', async () => {
      const req = new Request('http://localhost:3000/invalid', {
        method: 'GET',
      });

      const response = await handleMCPRoute(req, '/invalid');
      expect(response).toBeNull();
    });

    it('should return null for invalid HTTP methods', async () => {
      const req = new Request('http://localhost:3000/mcp/servers', {
        method: 'POST',
      });

      const response = await handleMCPRoute(req, '/mcp/servers');
      expect(response).toBeNull();
    });
  });
});
