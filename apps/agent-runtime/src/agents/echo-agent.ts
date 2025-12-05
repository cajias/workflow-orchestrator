/**
 * Echo Agent
 *
 * A simple agent that echoes back the prompt. Useful for debugging.
 */
import type { QueryConfig } from '../message-types';
import { sessionManager, type AgentSession, type ExecuteResult } from '../session-manager';
import { sendAgentOutput, sendAgentComplete } from '../temporal-client';

import type { Agent } from './types';

/**
 * Echo Agent - echoes the prompt back as output.
 */
export class EchoAgent implements Agent {
  readonly name = 'echo';
  readonly description = 'Echo agent that returns the prompt (for debugging)';

  async run(
    session: AgentSession,
    prompt: string,
    _config: QueryConfig,
    signal?: AbortSignal
  ): Promise<ExecuteResult> {
    sessionManager.updateStatus(session.sessionId, 'running');

    // Small delay to simulate processing
    await new Promise((r) => setTimeout(r, 50));

    // Check if aborted after delay
    if (signal?.aborted) {
      const result: ExecuteResult = { status: 'interrupted', output: session.output };
      sessionManager.complete(session.sessionId, result);
      return result;
    }

    // Echo the prompt
    const output = {
      type: 'assistant' as const,
      message: { role: 'assistant' as const, content: `Echo: ${prompt}` },
    };
    sessionManager.addOutput(session.sessionId, output);
    sessionManager.broadcast(session.sessionId, { type: 'message', data: output });

    if (session.workflowId) {
      void sendAgentOutput(session.workflowId, session.sessionId, JSON.stringify(output));
    }

    // Complete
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
}
