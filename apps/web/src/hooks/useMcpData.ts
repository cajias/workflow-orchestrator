import { useEffect, useState } from 'react';

import { mcpApi } from '../lib/api';
import type { McpServer, McpTool } from '../lib/types';

export interface McpServerWithTools extends McpServer {
  tools: McpTool[];
}

interface UseMcpDataResult {
  servers: McpServerWithTools[];
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
}

/**
 * Hook to fetch and manage MCP servers and tools data
 */
export function useMcpData(): UseMcpDataResult {
  const [servers, setServers] = useState<McpServerWithTools[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = async () => {
    setLoading(true);
    setError(null);

    try {
      // Fetch servers first, then tools sequentially (tools API is slow: ~3.5s)
      const serversResponse = await mcpApi.listServers();
      const toolsResponse = await mcpApi.listTools();

      // Group tools by server and attach them to servers
      const serversWithTools: McpServerWithTools[] = serversResponse.servers.map((server) => ({
        ...server,
        tools: toolsResponse.byServer[server.name] || [],
      }));

      setServers(serversWithTools);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch MCP data';
      setError(errorMessage);
      setServers([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void fetchData();
  }, []);

  return {
    servers,
    loading,
    error,
    refetch: fetchData,
  };
}
