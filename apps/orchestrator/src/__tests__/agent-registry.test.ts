/**
 * Tests for AgentSessionRegistry
 *
 * Tests the agent registry singleton for CRUD operations on agent sessions.
 */
import { describe, it, expect, beforeEach } from 'vitest';

import { agentRegistry, type AgentSession } from '../agent-registry';

describe('AgentSessionRegistry', () => {
  // Helper to create a mock session
  const createMockSession = (overrides: Partial<AgentSession> = {}): AgentSession => ({
    sessionId: `sess-${Date.now()}`,
    wsUrl: 'ws://localhost:3001/ws',
    httpUrl: 'http://localhost:3001',
    status: 'running',
    createdAt: new Date(),
    ...overrides,
  });

  beforeEach(() => {
    // Clear the registry before each test
    // Since this is a singleton, we need to remove all sessions
    const sessions = agentRegistry.listActive();
    sessions.forEach((s) => agentRegistry.remove(s.sessionId));
  });

  describe('register', () => {
    it('should register a new session', () => {
      const session = createMockSession({ sessionId: 'test-1' });
      agentRegistry.register(session);

      const retrieved = agentRegistry.get('test-1');
      expect(retrieved).toEqual(session);
    });

    it('should overwrite existing session with same ID', () => {
      const session1 = createMockSession({ sessionId: 'test-1', status: 'starting' });
      const session2 = createMockSession({ sessionId: 'test-1', status: 'running' });

      agentRegistry.register(session1);
      agentRegistry.register(session2);

      const retrieved = agentRegistry.get('test-1');
      expect(retrieved?.status).toBe('running');
    });
  });

  describe('get', () => {
    it('should return undefined for non-existent session', () => {
      const result = agentRegistry.get('non-existent');
      expect(result).toBeUndefined();
    });

    it('should retrieve registered session', () => {
      const session = createMockSession({ sessionId: 'test-1' });
      agentRegistry.register(session);

      const retrieved = agentRegistry.get('test-1');
      expect(retrieved).toEqual(session);
    });
  });

  describe('update', () => {
    it('should update existing session', () => {
      const session = createMockSession({ sessionId: 'test-1', status: 'starting' });
      agentRegistry.register(session);

      const updated = agentRegistry.update('test-1', { status: 'running' });
      expect(updated).toBe(true);

      const retrieved = agentRegistry.get('test-1');
      expect(retrieved?.status).toBe('running');
      expect(retrieved?.sessionId).toBe('test-1');
    });

    it('should return false for non-existent session', () => {
      const result = agentRegistry.update('non-existent', { status: 'running' });
      expect(result).toBe(false);
    });

    it('should merge updates with existing session', () => {
      const session = createMockSession({
        sessionId: 'test-1',
        status: 'starting',
        taskId: 'task-1',
      });
      agentRegistry.register(session);

      agentRegistry.update('test-1', { status: 'running' });

      const retrieved = agentRegistry.get('test-1');
      expect(retrieved?.status).toBe('running');
      expect(retrieved?.taskId).toBe('task-1');
      expect(retrieved?.sessionId).toBe('test-1');
    });
  });

  describe('remove', () => {
    it('should remove existing session', () => {
      const session = createMockSession({ sessionId: 'test-1' });
      agentRegistry.register(session);

      const removed = agentRegistry.remove('test-1');
      expect(removed).toBe(true);

      const retrieved = agentRegistry.get('test-1');
      expect(retrieved).toBeUndefined();
    });

    it('should return false for non-existent session', () => {
      const result = agentRegistry.remove('non-existent');
      expect(result).toBe(false);
    });
  });

  describe('listActive', () => {
    it('should return empty array when no sessions', () => {
      const active = agentRegistry.listActive();
      expect(active).toEqual([]);
    });

    it('should return only running and starting sessions', () => {
      const session1 = createMockSession({ sessionId: 'test-1', status: 'starting' });
      const session2 = createMockSession({ sessionId: 'test-2', status: 'running' });
      const session3 = createMockSession({ sessionId: 'test-3', status: 'stopped' });
      const session4 = createMockSession({ sessionId: 'test-4', status: 'failed' });

      agentRegistry.register(session1);
      agentRegistry.register(session2);
      agentRegistry.register(session3);
      agentRegistry.register(session4);

      const active = agentRegistry.listActive();
      expect(active).toHaveLength(2);
      expect(active.map((s) => s.sessionId)).toContain('test-1');
      expect(active.map((s) => s.sessionId)).toContain('test-2');
    });

    it('should return all sessions when all are active', () => {
      const session1 = createMockSession({ sessionId: 'test-1', status: 'starting' });
      const session2 = createMockSession({ sessionId: 'test-2', status: 'running' });

      agentRegistry.register(session1);
      agentRegistry.register(session2);

      const active = agentRegistry.listActive();
      expect(active).toHaveLength(2);
    });
  });

  describe('getByTaskId', () => {
    it('should return undefined when no session for task', () => {
      const result = agentRegistry.getByTaskId('non-existent-task');
      expect(result).toBeUndefined();
    });

    it('should find session by task ID', () => {
      const session1 = createMockSession({ sessionId: 'test-1', taskId: 'task-1' });
      const session2 = createMockSession({ sessionId: 'test-2', taskId: 'task-2' });

      agentRegistry.register(session1);
      agentRegistry.register(session2);

      const found = agentRegistry.getByTaskId('task-1');
      expect(found?.sessionId).toBe('test-1');
    });

    it('should return first matching session when multiple have same task ID', () => {
      const session1 = createMockSession({ sessionId: 'test-1', taskId: 'task-1' });
      const session2 = createMockSession({ sessionId: 'test-2', taskId: 'task-1' });

      agentRegistry.register(session1);
      agentRegistry.register(session2);

      const found = agentRegistry.getByTaskId('task-1');
      expect(found?.sessionId).toBe('test-1');
    });

    it('should handle sessions without task IDs', () => {
      const session = createMockSession({ sessionId: 'test-1' });
      agentRegistry.register(session);

      const found = agentRegistry.getByTaskId('task-1');
      expect(found).toBeUndefined();
    });
  });

  describe('getAttachInfo', () => {
    it('should return undefined for non-existent session', () => {
      const result = agentRegistry.getAttachInfo('non-existent');
      expect(result).toBeUndefined();
    });

    it('should return undefined for non-running session', () => {
      const session = createMockSession({ sessionId: 'test-1', status: 'stopped' });
      agentRegistry.register(session);

      const result = agentRegistry.getAttachInfo('test-1');
      expect(result).toBeUndefined();
    });

    it('should return attach info for running session', () => {
      const session = createMockSession({
        sessionId: 'test-1',
        status: 'running',
        wsUrl: 'ws://example.com/ws',
        httpUrl: 'http://example.com',
      });
      agentRegistry.register(session);

      const result = agentRegistry.getAttachInfo('test-1');
      expect(result).toEqual({
        wsUrl: 'ws://example.com/ws',
        httpUrl: 'http://example.com',
      });
    });

    it('should return only wsUrl and httpUrl fields', () => {
      const session = createMockSession({
        sessionId: 'test-1',
        status: 'running',
        taskId: 'task-1',
        containerId: 'container-1',
      });
      agentRegistry.register(session);

      const result = agentRegistry.getAttachInfo('test-1');
      expect(result).toEqual({
        wsUrl: session.wsUrl,
        httpUrl: session.httpUrl,
      });
      expect(Object.keys(result ?? {})).toEqual(['wsUrl', 'httpUrl']);
    });
  });

  describe('integration - lifecycle', () => {
    it('should handle complete session lifecycle', () => {
      // Register a starting session
      const session = createMockSession({
        sessionId: 'lifecycle-test',
        status: 'starting',
        taskId: 'task-1',
      });
      agentRegistry.register(session);

      // Verify it appears in active list
      let active = agentRegistry.listActive();
      expect(active).toHaveLength(1);

      // Update to running
      agentRegistry.update('lifecycle-test', { status: 'running' });
      const running = agentRegistry.get('lifecycle-test');
      expect(running?.status).toBe('running');

      // Get attach info
      const attachInfo = agentRegistry.getAttachInfo('lifecycle-test');
      expect(attachInfo).toBeDefined();
      expect(attachInfo?.wsUrl).toBe(session.wsUrl);

      // Update to stopped
      agentRegistry.update('lifecycle-test', { status: 'stopped' });

      // Should no longer appear in active list
      active = agentRegistry.listActive();
      expect(active).toHaveLength(0);

      // Attach info should be unavailable
      const stoppedAttachInfo = agentRegistry.getAttachInfo('lifecycle-test');
      expect(stoppedAttachInfo).toBeUndefined();

      // Remove session
      const removed = agentRegistry.remove('lifecycle-test');
      expect(removed).toBe(true);

      // Should be completely gone
      const retrieved = agentRegistry.get('lifecycle-test');
      expect(retrieved).toBeUndefined();
    });
  });
});
