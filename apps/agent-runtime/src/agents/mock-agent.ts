/**
 * Mock Agent
 *
 * A mock agent for testing that can be controlled to succeed or fail.
 * Behavior is controlled via:
 *   1. Static configuration (MockAgent.configure())
 *   2. Prompt keywords: "fail", "error", "timeout" trigger failures
 */
import type { QueryConfig } from '../message-types';
import { sessionManager, type AgentSession, type ExecuteResult } from '../session-manager';
import { sendAgentOutput, sendAgentComplete } from '../temporal-client';

import type { Agent } from './types';

/**
 * Mock agent configuration.
 */
export interface MockAgentConfig {
  /** Force executions to succeed (default: true) */
  shouldSucceed: boolean;
  /** Delay before responding in ms (default: 100) */
  delayMs: number;
  /** Error message for failures */
  errorMessage: string;
  /** Simulated output messages */
  outputMessages: string[];
}

// Global mock configuration
let mockConfig: MockAgentConfig = getDefaultConfig();

function getDefaultConfig(): MockAgentConfig {
  return {
    shouldSucceed: true,
    delayMs: 100,
    errorMessage: 'Mock agent execution failed',
    outputMessages: ['Analyzing task...', 'Processing...', 'Done.'],
  };
}

/**
 * Check if the prompt should trigger a failure.
 */
function shouldFail(prompt: string): boolean {
  if (!mockConfig.shouldSucceed) {
    return true;
  }
  const failKeywords = ['fail', 'error', 'timeout', 'crash', 'reject'];
  const lowerPrompt = prompt.toLowerCase();
  return failKeywords.some((keyword) => lowerPrompt.includes(keyword));
}

/**
 * Create an interrupted result and complete the session.
 */
function createInterruptedResult(sessionId: string, output: unknown[]): ExecuteResult {
  const result: ExecuteResult = { status: 'interrupted', output };
  sessionManager.complete(sessionId, result);
  return result;
}

/**
 * Broadcast output messages with delays.
 */
async function broadcastMessages(
  session: AgentSession,
  signal?: AbortSignal
): Promise<ExecuteResult | null> {
  for (const message of mockConfig.outputMessages) {
    if (signal?.aborted) {
      return createInterruptedResult(session.sessionId, session.output);
    }

    const output = {
      type: 'assistant' as const,
      message: { role: 'assistant' as const, content: message },
    };
    sessionManager.addOutput(session.sessionId, output);
    sessionManager.broadcast(session.sessionId, { type: 'message', data: output });

    if (session.workflowId) {
      void sendAgentOutput(session.workflowId, session.sessionId, JSON.stringify(output));
    }

    await new Promise((r) => setTimeout(r, 50));
  }
  return null;
}

/**
 * Complete session with failure.
 */
function completeWithFailure(session: AgentSession): ExecuteResult {
  const result: ExecuteResult = {
    status: 'failed',
    output: session.output,
    error: mockConfig.errorMessage,
  };
  sessionManager.complete(session.sessionId, result);

  if (session.workflowId) {
    void sendAgentComplete(session.workflowId, {
      sessionId: session.sessionId,
      status: 'failed',
      output: session.output,
      error: mockConfig.errorMessage,
    });
  }

  return result;
}

/**
 * Complete session with success.
 */
function completeWithSuccess(session: AgentSession): ExecuteResult {
  const resultMessage = { type: 'result' as const, subtype: 'success' as const };
  sessionManager.addOutput(session.sessionId, resultMessage);

  const result: ExecuteResult = { status: 'completed', output: session.output };
  sessionManager.complete(session.sessionId, result);

  if (session.workflowId) {
    void sendAgentComplete(session.workflowId, {
      sessionId: session.sessionId,
      status: 'completed',
      output: session.output,
    });
  }

  return result;
}

/**
 * Mock Agent - for testing without real Claude.
 */
export class MockAgent implements Agent {
  readonly name = 'mock';
  readonly description = 'Mock agent for testing (no Claude API calls)';

  /**
   * Configure mock behavior.
   */
  static configure(config: Partial<MockAgentConfig>): void {
    mockConfig = { ...mockConfig, ...config };
  }

  /**
   * Reset to default configuration.
   */
  static reset(): void {
    mockConfig = getDefaultConfig();
  }

  /**
   * Get current configuration.
   */
  static getConfig(): MockAgentConfig {
    return { ...mockConfig };
  }

  /**
   * Configure mock to succeed.
   */
  static setSuccess(): void {
    mockConfig.shouldSucceed = true;
  }

  /**
   * Configure mock to fail.
   */
  static setFailure(errorMessage?: string): void {
    mockConfig.shouldSucceed = false;
    if (errorMessage) {
      mockConfig.errorMessage = errorMessage;
    }
  }

  async run(
    session: AgentSession,
    prompt: string,
    _config: QueryConfig,
    signal?: AbortSignal
  ): Promise<ExecuteResult> {
    sessionManager.updateStatus(session.sessionId, 'running');

    // Simulate processing delay
    await new Promise((r) => setTimeout(r, mockConfig.delayMs));

    // Check if aborted after delay
    if (signal?.aborted) {
      return createInterruptedResult(session.sessionId, session.output);
    }

    // Broadcast simulated output messages
    const interruptedResult = await broadcastMessages(session, signal);
    if (interruptedResult) {
      return interruptedResult;
    }

    // Determine outcome and complete
    return shouldFail(prompt) ? completeWithFailure(session) : completeWithSuccess(session);
  }
}
