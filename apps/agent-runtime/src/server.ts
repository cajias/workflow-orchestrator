/**
 * Agent Runtime Server
 *
 * Provides HTTP and WebSocket interfaces for running Claude Code agents.
 *
 * Endpoints:
 *   POST /execute        - Execute agent synchronously (blocks until done)
 *   POST /config         - Set default agent configuration
 *   GET  /config         - Get current configuration
 *   GET  /health         - Health check
 *   GET  /sessions       - List active sessions
 *   GET  /sessions/:id   - Get session details
 *   WS   /ws?session=<id> - Connect to observe/interact with a session
 */
import { SERVER_PORT, WORKSPACE_DIR_NAME } from './const';
import { handleMessage } from './message-handler';
import { sessionManager } from './session-manager';
import { routeRequest, handleWsOpen, handleWsClose, type WSData } from './routes';

// Create server
const server = Bun.serve<WSData>({
  port: SERVER_PORT,

  fetch(req, server) {
    return routeRequest(req, server);
  },

  websocket: {
    open(ws) {
      handleWsOpen(ws);
    },

    message(ws, message) {
      const { sessionId } = ws.data;
      const session = sessionManager.get(sessionId);

      if (!session) {
        ws.send(JSON.stringify({ type: 'error', error: `Session ${sessionId} not found` }));
        return;
      }

      handleMessage(ws, message, {
        messageQueue: session.messageQueue,
        getActiveStream: () => session.activeStream,
      });
    },

    close(ws) {
      handleWsClose(ws);
    },
  },
});

// Cleanup old sessions periodically
setInterval(
  () => {
    const cleaned = sessionManager.cleanup();
    if (cleaned > 0) {
      // eslint-disable-next-line no-console
      console.log(`Cleaned up ${cleaned} old sessions`);
    }
  },
  5 * 60 * 1000
);

/* eslint-disable no-console */
console.log(`Agent Runtime Server started`);
console.log(`  Port: ${server.port}`);
console.log(`  Workspace: ~/${WORKSPACE_DIR_NAME}`);
console.log(`  Endpoints:`);
console.log(`    POST /execute     - Execute agent (sync)`);
console.log(`    GET  /health      - Health check`);
console.log(`    GET  /sessions    - List sessions`);
console.log(`    WS   /ws?session= - Observe session`);
/* eslint-enable no-console */
