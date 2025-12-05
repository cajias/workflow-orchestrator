/**
 * API Client for E2E Tests
 *
 * HTTP client for interacting with the workflow orchestrator API.
 */
import pWaitFor from 'p-wait-for';

export interface MockAgentConfig {
  shouldSucceed?: boolean;
  delayMs?: number;
  errorMessage?: string;
  outputMessages?: string[];
}

export interface ExecutionResponse {
  id: string;
  runId?: string;
  workflowId: string;
  workflowName?: string;
  status: 'pending' | 'running' | 'completed' | 'failed' | 'cancelled';
  startedAt: string;
  completedAt?: string;
  error?: string;
  agentSession?: {
    sessionId: string;
    runtimeUrl: string;
    status: string;
  } | null;
  output?: string[];
}

export interface WebhookRegistration {
  id: string;
  url: string;
  events: string[];
  createdAt: string;
  active: boolean;
}

export interface ApiError {
  error: string;
  message: string;
}

export class ApiClient {
  constructor(private baseUrl: string = 'http://localhost:3002') {}

  private async request<T>(method: string, path: string, body?: unknown): Promise<T> {
    // eslint-disable-next-line no-undef -- Global fetch available in Node 18+/Bun
    const response = await fetch(`${this.baseUrl}${path}`, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: body ? JSON.stringify(body) : undefined,
    });

    const data = await response.json();

    if (!response.ok) {
      const error = data as ApiError;
      throw new Error(`API error: ${error.message || response.statusText}`);
    }

    return data as T;
  }

  async healthCheck(): Promise<{ status: string }> {
    return this.request('GET', '/health');
  }

  async startExecution(prompt: string, runtimeUrl?: string): Promise<ExecutionResponse> {
    return this.request('POST', '/executions', { prompt, runtimeUrl });
  }

  async getExecution(id: string): Promise<ExecutionResponse> {
    return this.request('GET', `/executions/${id}`);
  }

  async cancelExecution(id: string, reason?: string): Promise<{ success: boolean }> {
    return this.request('POST', `/executions/${id}/cancel`, { reason });
  }

  async sendInput(id: string, message: string): Promise<{ success: boolean }> {
    return this.request('POST', `/executions/${id}/input`, { message });
  }

  async listExecutions(): Promise<ExecutionResponse[]> {
    return this.request('GET', '/executions');
  }

  async registerWebhook(url: string, events: string[]): Promise<WebhookRegistration> {
    return this.request('POST', '/webhooks', { url, events });
  }

  async deleteWebhook(id: string): Promise<{ success: boolean }> {
    return this.request('DELETE', `/webhooks/${id}`);
  }

  async listWebhooks(): Promise<WebhookRegistration[]> {
    return this.request('GET', '/webhooks');
  }

  /**
   * Wait for execution to reach a terminal state.
   */
  async waitForCompletion(id: string, timeoutMs = 60000): Promise<ExecutionResponse> {
    let execution: ExecutionResponse | undefined;

    await pWaitFor(
      async () => {
        execution = await this.getExecution(id);
        return ['completed', 'failed', 'cancelled'].includes(execution.status);
      },
      { interval: 1000, timeout: timeoutMs }
    );

    if (!execution) {
      throw new Error('Execution not found');
    }
    return execution;
  }
}

/**
 * Client for controlling the mock agent runtime.
 */
export class MockAgentClient {
  constructor(private baseUrl: string = 'http://localhost:3001') {}

  /**
   * Configure mock agent behavior.
   */
  async configure(config: MockAgentConfig): Promise<void> {
    // eslint-disable-next-line no-undef
    const response = await fetch(`${this.baseUrl}/mock/config`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(config),
    });

    if (!response.ok) {
      throw new Error(`Failed to configure mock agent: ${response.statusText}`);
    }
  }

  /**
   * Configure mock to succeed.
   */
  async setSuccess(): Promise<void> {
    await this.configure({ shouldSucceed: true });
  }

  /**
   * Configure mock to fail with optional error message.
   */
  async setFailure(errorMessage = 'Mock agent execution failed'): Promise<void> {
    await this.configure({ shouldSucceed: false, errorMessage });
  }

  /**
   * Reset mock to default state.
   */
  async reset(): Promise<void> {
    // eslint-disable-next-line no-undef
    const response = await fetch(`${this.baseUrl}/mock/reset`, {
      method: 'POST',
    });

    if (!response.ok) {
      throw new Error(`Failed to reset mock agent: ${response.statusText}`);
    }
  }

  /**
   * Check if mock agent is healthy.
   */
  async healthCheck(): Promise<boolean> {
    try {
      // eslint-disable-next-line no-undef
      const response = await fetch(`${this.baseUrl}/health`);
      return response.ok;
    } catch {
      return false;
    }
  }
}
