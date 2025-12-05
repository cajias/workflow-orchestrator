/**
 * Tests for Agent Activities
 *
 * Tests the activity functions with mocked AgentClient.
 * Note: These are integration tests that test the activities in isolation,
 * not full Temporal workflow tests.
 */
import { describe, it, expect, beforeEach, vi, Mock } from 'vitest';

import * as activities from '../activities/agent';
import { agentRegistry } from '../agent-registry';

// Mock the agent-client module with a simple mock
vi.mock('@temp-workspace/agent-client', () => {
  const mockInstance = {
    connect: vi.fn(),
    disconnect: vi.fn(),
    configure: vi.fn(),
    send: vi.fn(),
    interrupt: vi.fn(),
    onEvent: vi.fn(() => () => {}),
  };

  return {
    AgentClient: class MockAgentClient {
      connect = mockInstance.connect;

      disconnect = mockInstance.disconnect;

      configure = mockInstance.configure;

      send = mockInstance.send;

      interrupt = mockInstance.interrupt;

      onEvent = mockInstance.onEvent;
    },
    __mockClientInstance: mockInstance,
  };
});

describe('Agent Activities', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    // Clear the registry before each test
    const sessions = agentRegistry.listActive();
    sessions.forEach((s) => agentRegistry.remove(s.sessionId));
  });

  describe('executeAgent - basic tests', () => {
    it('should handle connection errors', async () => {
      const { __mockClientInstance } = await import('@temp-workspace/agent-client');
      (__mockClientInstance.connect as Mock).mockRejectedValue(new Error('Connection failed'));

      const result = await activities.executeAgent({
        runtimeUrl: 'http://localhost:3001',
        prompt: 'Test prompt',
      });

      expect(result.status).toBe('failed');
      expect(result.error).toBe('Connection failed');
    });

    it('should register and update session in registry', async () => {
      const { __mockClientInstance } = await import('@temp-workspace/agent-client');

      // Setup mock to immediately fail
      (__mockClientInstance.onEvent as Mock).mockReturnValue(() => {});
      (__mockClientInstance.connect as Mock).mockRejectedValue(new Error('Test error'));

      const result = await activities.executeAgent({
        runtimeUrl: 'http://localhost:3001',
        prompt: 'Test prompt',
        sessionId: 'test-session',
        taskId: 'task-1',
      });

      // Verify execution failed
      expect(result.status).toBe('failed');

      // Verify session was registered and updated
      const session = agentRegistry.get('test-session');
      expect(session).toBeDefined();
      expect(session?.taskId).toBe('task-1');
      expect(session?.status).toBe('failed');
    });
  });

  describe('interruptAgent', () => {
    it('should connect and send interrupt signal', async () => {
      const { __mockClientInstance } = await import('@temp-workspace/agent-client');

      (__mockClientInstance.connect as Mock).mockResolvedValue(undefined);
      (__mockClientInstance.interrupt as Mock).mockReturnValue(undefined);
      (__mockClientInstance.disconnect as Mock).mockReturnValue(undefined);

      await activities.interruptAgent('http://localhost:3001');

      expect(__mockClientInstance.connect).toHaveBeenCalled();
      expect(__mockClientInstance.interrupt).toHaveBeenCalled();
      expect(__mockClientInstance.disconnect).toHaveBeenCalled();
    });

    it('should ignore errors during interrupt', async () => {
      const { __mockClientInstance } = await import('@temp-workspace/agent-client');

      (__mockClientInstance.connect as Mock).mockRejectedValue(new Error('Connection failed'));

      // Should not throw
      await expect(activities.interruptAgent('http://localhost:3001')).resolves.toBeUndefined();
    });
  });

  describe('checkAgentHealth', () => {
    it('should return true when health endpoint is OK', async () => {
      // Mock global fetch
      globalThis.fetch = vi.fn().mockResolvedValue({
        ok: true,
        status: 200,
      }) as Mock;

      const result = await activities.checkAgentHealth('http://localhost:3001');
      expect(result).toBe(true);
      expect(globalThis.fetch).toHaveBeenCalledWith('http://localhost:3001/health');
    });

    it('should return false when health endpoint fails', async () => {
      globalThis.fetch = vi.fn().mockResolvedValue({
        ok: false,
        status: 500,
      }) as Mock;

      const result = await activities.checkAgentHealth('http://localhost:3001');
      expect(result).toBe(false);
    });

    it('should return false on network error', async () => {
      globalThis.fetch = vi.fn().mockRejectedValue(new Error('Network error')) as Mock;

      const result = await activities.checkAgentHealth('http://localhost:3001');
      expect(result).toBe(false);
    });
  });

  describe('getAgentAttachInfo', () => {
    it('should return attach info for running session', () => {
      agentRegistry.register({
        sessionId: 'test-session',
        wsUrl: 'ws://localhost:3001/ws',
        httpUrl: 'http://localhost:3001',
        status: 'running',
        createdAt: new Date(),
      });

      const result = activities.getAgentAttachInfo('test-session');
      expect(result).toEqual({
        wsUrl: 'ws://localhost:3001/ws',
        httpUrl: 'http://localhost:3001',
      });
    });

    it('should return undefined for non-existent session', () => {
      const result = activities.getAgentAttachInfo('non-existent');
      expect(result).toBeUndefined();
    });
  });

  describe('listActiveSessions', () => {
    it('should return empty array when no sessions', () => {
      const result = activities.listActiveSessions();
      expect(result).toEqual([]);
    });

    it('should return active sessions with mapped fields', () => {
      agentRegistry.register({
        sessionId: 'test-1',
        wsUrl: 'ws://localhost:3001/ws',
        httpUrl: 'http://localhost:3001',
        status: 'running',
        taskId: 'task-1',
        createdAt: new Date('2025-01-01'),
      });

      agentRegistry.register({
        sessionId: 'test-2',
        wsUrl: 'ws://localhost:3002/ws',
        httpUrl: 'http://localhost:3002',
        status: 'starting',
        createdAt: new Date('2025-01-02'),
      });

      const result = activities.listActiveSessions();
      expect(result).toHaveLength(2);
      expect(result[0]).toMatchObject({
        sessionId: 'test-1',
        taskId: 'task-1',
        status: 'running',
      });
      expect(result[1]).toMatchObject({
        sessionId: 'test-2',
        status: 'starting',
      });
    });
  });

  describe('getSessionByTaskId', () => {
    it('should return session info for existing task', () => {
      agentRegistry.register({
        sessionId: 'test-session',
        wsUrl: 'ws://localhost:3001/ws',
        httpUrl: 'http://localhost:3001',
        status: 'running',
        taskId: 'task-1',
        createdAt: new Date(),
      });

      const result = activities.getSessionByTaskId('task-1');
      expect(result).toEqual({
        sessionId: 'test-session',
        wsUrl: 'ws://localhost:3001/ws',
      });
    });

    it('should return undefined for non-existent task', () => {
      const result = activities.getSessionByTaskId('non-existent');
      expect(result).toBeUndefined();
    });
  });

  describe('executeAgentWithSession', () => {
    it('should call HTTP execute endpoint and return result', async () => {
      globalThis.fetch = vi.fn().mockResolvedValue({
        ok: true,
        status: 200,
        json: () => ({
          sessionId: 'test-session',
          status: 'completed',
        }),
      }) as Mock;

      const result = await activities.executeAgentWithSession({
        runtimeUrl: 'http://localhost:3001',
        prompt: 'Test prompt',
        sessionId: 'test-session',
        workflowId: 'workflow-1',
      });

      expect(result).toEqual({
        status: 'completed',
        sessionId: 'test-session',
      });

      expect(globalThis.fetch).toHaveBeenCalledWith(
        'http://localhost:3001/execute',
        expect.objectContaining({
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: expect.stringContaining('Test prompt'),
        })
      );
    });

    it('should handle HTTP errors', async () => {
      globalThis.fetch = vi.fn().mockResolvedValue({
        ok: false,
        status: 500,
        text: () => 'Internal server error',
      }) as Mock;

      const result = await activities.executeAgentWithSession({
        runtimeUrl: 'http://localhost:3001',
        prompt: 'Test prompt',
        sessionId: 'test-session',
      });

      expect(result.status).toBe('failed');
      expect(result.error).toContain('HTTP 500');
      expect(result.error).toContain('Internal server error');
    });

    it('should handle network errors', async () => {
      globalThis.fetch = vi.fn().mockRejectedValue(new Error('Network error')) as Mock;

      const result = await activities.executeAgentWithSession({
        runtimeUrl: 'http://localhost:3001',
        prompt: 'Test prompt',
      });

      expect(result.status).toBe('failed');
      expect(result.error).toBe('Network error');
    });

    it('should pass config and timeout parameters', async () => {
      globalThis.fetch = vi.fn().mockResolvedValue({
        ok: true,
        status: 200,
        json: () => ({
          sessionId: 'test-session',
          status: 'completed',
        }),
      }) as Mock;

      await activities.executeAgentWithSession({
        runtimeUrl: 'http://localhost:3001',
        prompt: 'Test prompt',
        config: {
          allowedTools: ['read', 'write'],
          model: 'claude-3-opus',
        },
        timeoutMs: 120000,
      });

      const fetchCall = (globalThis.fetch as Mock).mock.calls[0];
      const requestBody = JSON.parse(fetchCall[1].body);

      expect(requestBody.config).toEqual({
        allowedTools: ['read', 'write'],
        model: 'claude-3-opus',
      });
      expect(requestBody.timeoutMs).toBe(120000);
    });
  });
});
