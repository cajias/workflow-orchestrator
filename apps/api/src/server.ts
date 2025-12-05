/**
 * API Server
 *
 * Main entry point for the workflow orchestrator API.
 * Provides REST endpoints for workflow management and
 * WebSocket proxy for agent interaction.
 *
 * Endpoints:
 *   GET  /health                   - Health check
 *   GET  /workflows                - List workflow definitions
 *   POST /workflows                - Create workflow definition
 *   GET  /workflows/:id            - Get workflow definition
 *   PUT  /workflows/:id            - Update workflow definition
 *   DELETE /workflows/:id          - Delete workflow definition
 *   GET  /executions               - List workflow executions
 *   POST /executions               - Start new execution
 *   GET  /executions/:id           - Get execution details
 *   POST /executions/:id/cancel    - Cancel execution
 *   POST /executions/:id/input     - Send input to agent
 *   WS   /agent/:workflowId/ws     - Proxy to agent runtime
 */
import { createServer, type IncomingMessage, type ServerResponse } from 'http';
import type { Duplex } from 'stream';
import { parse as parseUrl } from 'url';

import { WebSocketServer, WebSocket } from 'ws';

import {
  handleAgentProxyClose,
  handleAgentProxyMessage,
  handleAgentProxyOpen,
  getAgentSessionForProxy,
  type ProxyWSData,
  type ProxyWebSocket,
} from './routes/agent-proxy';
import { handleExecutionRoute } from './routes/executions';
import { handleWebhookRoute } from './routes/webhooks';
import { handleWorkflowRoute } from './routes/workflows';
import { CORS_HEADERS, jsonResponse } from './utils';

// Server configuration
const PORT = parseInt(process.env['PORT'] ?? '3002', 10);

/**
 * Convert Node.js IncomingMessage to Web Request
 */
function toWebRequest(req: IncomingMessage, body: string): Request {
  const protocol = 'http';
  const host = req.headers.host || 'localhost';
  const url = `${protocol}://${host}${req.url}`;

  return new Request(url, {
    method: req.method,
    headers: Object.entries(req.headers).reduce(
      (acc, [key, value]) => {
        if (value) acc[key] = Array.isArray(value) ? value.join(', ') : value;
        return acc;
      },
      {} as Record<string, string>
    ),
    body: ['GET', 'HEAD'].includes(req.method || '') ? undefined : body,
  });
}

/**
 * Send Web Response to Node.js ServerResponse
 */
async function sendWebResponse(webRes: Response, res: ServerResponse): Promise<void> {
  res.statusCode = webRes.status;

  webRes.headers.forEach((value, key) => {
    res.setHeader(key, value);
  });

  // Add CORS headers
  Object.entries(CORS_HEADERS).forEach(([key, value]) => {
    res.setHeader(key, value);
  });

  const body = await webRes.text();
  res.end(body);
}

async function handleApiRoutes(req: Request, path: string): Promise<Response | null> {
  if (path.startsWith('/workflows')) {
    return handleWorkflowRoute(req, path);
  }
  if (path.startsWith('/executions')) {
    return handleExecutionRoute(req, path);
  }
  if (path.startsWith('/webhooks')) {
    return handleWebhookRoute(req, path);
  }
  return null;
}

/**
 * Handle incoming HTTP request
 */
async function handleRequest(req: IncomingMessage, res: ServerResponse): Promise<void> {
  const url = parseUrl(req.url || '', true);
  const path = url.pathname || '';

  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    res.writeHead(204, CORS_HEADERS);
    res.end();
    return;
  }

  // Health check
  if (path === '/health' && req.method === 'GET') {
    const webRes = jsonResponse({ status: 'ok', service: 'api' });
    await sendWebResponse(webRes, res);
    return;
  }

  // Read body for non-GET requests
  let body = '';
  for await (const chunk of req) {
    body += chunk;
  }

  // Convert to Web Request and route
  const webReq = toWebRequest(req, body);

  const response = await handleApiRoutes(webReq, path);
  if (response) {
    await sendWebResponse(response, res);
    return;
  }

  // Not found
  const notFound = jsonResponse({ error: 'not_found', message: 'Route not found' }, 404);
  await sendWebResponse(notFound, res);
}

// Create HTTP server
const server = createServer((req, res) => {
  handleRequest(req, res).catch((err) => {
    // eslint-disable-next-line no-console
    console.error('Request error:', err);
    res.statusCode = 500;
    res.end('Internal Server Error');
  });
});

// Create WebSocket server for agent proxy
const wss = new WebSocketServer({ noServer: true });

// Extend WebSocket with data
interface ExtendedWebSocket extends WebSocket {
  data?: ProxyWSData;
}

/**
 * Handle WebSocket upgrade request
 */
async function handleUpgrade(req: IncomingMessage, socket: Duplex, head: Buffer): Promise<void> {
  const url = parseUrl(req.url || '', true);
  const path = url.pathname || '';

  // Match /agent/:workflowId/ws pattern
  const agentMatch = /^\/agent\/([^/]+)\/ws$/.exec(path);
  if (!agentMatch) {
    socket.destroy();
    return;
  }

  const workflowId = agentMatch[1];

  // Check if session exists and is running
  const result = await getAgentSessionForProxy(workflowId);
  if ('error' in result) {
    socket.write('HTTP/1.1 400 Bad Request\r\n\r\n');
    socket.destroy();
    return;
  }

  // Upgrade to WebSocket
  wss.handleUpgrade(req, socket, head, (ws: ExtendedWebSocket) => {
    ws.data = { workflowId };
    wss.emit('connection', ws, req);
  });
}

// Handle HTTP upgrade for WebSocket
server.on('upgrade', (req, socket, head) => {
  handleUpgrade(req, socket, head).catch((err) => {
    // eslint-disable-next-line no-console
    console.error('Upgrade error:', err);
    socket.destroy();
  });
});

wss.on('connection', (ws: ExtendedWebSocket) => {
  if (!ws.data) {
    ws.close();
    return;
  }

  // Create adapter for proxy handlers
  const wsAdapter: ProxyWebSocket = {
    send: (data: string) => ws.send(data),
    close: () => ws.close(),
    data: ws.data,
  };

  void handleAgentProxyOpen(wsAdapter);

  ws.on('message', (message: Buffer | string) => {
    handleAgentProxyMessage(wsAdapter, message);
  });

  ws.on('close', () => {
    handleAgentProxyClose(wsAdapter);
  });
});

// Start server
server.listen(PORT, () => {
  /* eslint-disable no-console */
  console.log(`API Server started`);
  console.log(`  Port: ${PORT}`);
  console.log(`  Endpoints:`);
  console.log(`    GET  /health              - Health check`);
  console.log(`    GET  /workflows           - List workflows`);
  console.log(`    POST /workflows           - Create workflow`);
  console.log(`    GET  /executions          - List executions`);
  console.log(`    POST /executions          - Start execution`);
  console.log(`    GET  /webhooks            - List webhooks`);
  console.log(`    POST /webhooks            - Register webhook`);
  console.log(`    WS   /agent/:id/ws        - Agent proxy`);
  /* eslint-enable no-console */
});
