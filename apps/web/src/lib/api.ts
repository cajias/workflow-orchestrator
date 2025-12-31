/**
 * API Client for Workflow Orchestrator
 */
import type {
  CreateWorkflowRequest,
  RunWorkflowRequest,
  WorkflowDefinition,
  WorkflowExecution,
} from './types';

const API_BASE_URL = '/api';

interface ApiError {
  message?: string;
}

async function fetchJson<T>(url: string, options?: RequestInit): Promise<T> {
  const response = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options?.headers,
    },
  });

  if (!response.ok) {
    const error = (await response
      .json()
      .catch(() => ({ message: 'An error occurred' }))) as ApiError;
    throw new Error(error.message ?? 'An error occurred');
  }

  return response.json() as Promise<T>;
}

// Workflow APIs
export const workflowApi = {
  list: () => fetchJson<WorkflowDefinition[]>(`${API_BASE_URL}/workflows`),

  get: (id: string) => fetchJson<WorkflowDefinition>(`${API_BASE_URL}/workflows/${id}`),

  create: (data: CreateWorkflowRequest) =>
    fetchJson<WorkflowDefinition>(`${API_BASE_URL}/workflows`, {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  update: (id: string, data: CreateWorkflowRequest) =>
    fetchJson<WorkflowDefinition>(`${API_BASE_URL}/workflows/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),

  delete: (id: string) =>
    fetchJson<void>(`${API_BASE_URL}/workflows/${id}`, {
      method: 'DELETE',
    }),
};

// Execution APIs
export const executionApi = {
  list: () => fetchJson<WorkflowExecution[]>(`${API_BASE_URL}/executions`),

  get: (id: string) => fetchJson<WorkflowExecution>(`${API_BASE_URL}/executions/${id}`),

  run: (workflowId: string, data: RunWorkflowRequest) =>
    fetchJson<WorkflowExecution>(`${API_BASE_URL}/executions`, {
      method: 'POST',
      body: JSON.stringify({ workflowId, ...data }),
    }),

  cancel: (id: string) =>
    fetchJson<void>(`${API_BASE_URL}/executions/${id}/cancel`, {
      method: 'POST',
    }),
};

// Agent Runtime APIs
export interface AgentInfo {
  name: string;
  description: string;
  selected: boolean;
}

export interface AgentListResponse {
  agents: AgentInfo[];
}

const AGENT_RUNTIME_BASE_URL = '/agent-runtime';

export const agentApi = {
  list: () => fetchJson<AgentListResponse>(`${AGENT_RUNTIME_BASE_URL}/agents`),
};

// MCP APIs
export interface McpServersResponse {
  servers: import('./types').McpServer[];
}

export interface McpToolsResponse {
  tools: import('./types').McpTool[];
  byServer: Record<string, import('./types').McpTool[]>;
}

export interface McpToolDetailsResponse {
  tool: import('./types').McpToolDetails;
}

export const mcpApi = {
  listServers: () => fetchJson<McpServersResponse>(`${API_BASE_URL}/mcp/servers`),

  listTools: () => fetchJson<McpToolsResponse>(`${API_BASE_URL}/mcp/tools`),

  getToolDetails: (toolName: string) =>
    fetchJson<McpToolDetailsResponse>(`${API_BASE_URL}/mcp/tools/${encodeURIComponent(toolName)}`),
};
