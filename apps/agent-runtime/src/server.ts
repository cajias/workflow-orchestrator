/**
 * Agent Runtime WebSocket Server
 *
 * Provides a WebSocket interface for running Claude Code agents in containers.
 * Based on claude-agent-server by dzhng (https://github.com/dzhng/claude-agent-server)
 *
 * Endpoints:
 *   POST /config - Set agent configuration
 *   GET  /config - Get current configuration
 *   GET  /health - Health check
 *   WS   /ws     - WebSocket connection for agent communication
 */
import { homedir } from 'os';
import { join } from 'path';

import { query, type Options, type SDKUserMessage } from '@anthropic-ai/claude-agent-sdk';
import type { ServerWebSocket } from 'bun';

import { SERVER_PORT, WORKSPACE_DIR_NAME } from './const';
import { handleMessage } from './message-handler';
import type { QueryConfig, WSOutputMessage } from './message-types';

const workspaceDirectory = join(homedir(), WORKSPACE_DIR_NAME);

// Single WebSocket connection (only one allowed per container)
let activeConnection: ServerWebSocket | null = null;

// Message queue for user inputs
const messageQueue: SDKUserMessage[] = [];

// Active stream reference for interrupts
// eslint-disable-next-line @typescript-eslint/no-redundant-type-constituents
let activeStream: ReturnType<typeof query> | null = null;

// Stored query configuration
let queryConfig: QueryConfig = {};

/**
 * Async generator that yields messages from the queue
 */
async function* generateMessages(): AsyncGenerator<SDKUserMessage> {
  while (true) {
    while (messageQueue.length > 0) {
      const message = messageQueue.shift();
      if (message) yield message;
    }
    // Small delay to prevent tight loop
    await new Promise((resolve) => setTimeout(resolve, 10));
  }
}

/**
 * Process messages from the SDK and send to WebSocket client
 */
async function processMessages(): Promise<void> {
  try {
    const options: Options = {
      permissionMode: 'bypassPermissions',
      allowDangerouslySkipPermissions: true,
      settingSources: ['local'],
      cwd: workspaceDirectory,
      stderr: (data: string) => {
        if (activeConnection) {
          const output: WSOutputMessage = { type: 'info', data };
          activeConnection.send(JSON.stringify(output));
        }
      },
      ...queryConfig,
      // Use mounted ~/.claude credentials for OAuth authentication
      // No API key needed - credentials are mounted from host
    };

    // eslint-disable-next-line no-console
    console.info('Starting query with options:', JSON.stringify(options, null, 2));

    activeStream = query({
      prompt: generateMessages(),
      options,
    });

    for await (const message of activeStream) {
      if (activeConnection) {
        const output: WSOutputMessage = { type: 'sdk_message', data: message };
        activeConnection.send(JSON.stringify(output));
      }
    }
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error('Error processing messages:', error);
    if (activeConnection) {
      const output: WSOutputMessage = {
        type: 'error',
        error: error instanceof Error ? error.message : 'Unknown error',
      };
      activeConnection.send(JSON.stringify(output));
    }
  }
}

// Create WebSocket server using Bun
const server = Bun.serve({
  port: SERVER_PORT,

  fetch(req, server) {
    const url = new URL(req.url);

    // Health check endpoint
    if (url.pathname === '/health' && req.method === 'GET') {
      return Response.json({
        status: 'healthy',
        hasActiveConnection: activeConnection !== null,
        queueLength: messageQueue.length,
      });
    }

    // Set configuration endpoint
    if (url.pathname === '/config' && req.method === 'POST') {
      return req
        .json()
        .then((config) => {
          queryConfig = config as QueryConfig;
          return Response.json({ success: true, config: queryConfig });
        })
        .catch(() => {
          return Response.json({ error: 'Invalid JSON' }, { status: 400 });
        });
    }

    // Get current configuration
    if (url.pathname === '/config' && req.method === 'GET') {
      return Response.json({ config: queryConfig });
    }

    // WebSocket upgrade
    if (url.pathname === '/ws') {
      if (server.upgrade(req)) return;
      return new Response('WebSocket upgrade failed', { status: 500 });
    }

    return new Response('Not Found', { status: 404 });
  },

  websocket: {
    open(ws) {
      // Only allow one connection per container
      if (activeConnection) {
        const output: WSOutputMessage = {
          type: 'error',
          error: 'Server already has an active connection',
        };
        ws.send(JSON.stringify(output));
        ws.close();
        return;
      }

      activeConnection = ws;

      // Start processing messages when first connection is made
      if (!activeStream) {
        void processMessages();
      }

      const output: WSOutputMessage = { type: 'connected' };
      ws.send(JSON.stringify(output));
    },

    message(ws, message) {
      handleMessage(ws, message, {
        messageQueue,
        getActiveStream: () => activeStream,
      });
    },

    close(ws) {
      if (activeConnection === ws) {
        activeConnection = null;
      }
    },
  },
});

/* eslint-disable no-console */
console.log(`Agent Runtime Server started`);
console.log(`  Port: ${server.port}`);
console.log(`  Workspace: ${workspaceDirectory}`);
console.log(`  Health: http://localhost:${server.port}/health`);
console.log(`  Config: http://localhost:${server.port}/config`);
console.log(`  WebSocket: ws://localhost:${server.port}/ws`);
/* eslint-enable no-console */
