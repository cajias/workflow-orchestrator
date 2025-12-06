/**
 * Agent Proxy Routes
 *
 * WebSocket proxy to connect UI clients to running agent sessions.
 * The UI queries Temporal to get the agent's runtimeUrl, then connects
 * through this proxy.
 */
import { WebSocket as WsWebSocket } from 'ws';

import { getWorkflowHandle } from '../temporal-client';
import type { AgentSessionInfo } from '../types';
import { jsonResponse } from '../utils';

export interface ProxyWSData {
  workflowId: string;
  targetWs?: WsWebSocket;
}

export interface ProxyWebSocket {
  send: (data: string) => void;
  close: () => void;
  data: ProxyWSData;
}

/**
 * Check if a workflow has an active agent session that can be proxied.
 * Returns the agent session info or an error response.
 */
export async function getAgentSessionForProxy(
  workflowId: string
): Promise<{ session: AgentSessionInfo } | { error: Response }> {
  try {
    const handle = await getWorkflowHandle(workflowId);
    const agentSession = await handle.query<AgentSessionInfo | null>('getAgentSession');

    if (!agentSession) {
      return { error: jsonResponse({ error: 'Agent session not found' }, 404) };
    }

    if (agentSession.status !== 'running') {
      return {
        error: jsonResponse(
          { error: 'Agent session not running', status: agentSession.status },
          400
        ),
      };
    }

    return { session: agentSession };
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    return { error: jsonResponse({ error: 'Failed to lookup session', message }, 500) };
  }
}

/**
 * Handle WebSocket open - establish connection to agent runtime.
 */
export async function handleAgentProxyOpen(ws: ProxyWebSocket): Promise<void> {
  const { workflowId } = ws.data;

  try {
    // Get fresh session info
    const handle = await getWorkflowHandle(workflowId);
    const agentSession = await handle.query<AgentSessionInfo | null>('getAgentSession');

    if (!agentSession) {
      ws.send(JSON.stringify({ type: 'error', error: 'Session not found' }));
      ws.close();
      return;
    }

    // Convert HTTP URL to WebSocket URL
    const wsUrl = agentSession.runtimeUrl.replace(/^http/, 'ws') + '/ws';
    const sessionParam = `?session=${agentSession.sessionId}`;

    // Connect to the agent runtime
    const targetWs = new WsWebSocket(wsUrl + sessionParam);

    targetWs.on('open', () => {
      ws.send(JSON.stringify({ type: 'connected', sessionId: agentSession.sessionId }));
    });

    targetWs.on('message', (data: Buffer | string) => {
      // Forward messages from agent runtime to UI
      if (typeof data === 'string') {
        ws.send(data);
      } else {
        ws.send(data.toString());
      }
    });

    targetWs.on('error', () => {
      ws.send(JSON.stringify({ type: 'error', error: 'Agent connection error' }));
    });

    targetWs.on('close', () => {
      ws.send(JSON.stringify({ type: 'disconnected' }));
      ws.close();
    });

    ws.data.targetWs = targetWs;
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    ws.send(JSON.stringify({ type: 'error', error: message }));
    ws.close();
  }
}

/**
 * Handle WebSocket message - forward to agent runtime.
 */
export function handleAgentProxyMessage(ws: ProxyWebSocket, message: string | Buffer): void {
  const { targetWs } = ws.data;

  if (!targetWs || targetWs.readyState !== WsWebSocket.OPEN) {
    ws.send(JSON.stringify({ type: 'error', error: 'Not connected to agent' }));
    return;
  }

  // Forward message to agent runtime
  if (typeof message === 'string') {
    targetWs.send(message);
  } else {
    targetWs.send(new Uint8Array(message));
  }
}

/**
 * Handle WebSocket close - cleanup connection.
 */
export function handleAgentProxyClose(ws: ProxyWebSocket): void {
  const { targetWs } = ws.data;

  if (targetWs && targetWs.readyState === WsWebSocket.OPEN) {
    targetWs.close();
  }
}
