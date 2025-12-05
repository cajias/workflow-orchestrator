/**
 * Session Manager
 *
 * Manages multiple agent sessions, allowing:
 * - Multiple concurrent sessions (each in isolation)
 * - Multiple WebSocket observers per session
 * - Session lifecycle tracking
 */
import type { query, SDKMessage, SDKUserMessage } from '@anthropic-ai/claude-agent-sdk';
import type { ServerWebSocket } from 'bun';

import type { WSOutputMessage } from './message-types';

export type SessionStatus = 'starting' | 'running' | 'waiting_input' | 'completed' | 'failed';

export interface AgentSession {
  sessionId: string;
  workflowId?: string;
  status: SessionStatus;
  startedAt: Date;
  completedAt?: Date;

  // Message queue for user inputs
  messageQueue: SDKUserMessage[];

  // Active stream reference for interrupts
  // eslint-disable-next-line @typescript-eslint/no-redundant-type-constituents
  activeStream: ReturnType<typeof query> | null;

  // WebSocket observers (multiple allowed)
  observers: Set<ServerWebSocket>;

  // Output buffer (circular, last N messages)
  output: SDKMessage[];

  // Completion promise for /execute endpoint
  completionResolve?: (result: ExecuteResult) => void;
}

export interface ExecuteResult {
  status: 'completed' | 'failed' | 'interrupted';
  output: SDKMessage[];
  error?: string;
}

const MAX_OUTPUT_BUFFER = 1000;

class SessionManager {
  private sessions: Map<string, AgentSession> = new Map();

  /**
   * Create a new session
   */
  create(sessionId: string, workflowId?: string): AgentSession {
    if (this.sessions.has(sessionId)) {
      throw new Error(`Session ${sessionId} already exists`);
    }

    const session: AgentSession = {
      sessionId,
      workflowId,
      status: 'starting',
      startedAt: new Date(),
      messageQueue: [],
      activeStream: null,
      observers: new Set(),
      output: [],
    };

    this.sessions.set(sessionId, session);
    return session;
  }

  /**
   * Get a session by ID
   */
  get(sessionId: string): AgentSession | undefined {
    return this.sessions.get(sessionId);
  }

  /**
   * Get session by workflow ID
   */
  getByWorkflowId(workflowId: string): AgentSession | undefined {
    for (const session of this.sessions.values()) {
      if (session.workflowId === workflowId) {
        return session;
      }
    }
    return undefined;
  }

  /**
   * Update session status
   */
  updateStatus(sessionId: string, status: SessionStatus): void {
    const session = this.sessions.get(sessionId);
    if (session) {
      session.status = status;
      if (status === 'completed' || status === 'failed') {
        session.completedAt = new Date();
      }
    }
  }

  /**
   * Add an observer to a session
   */
  addObserver(sessionId: string, ws: ServerWebSocket): boolean {
    const session = this.sessions.get(sessionId);
    if (!session) return false;

    session.observers.add(ws);

    // Send current output buffer to new observer
    for (const msg of session.output) {
      const output: WSOutputMessage = { type: 'sdk_message', data: msg };
      ws.send(JSON.stringify(output));
    }

    return true;
  }

  /**
   * Remove an observer from a session
   */
  removeObserver(sessionId: string, ws: ServerWebSocket): void {
    const session = this.sessions.get(sessionId);
    if (session) {
      session.observers.delete(ws);
    }
  }

  /**
   * Broadcast a message to all observers
   */
  broadcast(sessionId: string, message: WSOutputMessage): void {
    const session = this.sessions.get(sessionId);
    if (!session) return;

    const data = JSON.stringify(message);
    for (const ws of session.observers) {
      ws.send(data);
    }
  }

  /**
   * Add output to session buffer and broadcast
   */
  addOutput(sessionId: string, message: SDKMessage): void {
    const session = this.sessions.get(sessionId);
    if (!session) return;

    // Add to circular buffer
    session.output.push(message);
    if (session.output.length > MAX_OUTPUT_BUFFER) {
      session.output.shift();
    }

    // Broadcast to observers
    this.broadcast(sessionId, { type: 'sdk_message', data: message });
  }

  /**
   * Add a user message to the session queue
   */
  addUserMessage(sessionId: string, message: SDKUserMessage): boolean {
    const session = this.sessions.get(sessionId);
    if (!session) return false;

    session.messageQueue.push(message);
    return true;
  }

  /**
   * Interrupt a session
   */
  interrupt(sessionId: string): boolean {
    const session = this.sessions.get(sessionId);
    if (!session?.activeStream) return false;

    session.activeStream.interrupt();
    return true;
  }

  /**
   * Complete a session with result
   */
  complete(sessionId: string, result: ExecuteResult): void {
    const session = this.sessions.get(sessionId);
    if (!session) return;

    session.status = result.status === 'completed' ? 'completed' : 'failed';
    session.completedAt = new Date();

    if (session.completionResolve) {
      session.completionResolve(result);
    }

    // Notify observers
    this.broadcast(sessionId, {
      type: 'info',
      data: `Session ${result.status}`,
    });
  }

  /**
   * Delete a session
   */
  delete(sessionId: string): void {
    const session = this.sessions.get(sessionId);
    if (session) {
      // Close all observer connections
      for (const ws of session.observers) {
        ws.close();
      }
      this.sessions.delete(sessionId);
    }
  }

  /**
   * List all active sessions
   */
  listActive(): AgentSession[] {
    return Array.from(this.sessions.values()).filter(
      (s) => s.status === 'running' || s.status === 'starting' || s.status === 'waiting_input'
    );
  }

  /**
   * List all sessions
   */
  listAll(): AgentSession[] {
    return Array.from(this.sessions.values());
  }

  /**
   * Clear all sessions (for testing)
   */
  clear(): void {
    this.sessions.clear();
  }

  /**
   * Clean up old completed sessions (older than maxAge)
   */
  cleanup(maxAgeMs: number = 3600000): number {
    const now = Date.now();
    let cleaned = 0;

    for (const [id, session] of this.sessions) {
      if (session.completedAt && now - session.completedAt.getTime() > maxAgeMs) {
        this.delete(id);
        cleaned++;
      }
    }

    return cleaned;
  }
}

// Singleton instance
export const sessionManager = new SessionManager();
