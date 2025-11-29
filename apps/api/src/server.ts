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
import type { ServerWebSocket } from 'bun';

import {
  handleAgentProxyClose,
  handleAgentProxyMessage,
  handleAgentProxyOpen,
  handleAgentProxyUpgrade,
  type ProxyWSData,
} from './routes/agent-proxy';
import { handleExecutionRoute } from './routes/executions';
import { handleWorkflowRoute } from './routes/workflows';

// Server configuration
const PORT = parseInt(process.env['PORT'] ?? '3002', 10);

function jsonResponse(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json',
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    },
  });
}

function corsHeaders(): Response {
  return new Response(null, {
    status: 204,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    },
  });
}

// Create Bun server with WebSocket support
const server = Bun.serve<ProxyWSData>({
  port: PORT,

  async fetch(req, server) {
    const url = new URL(req.url);
    const path = url.pathname;

    // Handle CORS preflight
    if (req.method === 'OPTIONS') {
      return corsHeaders();
    }

    // Health check
    if (path === '/health' && req.method === 'GET') {
      return jsonResponse({ status: 'ok', service: 'api' });
    }

    // WebSocket upgrade for agent proxy
    const agentMatch = /^\/agent\/([^/]+)\/ws$/.exec(path);
    if (agentMatch && req.headers.get('upgrade') === 'websocket') {
      const workflowId = agentMatch[1];
      return handleAgentProxyUpgrade(req, server, workflowId);
    }

    // Workflow routes
    if (path.startsWith('/workflows')) {
      const response = await handleWorkflowRoute(req, path);
      if (response) return response;
    }

    // Execution routes
    if (path.startsWith('/executions')) {
      const response = await handleExecutionRoute(req, path);
      if (response) return response;
    }

    // 404 for unmatched routes
    return jsonResponse({ error: 'not_found', message: 'Route not found' }, 404);
  },

  websocket: {
    open(ws: ServerWebSocket<ProxyWSData>) {
      void handleAgentProxyOpen(ws);
    },

    message(ws: ServerWebSocket<ProxyWSData>, message: string | Buffer) {
      handleAgentProxyMessage(ws, message);
    },

    close(ws: ServerWebSocket<ProxyWSData>) {
      handleAgentProxyClose(ws);
    },
  },
});

/* eslint-disable no-console */
console.log(`API Server started`);
console.log(`  Port: ${server.port}`);
console.log(`  Endpoints:`);
console.log(`    GET  /health              - Health check`);
console.log(`    GET  /workflows           - List workflows`);
console.log(`    POST /workflows           - Create workflow`);
console.log(`    GET  /executions          - List executions`);
console.log(`    POST /executions          - Start execution`);
console.log(`    WS   /agent/:id/ws        - Agent proxy`);
/* eslint-enable no-console */
