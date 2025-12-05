/**
 * Session Manager Tests
 *
 * Integration tests for session lifecycle management
 */
import { describe, it, expect, beforeEach, vi } from 'vitest';
import type { SDKMessage, SDKUserMessage } from '@anthropic-ai/claude-agent-sdk';

import { sessionManager } from '../session-manager';

// Mock WebSocket for observer tests
interface MockWebSocket {
  send: ReturnType<typeof vi.fn>;
  close: ReturnType<typeof vi.fn>;
  data?: { sessionId: string };
}

function createMockWebSocket(): MockWebSocket {
  return {
    send: vi.fn(),
    close: vi.fn(),
  };
}

describe('SessionManager', () => {
  beforeEach(() => {
    // Clear all sessions before each test
    sessionManager.clear();
  });

  describe('Session Creation', () => {
    it('should create a new session with basic properties', () => {
      const sessionId = 'test-session-1';
      const session = sessionManager.create(sessionId);

      expect(session.sessionId).toBe(sessionId);
      expect(session.status).toBe('starting');
      expect(session.startedAt).toBeInstanceOf(Date);
      expect(session.completedAt).toBeUndefined();
      expect(session.messageQueue).toEqual([]);
      expect(session.activeStream).toBeNull();
      expect(session.observers.size).toBe(0);
      expect(session.output).toEqual([]);
    });

    it('should create a session with workflowId', () => {
      const sessionId = 'test-session-2';
      const workflowId = 'workflow-123';
      const session = sessionManager.create(sessionId, workflowId);

      expect(session.sessionId).toBe(sessionId);
      expect(session.workflowId).toBe(workflowId);
    });

    it('should throw error when creating duplicate session', () => {
      const sessionId = 'duplicate-session';
      sessionManager.create(sessionId);

      expect(() => sessionManager.create(sessionId)).toThrow(`Session ${sessionId} already exists`);
    });
  });

  describe('Session Retrieval', () => {
    it('should retrieve session by ID', () => {
      const sessionId = 'test-session-3';
      const created = sessionManager.create(sessionId);
      const retrieved = sessionManager.get(sessionId);

      expect(retrieved).toBe(created);
    });

    it('should return undefined for non-existent session', () => {
      const retrieved = sessionManager.get('non-existent');
      expect(retrieved).toBeUndefined();
    });

    it('should retrieve session by workflow ID', () => {
      const sessionId = 'test-session-4';
      const workflowId = 'workflow-456';
      const created = sessionManager.create(sessionId, workflowId);
      const retrieved = sessionManager.getByWorkflowId(workflowId);

      expect(retrieved).toBe(created);
    });

    it('should return undefined for non-existent workflow ID', () => {
      const retrieved = sessionManager.getByWorkflowId('non-existent-workflow');
      expect(retrieved).toBeUndefined();
    });
  });

  describe('Session Status Management', () => {
    it('should update session status', () => {
      const sessionId = 'test-session-5';
      const session = sessionManager.create(sessionId);

      expect(session.status).toBe('starting');

      sessionManager.updateStatus(sessionId, 'running');
      expect(session.status).toBe('running');

      sessionManager.updateStatus(sessionId, 'waiting_input');
      expect(session.status).toBe('waiting_input');
    });

    it('should set completedAt when status is completed', () => {
      const sessionId = 'test-session-6';
      const session = sessionManager.create(sessionId);

      expect(session.completedAt).toBeUndefined();

      sessionManager.updateStatus(sessionId, 'completed');
      expect(session.completedAt).toBeInstanceOf(Date);
      expect(session.status).toBe('completed');
    });

    it('should set completedAt when status is failed', () => {
      const sessionId = 'test-session-7';
      const session = sessionManager.create(sessionId);

      sessionManager.updateStatus(sessionId, 'failed');
      expect(session.completedAt).toBeInstanceOf(Date);
      expect(session.status).toBe('failed');
    });

    it('should not error when updating non-existent session', () => {
      expect(() => {
        sessionManager.updateStatus('non-existent', 'running');
      }).not.toThrow();
    });
  });

  describe('Observer Management', () => {
    it('should add observer to session', () => {
      const sessionId = 'test-session-8';
      const session = sessionManager.create(sessionId);
      const ws = createMockWebSocket();

      const result = sessionManager.addObserver(sessionId, ws as never);

      expect(result).toBe(true);
      expect(session.observers.size).toBe(1);
    });

    it('should return false when adding observer to non-existent session', () => {
      const ws = createMockWebSocket();
      const result = sessionManager.addObserver('non-existent', ws as never);

      expect(result).toBe(false);
    });

    it('should send existing output buffer to new observer', () => {
      const sessionId = 'test-session-9';
      const session = sessionManager.create(sessionId);

      // Add some messages to the output buffer
      const msg1: SDKMessage = {
        type: 'assistant',
        message: { role: 'assistant', content: 'Hello' },
      };
      const msg2: SDKMessage = {
        type: 'assistant',
        message: { role: 'assistant', content: 'World' },
      };
      session.output.push(msg1, msg2);

      const ws = createMockWebSocket();
      sessionManager.addObserver(sessionId, ws as never);

      // Should have sent both messages
      expect(ws.send).toHaveBeenCalledTimes(2);
      expect(ws.send).toHaveBeenNthCalledWith(
        1,
        JSON.stringify({ type: 'sdk_message', data: msg1 })
      );
      expect(ws.send).toHaveBeenNthCalledWith(
        2,
        JSON.stringify({ type: 'sdk_message', data: msg2 })
      );
    });

    it('should remove observer from session', () => {
      const sessionId = 'test-session-10';
      const session = sessionManager.create(sessionId);
      const ws = createMockWebSocket();

      sessionManager.addObserver(sessionId, ws as never);
      expect(session.observers.size).toBe(1);

      sessionManager.removeObserver(sessionId, ws as never);
      expect(session.observers.size).toBe(0);
    });

    it('should allow multiple observers per session', () => {
      const sessionId = 'test-session-11';
      const session = sessionManager.create(sessionId);
      const ws1 = createMockWebSocket();
      const ws2 = createMockWebSocket();

      sessionManager.addObserver(sessionId, ws1 as never);
      sessionManager.addObserver(sessionId, ws2 as never);

      expect(session.observers.size).toBe(2);
    });
  });

  describe('Message Broadcasting', () => {
    it('should broadcast message to all observers', () => {
      const sessionId = 'test-session-12';
      sessionManager.create(sessionId);

      const ws1 = createMockWebSocket();
      const ws2 = createMockWebSocket();

      sessionManager.addObserver(sessionId, ws1 as never);
      sessionManager.addObserver(sessionId, ws2 as never);

      const message = { type: 'info' as const, data: 'Test message' };
      sessionManager.broadcast(sessionId, message);

      expect(ws1.send).toHaveBeenCalledWith(JSON.stringify(message));
      expect(ws2.send).toHaveBeenCalledWith(JSON.stringify(message));
    });

    it('should not error when broadcasting to non-existent session', () => {
      expect(() => {
        sessionManager.broadcast('non-existent', { type: 'info', data: 'test' });
      }).not.toThrow();
    });
  });

  describe('Output Buffer Management', () => {
    it('should add output to session buffer', () => {
      const sessionId = 'test-session-13';
      const session = sessionManager.create(sessionId);

      const message: SDKMessage = {
        type: 'assistant',
        message: { role: 'assistant', content: 'Test output' },
      };

      sessionManager.addOutput(sessionId, message);

      expect(session.output).toHaveLength(1);
      expect(session.output[0]).toBe(message);
    });

    it('should broadcast output to observers', () => {
      const sessionId = 'test-session-14';
      sessionManager.create(sessionId);

      const ws = createMockWebSocket();
      sessionManager.addObserver(sessionId, ws as never);

      // Clear the calls from addObserver
      ws.send.mockClear();

      const message: SDKMessage = {
        type: 'assistant',
        message: { role: 'assistant', content: 'Test output' },
      };

      sessionManager.addOutput(sessionId, message);

      expect(ws.send).toHaveBeenCalledWith(JSON.stringify({ type: 'sdk_message', data: message }));
    });

    it('should maintain circular buffer with max size', () => {
      const sessionId = 'test-session-15';
      const session = sessionManager.create(sessionId);

      // Add more than MAX_OUTPUT_BUFFER (1000) messages
      for (let i = 0; i < 1050; i++) {
        const message: SDKMessage = {
          type: 'assistant',
          message: { role: 'assistant', content: `Message ${i}` },
        };
        sessionManager.addOutput(sessionId, message);
      }

      // Should only keep last 1000 messages
      expect(session.output).toHaveLength(1000);

      // First message should be message 50 (0-49 were removed)
      expect(session.output[0].message.content).toBe('Message 50');

      // Last message should be message 1049
      expect(session.output[999].message.content).toBe('Message 1049');
    });
  });

  describe('User Message Queue', () => {
    it('should add user message to queue', () => {
      const sessionId = 'test-session-16';
      const session = sessionManager.create(sessionId);

      const userMessage: SDKUserMessage = {
        type: 'user',
        message: { role: 'user', content: 'Test user input' },
      };

      const result = sessionManager.addUserMessage(sessionId, userMessage);

      expect(result).toBe(true);
      expect(session.messageQueue).toHaveLength(1);
      expect(session.messageQueue[0]).toBe(userMessage);
    });

    it('should return false when adding message to non-existent session', () => {
      const userMessage: SDKUserMessage = {
        type: 'user',
        message: { role: 'user', content: 'Test' },
      };

      const result = sessionManager.addUserMessage('non-existent', userMessage);
      expect(result).toBe(false);
    });
  });

  describe('Session Completion', () => {
    it('should complete session with success result', () => {
      const sessionId = 'test-session-17';
      const session = sessionManager.create(sessionId);

      const result = {
        status: 'completed' as const,
        output: session.output,
      };

      sessionManager.complete(sessionId, result);

      expect(session.status).toBe('completed');
      expect(session.completedAt).toBeInstanceOf(Date);
    });

    it('should complete session with failure result', () => {
      const sessionId = 'test-session-18';
      const session = sessionManager.create(sessionId);

      const result = {
        status: 'failed' as const,
        output: session.output,
        error: 'Test error',
      };

      sessionManager.complete(sessionId, result);

      expect(session.status).toBe('failed');
      expect(session.completedAt).toBeInstanceOf(Date);
    });

    it('should resolve completion promise if set', async () => {
      const sessionId = 'test-session-19';
      const session = sessionManager.create(sessionId);

      let resolvedValue;
      const promise = new Promise((resolve) => {
        session.completionResolve = resolve as never;
      });

      void promise.then((value) => {
        resolvedValue = value;
      });

      const result = {
        status: 'completed' as const,
        output: session.output,
      };

      sessionManager.complete(sessionId, result);

      await promise;

      expect(resolvedValue).toEqual(result);
    });

    it('should broadcast completion to observers', () => {
      const sessionId = 'test-session-20';
      sessionManager.create(sessionId);

      const ws = createMockWebSocket();
      sessionManager.addObserver(sessionId, ws as never);
      ws.send.mockClear();

      const result = {
        status: 'completed' as const,
        output: [],
      };

      sessionManager.complete(sessionId, result);

      expect(ws.send).toHaveBeenCalledWith(
        JSON.stringify({ type: 'info', data: 'Session completed' })
      );
    });
  });

  describe('Session Deletion', () => {
    it('should delete session and close observers', () => {
      const sessionId = 'test-session-21';
      sessionManager.create(sessionId);

      const ws1 = createMockWebSocket();
      const ws2 = createMockWebSocket();

      sessionManager.addObserver(sessionId, ws1 as never);
      sessionManager.addObserver(sessionId, ws2 as never);

      sessionManager.delete(sessionId);

      expect(ws1.close).toHaveBeenCalled();
      expect(ws2.close).toHaveBeenCalled();
      expect(sessionManager.get(sessionId)).toBeUndefined();
    });

    it('should not error when deleting non-existent session', () => {
      expect(() => {
        sessionManager.delete('non-existent');
      }).not.toThrow();
    });
  });

  describe('Session Listing', () => {
    it('should list all active sessions', () => {
      const session1 = sessionManager.create('session-1');
      const session2 = sessionManager.create('session-2');
      const session3 = sessionManager.create('session-3');

      sessionManager.updateStatus('session-1', 'running');
      sessionManager.updateStatus('session-2', 'waiting_input');
      sessionManager.updateStatus('session-3', 'completed');

      const active = sessionManager.listActive();

      expect(active).toHaveLength(2);
      expect(active).toContain(session1);
      expect(active).toContain(session2);
      expect(active).not.toContain(session3);
    });

    it('should list all sessions', () => {
      sessionManager.create('session-1');
      sessionManager.create('session-2');
      sessionManager.create('session-3');

      const all = sessionManager.listAll();

      expect(all).toHaveLength(3);
    });
  });

  describe('Session Cleanup', () => {
    it('should clean up old completed sessions', () => {
      const session1 = sessionManager.create('session-1');
      const session2 = sessionManager.create('session-2');
      const session3 = sessionManager.create('session-3');

      // Complete sessions with different ages
      session1.completedAt = new Date(Date.now() - 7200000); // 2 hours ago
      session2.completedAt = new Date(Date.now() - 1800000); // 30 minutes ago
      session3.completedAt = undefined; // still running

      // Clean up sessions older than 1 hour
      const cleaned = sessionManager.cleanup(3600000);

      expect(cleaned).toBe(1);
      expect(sessionManager.get('session-1')).toBeUndefined();
      expect(sessionManager.get('session-2')).toBeDefined();
      expect(sessionManager.get('session-3')).toBeDefined();
    });

    it('should not clean up sessions without completedAt', () => {
      sessionManager.create('session-1');
      sessionManager.create('session-2');

      const cleaned = sessionManager.cleanup(0);

      expect(cleaned).toBe(0);
      expect(sessionManager.listAll()).toHaveLength(2);
    });
  });

  describe('Session Interruption', () => {
    it('should return false when interrupting session without active stream', () => {
      const sessionId = 'test-session-22';
      sessionManager.create(sessionId);

      const result = sessionManager.interrupt(sessionId);
      expect(result).toBe(false);
    });

    it('should return false when interrupting non-existent session', () => {
      const result = sessionManager.interrupt('non-existent');
      expect(result).toBe(false);
    });
  });
});
