/**
 * Echo Agent Tests
 *
 * Integration tests for echo agent behavior
 */
import { describe, it, expect, beforeEach, vi } from 'vitest';

import { EchoAgent } from '../agents/echo-agent';
import { sessionManager } from '../session-manager';
import type { QueryConfig } from '../message-types';

// Mock temporal-client module
vi.mock('../temporal-client', () => ({
  sendAgentOutput: vi.fn(),
  sendAgentComplete: vi.fn(),
}));

describe('EchoAgent', () => {
  let agent: EchoAgent;

  beforeEach(() => {
    sessionManager.clear();
    agent = new EchoAgent();
    vi.clearAllMocks();
  });

  describe('Agent Properties', () => {
    it('should have correct name', () => {
      expect(agent.name).toBe('echo');
    });

    it('should have description', () => {
      expect(agent.description).toBeTruthy();
      expect(typeof agent.description).toBe('string');
    });
  });

  describe('Agent Execution', () => {
    it('should echo back the prompt', async () => {
      const session = sessionManager.create('test-session-1');
      const prompt = 'Hello, World!';
      const config: QueryConfig = {};

      const result = await agent.run(session, prompt, config);

      expect(result.status).toBe('completed');
      expect(result.output).toHaveLength(2); // assistant message + result message

      const assistantMessage = result.output[0];
      expect(assistantMessage.type).toBe('assistant');
      expect(assistantMessage.message.content).toContain('Echo:');
      expect(assistantMessage.message.content).toContain(prompt);
    });

    it('should update session status to running', async () => {
      const session = sessionManager.create('test-session-2');
      const prompt = 'Test';
      const config: QueryConfig = {};

      expect(session.status).toBe('starting');

      const executePromise = agent.run(session, prompt, config);

      // Give it a moment to update status
      await new Promise((r) => setTimeout(r, 10));

      expect(session.status).toBe('running');

      await executePromise;
    });

    it('should complete session with completed status', async () => {
      const session = sessionManager.create('test-session-3');
      const prompt = 'Complete test';
      const config: QueryConfig = {};

      await agent.run(session, prompt, config);

      expect(session.status).toBe('completed');
      expect(session.completedAt).toBeInstanceOf(Date);
    });

    it('should add output messages to session', async () => {
      const session = sessionManager.create('test-session-4');
      const prompt = 'Output test';
      const config: QueryConfig = {};

      await agent.run(session, prompt, config);

      expect(session.output.length).toBeGreaterThan(0);

      // Should have assistant message
      const assistantMsg = session.output.find((msg) => msg.type === 'assistant');
      expect(assistantMsg).toBeDefined();
      expect(assistantMsg?.message.content).toContain(prompt);

      // Should have result message
      const resultMsg = session.output.find((msg) => msg.type === 'result');
      expect(resultMsg).toBeDefined();
      expect(resultMsg?.subtype).toBe('success');
    });

    it('should broadcast messages to observers', async () => {
      const session = sessionManager.create('test-session-5');
      const prompt = 'Broadcast test';
      const config: QueryConfig = {};

      // Add a mock observer
      const mockWs = {
        send: vi.fn(),
        close: vi.fn(),
      };
      sessionManager.addObserver('test-session-5', mockWs as never);

      // Clear initial sends from addObserver
      mockWs.send.mockClear();

      await agent.run(session, prompt, config);

      // Should have broadcast at least one message
      expect(mockWs.send.mock.calls.length).toBeGreaterThan(0);

      // Check that messages were sent
      const sentMessages = mockWs.send.mock.calls.map((call) => JSON.parse(call[0]));
      const hasMessageType = sentMessages.some((msg) => msg.type === 'message');
      expect(hasMessageType).toBe(true);
    });

    it('should include result message with success subtype', async () => {
      const session = sessionManager.create('test-session-6');
      const prompt = 'Result test';
      const config: QueryConfig = {};

      const result = await agent.run(session, prompt, config);

      const resultMessage = result.output.find((msg) => msg.type === 'result');
      expect(resultMessage).toBeDefined();
      expect(resultMessage).toMatchObject({
        type: 'result',
        subtype: 'success',
      });
    });

    it('should handle empty prompts', async () => {
      const session = sessionManager.create('test-session-7');
      const prompt = '';
      const config: QueryConfig = {};

      const result = await agent.run(session, prompt, config);

      expect(result.status).toBe('completed');
      expect(result.output.length).toBeGreaterThan(0);
    });

    it('should handle long prompts', async () => {
      const session = sessionManager.create('test-session-8');
      const prompt = 'A'.repeat(1000);
      const config: QueryConfig = {};

      const result = await agent.run(session, prompt, config);

      expect(result.status).toBe('completed');
      const assistantMessage = result.output[0];
      expect(assistantMessage.message.content).toContain(prompt);
    });

    it('should handle special characters in prompts', async () => {
      const session = sessionManager.create('test-session-9');
      const prompt = 'Test with "quotes" and \\backslashes\\ and newlines\n\n';
      const config: QueryConfig = {};

      const result = await agent.run(session, prompt, config);

      expect(result.status).toBe('completed');
      const assistantMessage = result.output[0];
      expect(assistantMessage.message.content).toContain(prompt);
    });
  });

  describe('Agent with Workflow Integration', () => {
    it('should handle session with workflowId', async () => {
      const session = sessionManager.create('test-session-10', 'workflow-123');
      const prompt = 'Workflow test';
      const config: QueryConfig = {};

      const result = await agent.run(session, prompt, config);

      expect(result.status).toBe('completed');
      expect(session.workflowId).toBe('workflow-123');
    });

    it('should send output to Temporal when workflowId is present', async () => {
      const { sendAgentOutput } = await import('../temporal-client');

      const session = sessionManager.create('test-session-11', 'workflow-456');
      const prompt = 'Temporal output test';
      const config: QueryConfig = {};

      await agent.run(session, prompt, config);

      expect(sendAgentOutput).toHaveBeenCalled();
      expect(sendAgentOutput).toHaveBeenCalledWith(
        'workflow-456',
        'test-session-11',
        expect.any(String)
      );
    });

    it('should send completion to Temporal when workflowId is present', async () => {
      const { sendAgentComplete } = await import('../temporal-client');

      const session = sessionManager.create('test-session-12', 'workflow-789');
      const prompt = 'Temporal complete test';
      const config: QueryConfig = {};

      await agent.run(session, prompt, config);

      expect(sendAgentComplete).toHaveBeenCalled();
      expect(sendAgentComplete).toHaveBeenCalledWith('workflow-789', {
        sessionId: 'test-session-12',
        status: 'completed',
        output: expect.any(Array),
      });
    });

    it('should not send to Temporal when workflowId is absent', async () => {
      const { sendAgentOutput, sendAgentComplete } = await import('../temporal-client');

      const session = sessionManager.create('test-session-13'); // No workflowId
      const prompt = 'No workflow test';
      const config: QueryConfig = {};

      await agent.run(session, prompt, config);

      // Should not have been called for this session
      // Check the last calls to verify they weren't for this session
      const outputCalls = (sendAgentOutput as ReturnType<typeof vi.fn>).mock.calls;
      const completeCalls = (sendAgentComplete as ReturnType<typeof vi.fn>).mock.calls;

      // Check if session was called
      const outputHasSession = outputCalls.some((call) => call[1] === 'test-session-13');
      const completeHasSession = completeCalls.some((call) => call[1] === 'test-session-13');

      expect(outputHasSession).toBe(false);
      expect(completeHasSession).toBe(false);
    });
  });

  describe('Agent Performance', () => {
    it('should complete within reasonable time', async () => {
      const session = sessionManager.create('test-session-14');
      const prompt = 'Performance test';
      const config: QueryConfig = {};

      const startTime = Date.now();
      await agent.run(session, prompt, config);
      const duration = Date.now() - startTime;

      // Should complete in less than 1 second (includes 50ms delay)
      expect(duration).toBeLessThan(1000);
    });

    it('should handle multiple sequential executions', async () => {
      const config: QueryConfig = {};

      for (let i = 0; i < 5; i++) {
        const session = sessionManager.create(`test-session-multi-${i}`);
        const result = await agent.run(session, `Test ${i}`, config);
        expect(result.status).toBe('completed');
      }

      const allSessions = sessionManager.listAll();
      expect(allSessions).toHaveLength(5);
      expect(allSessions.every((s) => s.status === 'completed')).toBe(true);
    });
  });

  describe('Agent Error Handling', () => {
    it('should handle session without affecting global state', async () => {
      const session1 = sessionManager.create('test-session-15');
      const session2 = sessionManager.create('test-session-16');

      await agent.run(session1, 'Test 1', {});

      // Session2 should be unaffected
      expect(session2.status).toBe('starting');
      expect(session2.output).toHaveLength(0);

      await agent.run(session2, 'Test 2', {});

      expect(session1.output).not.toEqual(session2.output);
    });
  });

  describe('Output Format', () => {
    it('should produce valid assistant message format', async () => {
      const session = sessionManager.create('test-session-17');
      const prompt = 'Format test';
      const config: QueryConfig = {};

      const result = await agent.run(session, prompt, config);

      const assistantMessage = result.output[0];
      expect(assistantMessage).toHaveProperty('type', 'assistant');
      expect(assistantMessage).toHaveProperty('message');
      expect(assistantMessage.message).toHaveProperty('role', 'assistant');
      expect(assistantMessage.message).toHaveProperty('content');
    });

    it('should produce valid result message format', async () => {
      const session = sessionManager.create('test-session-18');
      const prompt = 'Result format test';
      const config: QueryConfig = {};

      const result = await agent.run(session, prompt, config);

      const resultMessage = result.output.find((msg) => msg.type === 'result');
      expect(resultMessage).toHaveProperty('type', 'result');
      expect(resultMessage).toHaveProperty('subtype', 'success');
    });

    it('should return output array in ExecuteResult', async () => {
      const session = sessionManager.create('test-session-19');
      const prompt = 'Execute result test';
      const config: QueryConfig = {};

      const result = await agent.run(session, prompt, config);

      expect(result).toHaveProperty('status');
      expect(result).toHaveProperty('output');
      expect(Array.isArray(result.output)).toBe(true);
    });
  });
});
