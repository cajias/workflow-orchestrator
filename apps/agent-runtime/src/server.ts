/**
 * Agent Runtime Server
 *
 * Provides HTTP and WebSocket interfaces for running agents.
 * Agent selection via AGENT_TYPE env var: claude (default), mock, echo
 *
 * Endpoints:
 *   POST /execute        - Execute agent synchronously (blocks until done)
 *   POST /config         - Set default agent configuration
 *   GET  /config         - Get current configuration
 *   GET  /health         - Health check (includes current agent)
 *   GET  /agents         - List available agents
 *   GET  /sessions       - List active sessions
 *   GET  /sessions/:id   - Get session details
 *   POST /mock/config    - Configure mock agent (when AGENT_TYPE=mock)
 *   POST /mock/reset     - Reset mock agent state
 *   WS   /ws?session=<id> - Connect to observe/interact with a session
 */
import { createServer, type IncomingMessage, type ServerResponse } from 'http';
import { parse as parseUrl } from 'url';

import { WebSocketServer, WebSocket } from 'ws';

import { SERVER_PORT, WORKSPACE_DIR_NAME } from './const';
import { handleMessage } from './message-handler';
import { sessionManager } from './session-manager';
import { routeRequest, handleWsOpen, handleWsClose, type WSData } from './routes';
import { getSelectedAgentName } from './agents';
import { logger } from './logger';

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

  const body = await webRes.text();
  res.end(body);
}

// Request handler
async function handleRequest(req: IncomingMessage, res: ServerResponse): Promise<void> {
  // Read body
  let body = '';
  for await (const chunk of req) {
    body += chunk;
  }

  // Convert to Web Request and route
  const webReq = toWebRequest(req, body);

  // Dummy server object (WebSocket upgrade handled separately)
  const dummyServer = {
    upgrade: () => false,
  };

  const webRes = await routeRequest(webReq, dummyServer);

  if (webRes) {
    await sendWebResponse(webRes, res);
  } else {
    res.statusCode = 404;
    res.end('Not Found');
  }
}

// Create HTTP server
const server = createServer((req, res) => {
  handleRequest(req, res).catch((err) => {
    logger.error({ err, url: req.url, method: req.method }, 'Request error');
    res.statusCode = 500;
    res.end('Internal Server Error');
  });
});

// Create WebSocket server
const wss = new WebSocketServer({ server, path: '/ws' });

// Extend WebSocket with data
interface ExtendedWebSocket extends WebSocket {
  data?: WSData;
}

wss.on('connection', (ws: ExtendedWebSocket, req: IncomingMessage) => {
  const url = parseUrl(req.url || '', true);
  const sessionId = url.query.session as string;

  if (!sessionId) {
    ws.send(JSON.stringify({ type: 'error', error: 'session parameter required' }));
    ws.close();
    return;
  }

  const session = sessionManager.get(sessionId);
  if (!session) {
    ws.send(JSON.stringify({ type: 'error', error: `Session ${sessionId} not found` }));
    ws.close();
    return;
  }

  // Attach session data
  ws.data = { sessionId };

  // Create adapter for handleWsOpen/Close
  const wsAdapter = {
    send: (data: string) => ws.send(data),
    close: () => ws.close(),
    data: ws.data,
  };

  handleWsOpen(wsAdapter);

  ws.on('message', (message: Buffer | string) => {
    const { sessionId: sid } = ws.data || {};
    const sess = sessionManager.get(sid || '');

    if (!sess) {
      ws.send(JSON.stringify({ type: 'error', error: `Session ${sid} not found` }));
      return;
    }

    handleMessage(wsAdapter as never, message, {
      messageQueue: sess.messageQueue,
      getActiveStream: () => sess.activeStream,
    });
  });

  ws.on('close', () => {
    handleWsClose(wsAdapter);
  });
});

// Cleanup old sessions periodically
setInterval(
  () => {
    const cleaned = sessionManager.cleanup();
    if (cleaned > 0) {
      logger.info({ cleaned }, 'Cleaned up old sessions');
    }
  },
  5 * 60 * 1000
);

// Start server
server.listen(SERVER_PORT, () => {
  logger.info(
    {
      port: SERVER_PORT,
      agent: getSelectedAgentName(),
      workspace: `~/${WORKSPACE_DIR_NAME}`,
    },
    'Agent Runtime Server started'
  );
  logger.info('  Endpoints:');
  logger.info('    POST /execute      - Execute agent (sync)');
  logger.info('    GET  /health       - Health check');
  logger.info('    GET  /agents       - List available agents');
  logger.info('    GET  /sessions     - List sessions');
  logger.info('    POST /mock/config  - Configure mock (if AGENT_TYPE=mock)');
  logger.info('    WS   /ws?session=  - Observe session');
});
