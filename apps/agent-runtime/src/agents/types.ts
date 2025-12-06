/**
 * Agent Types
 *
 * Interface definitions for pluggable agent implementations.
 */
import type { AgentSession, ExecuteResult } from '../session-manager';
import type { QueryConfig } from '../message-types';

/**
 * Agent interface - all agent implementations must implement this.
 */
export interface Agent {
  /** Unique identifier for the agent */
  readonly name: string;

  /** Human-readable description */
  readonly description: string;

  /**
   * Run the agent with the given session and prompt.
   * The agent should update the session status and broadcast messages to observers.
   * @param signal Optional AbortSignal to cancel the execution
   */
  run(
    session: AgentSession,
    prompt: string,
    config: QueryConfig,
    signal?: AbortSignal
  ): Promise<ExecuteResult>;
}

/**
 * Agent constructor type for registration.
 */
export type AgentConstructor = new () => Agent;

/**
 * Available agent names.
 */
export type AgentName = 'claude' | 'mock' | 'echo';
