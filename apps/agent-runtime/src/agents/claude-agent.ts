/**
 * Claude Agent
 *
 * Real Claude Code agent implementation using the Claude Agent SDK.
 */
import { homedir } from 'os';
import { join } from 'path';

import {
  query,
  type Options,
  type SDKUserMessage,
  type SDKMessage,
} from '@anthropic-ai/claude-agent-sdk';

import { WORKSPACE_DIR_NAME } from '../const';
import type { QueryConfig } from '../message-types';
import { sessionManager, type AgentSession, type ExecuteResult } from '../session-manager';
import { sendAgentOutput, sendAgentComplete } from '../temporal-client';

import type { Agent } from './types';

const workspaceDirectory = join(homedir(), WORKSPACE_DIR_NAME);

/**
 * Async generator that yields messages from a session's queue
 */
async function* generateMessages(
  session: AgentSession,
  signal?: AbortSignal
): AsyncGenerator<SDKUserMessage> {
  while (session.status === 'running' || session.status === 'starting') {
    // Check if aborted
    if (signal?.aborted) {
      return;
    }

    while (session.messageQueue.length > 0) {
      const message = session.messageQueue.shift();
      if (message) yield message;
    }
    await new Promise((resolve) => setTimeout(resolve, 10));
  }
}

/**
 * Create query options for the agent
 */
function createQueryOptions(session: AgentSession, config: QueryConfig): Options {
  return {
    permissionMode: 'bypassPermissions',
    allowDangerouslySkipPermissions: true,
    settingSources: ['local'],
    cwd: workspaceDirectory,
    stderr: (data: string) => {
      sessionManager.broadcast(session.sessionId, { type: 'info', data });
      if (session.workflowId) {
        void sendAgentOutput(session.workflowId, session.sessionId, data);
      }
    },
    ...config,
  };
}

/**
 * Handle a message from the agent stream
 */
function handleAgentMessage(session: AgentSession, message: SDKMessage): ExecuteResult | null {
  sessionManager.addOutput(session.sessionId, message);

  if (session.workflowId) {
    const chunk = JSON.stringify(message);
    void sendAgentOutput(session.workflowId, session.sessionId, chunk);
  }

  if (message.type === 'result') {
    return { status: 'completed', output: session.output };
  }

  return null;
}

/**
 * Complete a session and notify Temporal
 */
function completeSession(session: AgentSession, result: ExecuteResult): void {
  sessionManager.complete(session.sessionId, result);

  if (session.workflowId) {
    void sendAgentComplete(session.workflowId, {
      sessionId: session.sessionId,
      status: result.status,
      output: result.output,
      error: result.error,
    });
  }
}

/**
 * Claude Agent - uses the Claude Agent SDK to run Claude Code.
 */
export class ClaudeAgent implements Agent {
  readonly name = 'claude';
  readonly description = 'Real Claude Code agent using Claude Agent SDK';

  async run(
    session: AgentSession,
    prompt: string,
    config: QueryConfig,
    signal?: AbortSignal
  ): Promise<ExecuteResult> {
    sessionManager.updateStatus(session.sessionId, 'running');

    session.messageQueue.push({
      type: 'user',
      session_id: session.sessionId,
      message: { role: 'user', content: prompt },
    });

    try {
      const options = createQueryOptions(session, config);
      session.activeStream = query({ prompt: generateMessages(session, signal), options });

      for await (const message of session.activeStream) {
        // Check if aborted between messages
        if (signal?.aborted) {
          const result: ExecuteResult = { status: 'interrupted', output: session.output };
          sessionManager.complete(session.sessionId, result);
          return result;
        }

        const result = handleAgentMessage(session, message);
        if (result) {
          completeSession(session, result);
          return result;
        }
      }

      // Stream ended without result (interrupted)
      const result: ExecuteResult = { status: 'interrupted', output: session.output };
      sessionManager.complete(session.sessionId, result);
      return result;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      const result: ExecuteResult = {
        status: 'failed',
        output: session.output,
        error: errorMessage,
      };
      completeSession(session, result);
      return result;
    } finally {
      session.activeStream = null;
    }
  }
}
