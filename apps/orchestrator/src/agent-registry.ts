/**
 * Agent Session Registry
 *
 * Tracks running agent sessions and their connection endpoints.
 * Used to enable interactive attach capability - allowing UIs to dial into
 * running agent sessions.
 */

export interface AgentSession {
  /** Unique session ID */
  sessionId: string;
  /** WebSocket URL for connecting to the agent */
  wsUrl: string;
  /** HTTP URL for health checks and config */
  httpUrl: string;
  /** Task ID this agent is working on (if any) */
  taskId?: string;
  /** Session creation time */
  createdAt: Date;
  /** Session status */
  status: 'starting' | 'running' | 'stopped' | 'failed';
  /** Container ID (for Docker-based agents) */
  containerId?: string;
}

/**
 * In-memory registry for agent sessions.
 * Note: For multi-worker deployments, replace with Redis or similar distributed storage.
 */
class AgentSessionRegistry {
  private sessions: Map<string, AgentSession> = new Map();

  /**
   * Register a new agent session
   */
  register(session: AgentSession): void {
    this.sessions.set(session.sessionId, session);
  }

  /**
   * Get an agent session by ID
   */
  get(sessionId: string): AgentSession | undefined {
    return this.sessions.get(sessionId);
  }

  /**
   * Update an agent session
   */
  update(sessionId: string, updates: Partial<AgentSession>): boolean {
    const session = this.sessions.get(sessionId);
    if (!session) return false;

    this.sessions.set(sessionId, { ...session, ...updates });
    return true;
  }

  /**
   * Remove an agent session
   */
  remove(sessionId: string): boolean {
    return this.sessions.delete(sessionId);
  }

  /**
   * List all active sessions
   */
  listActive(): AgentSession[] {
    return Array.from(this.sessions.values()).filter(
      (s) => s.status === 'running' || s.status === 'starting'
    );
  }

  /**
   * List sessions for a specific task
   */
  getByTaskId(taskId: string): AgentSession | undefined {
    return Array.from(this.sessions.values()).find((s) => s.taskId === taskId);
  }

  /**
   * Get connection info for attaching to an agent
   */
  getAttachInfo(sessionId: string): { wsUrl: string; httpUrl: string } | undefined {
    const session = this.sessions.get(sessionId);
    if (!session || session.status !== 'running') return undefined;

    return {
      wsUrl: session.wsUrl,
      httpUrl: session.httpUrl,
    };
  }
}

// Singleton instance
export const agentRegistry = new AgentSessionRegistry();
