/**
 * Agent Proxy Routes
 *
 * WebSocket proxy to connect UI clients to running agent sessions.
 * The UI queries Temporal to get the agent's runtimeUrl, then connects
 * through this proxy.
 */
import type { ServerWebSocket } from 'bun';

import { getWorkflowHandle } from '../temporal-client';
import type { AgentSessionInfo } from '../types';

export interface ProxyWSData {
  workflowId: string;
  targetWs?: WebSocket;
}

interface BunServer {
  upgrade: (req: Request, options: { data: ProxyWSData }) => boolean;
}

function jsonResponse(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

/**
 * Handle WebSocket upgrade for agent proxy.
 * URL: /agent/:workflowId/ws
 *
 * This proxy allows UI clients to connect to a running agent session
 * by providing the workflowId. We query Temporal to get the runtime URL.
 */
export async function handleAgentProxyUpgrade(
  req: Request,
  server: BunServer,
  workflowId: string
): Promise<Response | undefined> {
  // Query Temporal to get the agent session info
  try {
    const handle = await getWorkflowHandle(workflowId);
    const agentSession = await handle.query<AgentSessionInfo | null>('getAgentSession');

    if (!agentSession) {
      return jsonResponse({ error: 'Agent session not found' }, 404);
    }

    if (agentSession.status !== 'running') {
      return jsonResponse({ error: 'Agent session not running', status: agentSession.status }, 400);
    }

    // Upgrade the connection
    const success = server.upgrade(req, {
      data: { workflowId },
    });

    if (!success) {
      return new Response('WebSocket upgrade failed', { status: 500 });
    }

    return undefined;
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    return jsonResponse({ error: 'Failed to lookup session', message }, 500);
  }
}

/**
 * Handle WebSocket open - establish connection to agent runtime.
 */
export async function handleAgentProxyOpen(ws: ServerWebSocket<ProxyWSData>): Promise<void> {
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
    const targetWs = new WebSocket(wsUrl + sessionParam);

    targetWs.onopen = () => {
      ws.send(JSON.stringify({ type: 'connected', sessionId: agentSession.sessionId }));
    };

    targetWs.onmessage = (event) => {
      // Forward messages from agent runtime to UI
      if (typeof event.data === 'string') {
        ws.send(event.data);
      }
    };

    targetWs.onerror = () => {
      ws.send(JSON.stringify({ type: 'error', error: 'Agent connection error' }));
    };

    targetWs.onclose = () => {
      ws.send(JSON.stringify({ type: 'disconnected' }));
      ws.close();
    };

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
export function handleAgentProxyMessage(
  ws: ServerWebSocket<ProxyWSData>,
  message: string | Buffer
): void {
  const { targetWs } = ws.data;

  if (!targetWs || targetWs.readyState !== WebSocket.OPEN) {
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
export function handleAgentProxyClose(ws: ServerWebSocket<ProxyWSData>): void {
  const { targetWs } = ws.data;

  if (targetWs && targetWs.readyState === WebSocket.OPEN) {
    targetWs.close();
  }
}
