/**
 * Routes Tests
 *
 * Integration tests for HTTP endpoints
 */
import { describe, it, expect, beforeEach, vi } from 'vitest';

import {
  handleHealth,
  handleListAgents,
  handleMockConfig,
  handleMockReset,
  handlePostConfig,
  handleGetConfig,
  handleListSessions,
  handleGetSession,
  handleExecute,
  handleWebSocketUpgrade,
  handleWsOpen,
  handleWsClose,
  routeRequest,
} from '../routes';
import { sessionManager } from '../session-manager';
import { MockAgent } from '../agents';

// Mock agent-runner module
vi.mock('../agent-runner', () => ({
  getCurrentAgentName: vi.fn(() => 'mock'),
  runAgentSession: vi.fn((session) => ({
    status: 'completed',
    output: session.output,
  })),
}));

// Mock temporal-client module
vi.mock('../temporal-client', () => ({
  sendAgentOutput: vi.fn(),
  sendAgentComplete: vi.fn(),
}));

// Mock agents module
vi.mock('../agents', () => ({
  getAgentInfo: vi.fn(() => [
    { name: 'mock', description: 'Mock agent for testing' },
    { name: 'echo', description: 'Echo agent' },
  ]),
  MockAgent: {
    configure: vi.fn(),
    getConfig: vi.fn(() => ({ behavior: 'default' })),
    reset: vi.fn(),
  },
}));

describe('Route Handlers', () => {
  beforeEach(() => {
    sessionManager.clear();
    (() => MockAgent.reset())();
    vi.clearAllMocks();
  });

  describe('GET /health', () => {
    it('should return health status with no sessions', async () => {
      const response = handleHealth();
      expect(response.status).toBe(200);

      const json = await response.json();
      expect(json).toMatchObject({
        status: 'healthy',
        agent: 'mock',
        activeSessions: 0,
        totalSessions: 0,
      });
    });

    it('should return health status with active sessions', async () => {
      sessionManager.create('session-1');
      sessionManager.create('session-2');
      sessionManager.updateStatus('session-1', 'running');
      sessionManager.updateStatus('session-2', 'completed');

      const response = handleHealth();
      const json = await response.json();

      expect(json).toMatchObject({
        status: 'healthy',
        agent: 'mock',
        activeSessions: 1,
        totalSessions: 2,
      });
    });
  });

  describe('GET /agents', () => {
    it('should return list of available agents', async () => {
      const response = handleListAgents();
      expect(response.status).toBe(200);

      const json = await response.json();
      expect(json).toHaveProperty('agents');
      expect(Array.isArray(json.agents)).toBe(true);
      expect(json.agents.length).toBeGreaterThan(0);
    });
  });

  describe('POST /mock/config', () => {
    it('should configure mock agent', async () => {
      const config = { behavior: 'custom', delay: 1000 };
      const request = new Request('http://localhost/mock/config', {
        method: 'POST',
        body: JSON.stringify(config),
        headers: { 'Content-Type': 'application/json' },
      });

      const response = await handleMockConfig(request);
      expect(response.status).toBe(200);

      expect(MockAgent.configure).toHaveBeenCalledWith(config);

      const json = await response.json();
      expect(json).toHaveProperty('success', true);
      expect(json).toHaveProperty('config');
    });

    it('should return error for invalid JSON', async () => {
      const request = new Request('http://localhost/mock/config', {
        method: 'POST',
        body: 'invalid json',
        headers: { 'Content-Type': 'application/json' },
      });

      const response = await handleMockConfig(request);
      expect(response.status).toBe(400);

      const json = await response.json();
      expect(json).toHaveProperty('error', 'Invalid JSON');
    });
  });

  describe('POST /mock/reset', () => {
    it('should reset mock agent and clear sessions', async () => {
      sessionManager.create('session-1');

      const response = handleMockReset();
      expect(response.status).toBe(200);

      expect(MockAgent.reset).toHaveBeenCalled();
      expect(sessionManager.listAll()).toHaveLength(0);

      const json = await response.json();
      expect(json).toHaveProperty('success', true);
    });
  });

  describe('POST /config', () => {
    it('should update default configuration', async () => {
      const config = {
        model: 'claude-3-sonnet',
        systemPrompt: 'Custom prompt',
      };

      const request = new Request('http://localhost/config', {
        method: 'POST',
        body: JSON.stringify(config),
        headers: { 'Content-Type': 'application/json' },
      });

      const response = await handlePostConfig(request);
      expect(response.status).toBe(200);

      const json = await response.json();
      expect(json).toHaveProperty('success', true);
      expect(json.config).toMatchObject(config);
    });

    it('should return error for invalid JSON', async () => {
      const request = new Request('http://localhost/config', {
        method: 'POST',
        body: 'invalid',
      });

      const response = await handlePostConfig(request);
      expect(response.status).toBe(400);
    });
  });

  describe('GET /config', () => {
    it('should return current configuration', async () => {
      const response = handleGetConfig();
      expect(response.status).toBe(200);

      const json = await response.json();
      expect(json).toHaveProperty('config');
    });
  });

  describe('GET /sessions', () => {
    it('should return empty list when no sessions exist', async () => {
      const response = handleListSessions();
      expect(response.status).toBe(200);

      const json = await response.json();
      expect(json.sessions).toEqual([]);
    });

    it('should return list of all sessions', async () => {
      sessionManager.create('session-1', 'workflow-1');
      sessionManager.create('session-2');
      sessionManager.updateStatus('session-1', 'running');

      const response = handleListSessions();
      const json = await response.json();

      expect(json.sessions).toHaveLength(2);
      expect(json.sessions[0]).toMatchObject({
        sessionId: 'session-1',
        workflowId: 'workflow-1',
        status: 'running',
        observerCount: 0,
      });
    });
  });

  describe('GET /sessions/:id', () => {
    it('should return session details', async () => {
      sessionManager.create('session-1', 'workflow-1');
      sessionManager.updateStatus('session-1', 'running');

      const response = handleGetSession('session-1');
      expect(response.status).toBe(200);

      const json = await response.json();
      expect(json).toMatchObject({
        sessionId: 'session-1',
        workflowId: 'workflow-1',
        status: 'running',
        observerCount: 0,
        outputCount: 0,
      });
    });

    it('should return 404 for non-existent session', async () => {
      const response = handleGetSession('non-existent');
      expect(response.status).toBe(404);

      const json = await response.json();
      expect(json).toHaveProperty('error', 'Session not found');
    });
  });

  describe('POST /execute', () => {
    it('should execute agent with prompt', async () => {
      const request = new Request('http://localhost/execute', {
        method: 'POST',
        body: JSON.stringify({ prompt: 'Test prompt' }),
        headers: { 'Content-Type': 'application/json' },
      });

      const response = await handleExecute(request);
      expect(response.status).toBe(200);

      const json = await response.json();
      expect(json).toHaveProperty('sessionId');
      expect(json).toHaveProperty('status', 'completed');
    });

    it('should use provided sessionId if given', async () => {
      const sessionId = 'custom-session-id';
      const request = new Request('http://localhost/execute', {
        method: 'POST',
        body: JSON.stringify({
          prompt: 'Test prompt',
          sessionId,
        }),
      });

      const response = await handleExecute(request);
      const json = await response.json();

      expect(json.sessionId).toBe(sessionId);
    });

    it('should accept workflowId parameter', async () => {
      const request = new Request('http://localhost/execute', {
        method: 'POST',
        body: JSON.stringify({
          prompt: 'Test prompt',
          workflowId: 'workflow-123',
        }),
      });

      const response = await handleExecute(request);
      expect(response.status).toBe(200);

      const json = await response.json();
      const session = sessionManager.get(json.sessionId);
      expect(session?.workflowId).toBe('workflow-123');
    });

    it('should return 400 when prompt is missing', async () => {
      const request = new Request('http://localhost/execute', {
        method: 'POST',
        body: JSON.stringify({}),
      });

      const response = await handleExecute(request);
      expect(response.status).toBe(400);

      const json = await response.json();
      expect(json).toHaveProperty('error', 'prompt is required');
    });

    it('should return 409 when session already exists', async () => {
      const sessionId = 'existing-session';
      sessionManager.create(sessionId);

      const request = new Request('http://localhost/execute', {
        method: 'POST',
        body: JSON.stringify({
          prompt: 'Test prompt',
          sessionId,
        }),
      });

      const response = await handleExecute(request);
      expect(response.status).toBe(409);

      const json = await response.json();
      expect(json.error).toContain('already exists');
    });

    it('should return 400 for invalid JSON', async () => {
      const request = new Request('http://localhost/execute', {
        method: 'POST',
        body: 'invalid json',
      });

      const response = await handleExecute(request);
      expect(response.status).toBe(400);
    });

    it('should pass config to agent execution', async () => {
      const config = { model: 'claude-3-opus' };
      const request = new Request('http://localhost/execute', {
        method: 'POST',
        body: JSON.stringify({
          prompt: 'Test prompt',
          config,
        }),
      });

      const response = await handleExecute(request);
      expect(response.status).toBe(200);
    });

    it('should handle timeout with abort controller', async () => {
      const { runAgentSession } = await import('../agent-runner');

      // Mock runAgentSession to simulate a long-running operation
      (runAgentSession as ReturnType<typeof vi.fn>).mockImplementationOnce(
        // eslint-disable-next-line @typescript-eslint/no-misused-promises
        (session, _prompt, _config, signal) => {
          return new Promise<{ status: 'completed' | 'failed' | 'interrupted'; output: never[] }>(
            (resolve) => {
              // Simulate work that checks abort signal
              const checkInterval = setInterval(() => {
                if (signal?.aborted) {
                  clearInterval(checkInterval);
                  resolve({ status: 'interrupted', output: session.output });
                }
              }, 10);

              // This would complete after 1 second if not aborted
              setTimeout(() => {
                clearInterval(checkInterval);
                resolve({ status: 'completed', output: session.output });
              }, 1000);
            }
          );
        }
      );

      const request = new Request('http://localhost/execute', {
        method: 'POST',
        body: JSON.stringify({
          prompt: 'Test prompt',
          timeoutMs: 100, // Will timeout before completion
        }),
      });

      const response = await handleExecute(request);
      expect(response.status).toBe(200);

      const json = await response.json();
      expect(json.status).toBe('interrupted');
    });

    it('should complete successfully before timeout', async () => {
      const { runAgentSession } = await import('../agent-runner');

      // Mock runAgentSession to complete quickly
      (runAgentSession as ReturnType<typeof vi.fn>).mockImplementationOnce(
        // eslint-disable-next-line @typescript-eslint/no-misused-promises
        (session) => {
          return Promise.resolve({ status: 'completed', output: session.output });
        }
      );

      const request = new Request('http://localhost/execute', {
        method: 'POST',
        body: JSON.stringify({
          prompt: 'Test prompt',
          timeoutMs: 2000, // Long timeout, won't be reached
        }),
      });

      const response = await handleExecute(request);
      expect(response.status).toBe(200);

      const json = await response.json();
      expect(json.status).toBe('completed');
    });
  });

  describe('WebSocket /ws', () => {
    it('should upgrade WebSocket connection for valid session', () => {
      sessionManager.create('session-1');

      const mockServer = {
        upgrade: vi.fn(() => true),
      };

      const request = new Request('http://localhost/ws?session=session-1');
      const response = handleWebSocketUpgrade(request, mockServer);

      expect(mockServer.upgrade).toHaveBeenCalledWith(request, {
        data: { sessionId: 'session-1' },
      });
      expect(response).toBeUndefined();
    });

    it('should return 400 when session parameter is missing', () => {
      const mockServer = {
        upgrade: vi.fn(),
      };

      const request = new Request('http://localhost/ws');
      const response = handleWebSocketUpgrade(request, mockServer);

      expect(response?.status).toBe(400);
      expect(mockServer.upgrade).not.toHaveBeenCalled();
    });

    it('should return 404 for non-existent session', () => {
      const mockServer = {
        upgrade: vi.fn(),
      };

      const request = new Request('http://localhost/ws?session=non-existent');
      const response = handleWebSocketUpgrade(request, mockServer);

      expect(response?.status).toBe(404);
      expect(mockServer.upgrade).not.toHaveBeenCalled();
    });

    it('should return 500 when upgrade fails', () => {
      sessionManager.create('session-1');

      const mockServer = {
        upgrade: vi.fn(() => false),
      };

      const request = new Request('http://localhost/ws?session=session-1');
      const response = handleWebSocketUpgrade(request, mockServer);

      expect(response?.status).toBe(500);
    });
  });

  describe('WebSocket Handlers', () => {
    it('should handle WebSocket open and add observer', () => {
      const sessionId = 'session-1';
      const session = sessionManager.create(sessionId);

      const mockWs = {
        send: vi.fn(),
        close: vi.fn(),
        data: { sessionId },
      };

      handleWsOpen(mockWs);

      expect(session.observers.size).toBe(1);
      expect(mockWs.send).toHaveBeenCalledWith(JSON.stringify({ type: 'connected' }));
    });

    it('should send error and close for non-existent session on open', () => {
      const mockWs = {
        send: vi.fn(),
        close: vi.fn(),
        data: { sessionId: 'non-existent' },
      };

      handleWsOpen(mockWs);

      expect(mockWs.send).toHaveBeenCalledWith(expect.stringContaining('not found'));
      expect(mockWs.close).toHaveBeenCalled();
    });

    it('should handle WebSocket close and remove observer', () => {
      const sessionId = 'session-1';
      const session = sessionManager.create(sessionId);

      const mockWs = {
        send: vi.fn(),
        close: vi.fn(),
        data: { sessionId },
      };

      // Add observer first
      handleWsOpen(mockWs);
      expect(session.observers.size).toBe(1);

      // Then close
      handleWsClose(mockWs);
      expect(session.observers.size).toBe(0);
    });
  });

  describe('Router', () => {
    const mockServer = {
      upgrade: vi.fn(() => false),
    };

    beforeEach(() => {
      mockServer.upgrade.mockClear();
    });

    it('should route GET /health', () => {
      const request = new Request('http://localhost/health');
      const response = routeRequest(request, mockServer);

      expect(response).toBeDefined();
      expect((response as Response).status).toBe(200);
    });

    it('should route GET /agents', () => {
      const request = new Request('http://localhost/agents');
      const response = routeRequest(request, mockServer);

      expect(response).toBeDefined();
      expect((response as Response).status).toBe(200);
    });

    it('should route GET /sessions', () => {
      const request = new Request('http://localhost/sessions');
      const response = routeRequest(request, mockServer);

      expect(response).toBeDefined();
      expect((response as Response).status).toBe(200);
    });

    it('should route GET /sessions/:id', () => {
      sessionManager.create('session-1');
      const request = new Request('http://localhost/sessions/session-1');
      const response = routeRequest(request, mockServer);

      expect(response).toBeDefined();
      expect((response as Response).status).toBe(200);
    });

    it('should route GET /config', () => {
      const request = new Request('http://localhost/config');
      const response = routeRequest(request, mockServer);

      expect(response).toBeDefined();
      expect((response as Response).status).toBe(200);
    });

    it('should route POST /config', () => {
      const request = new Request('http://localhost/config', {
        method: 'POST',
        body: JSON.stringify({}),
      });
      const response = routeRequest(request, mockServer);

      expect(response).toBeDefined();
      expect(response).toBeInstanceOf(Promise);
    });

    it('should route POST /execute', () => {
      const request = new Request('http://localhost/execute', {
        method: 'POST',
        body: JSON.stringify({ prompt: 'test' }),
      });
      const response = routeRequest(request, mockServer);

      expect(response).toBeDefined();
      expect(response).toBeInstanceOf(Promise);
    });

    it('should route POST /mock/config', () => {
      const request = new Request('http://localhost/mock/config', {
        method: 'POST',
        body: JSON.stringify({}),
      });
      const response = routeRequest(request, mockServer);

      expect(response).toBeDefined();
      expect(response).toBeInstanceOf(Promise);
    });

    it('should route POST /mock/reset', () => {
      const request = new Request('http://localhost/mock/reset', {
        method: 'POST',
      });
      const response = routeRequest(request, mockServer);

      expect(response).toBeDefined();
      expect((response as Response).status).toBe(200);
    });

    it('should route GET /ws', async () => {
      sessionManager.create('session-1');
      const request = new Request('http://localhost/ws?session=session-1');
      await routeRequest(request, mockServer);

      // Should attempt to upgrade
      expect(mockServer.upgrade).toHaveBeenCalled();
    });

    it('should return 404 for unknown routes', () => {
      const request = new Request('http://localhost/unknown');
      const response = routeRequest(request, mockServer);

      expect(response).toBeDefined();
      expect((response as Response).status).toBe(404);
    });

    it('should return 404 for wrong HTTP method', () => {
      const request = new Request('http://localhost/health', {
        method: 'POST',
      });
      const response = routeRequest(request, mockServer);

      expect(response).toBeDefined();
      expect((response as Response).status).toBe(404);
    });
  });
});
