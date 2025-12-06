/**
 * HTTP Route Handlers
 *
 * Extracted handlers for each HTTP endpoint to reduce complexity.
 */
import type { QueryConfig, WSOutputMessage } from './message-types';
import { sessionManager } from './session-manager';
import { runAgentSession, getCurrentAgentName } from './agent-runner';
import { getAgentInfo, MockAgent } from './agents';

// Default query configuration
let defaultConfig: QueryConfig = {};

// WebSocket data attachment
export interface WSData {
  sessionId: string;
}

/**
 * Execute request body
 */
interface ExecuteRequest {
  prompt: string;
  sessionId?: string;
  workflowId?: string;
  config?: QueryConfig;
  timeoutMs?: number;
}

/**
 * Execute response
 */
interface ExecuteResponse {
  sessionId: string;
  status: 'completed' | 'failed' | 'interrupted';
  error?: string;
}

/**
 * GET /health
 */
export function handleHealth(): Response {
  const sessions = sessionManager.listAll();
  return Response.json({
    status: 'healthy',
    agent: getCurrentAgentName(),
    activeSessions: sessions.filter((s) => s.status === 'running').length,
    totalSessions: sessions.length,
  });
}

/**
 * GET /agents
 */
export function handleListAgents(): Response {
  return Response.json({ agents: getAgentInfo() });
}

/**
 * POST /mock/config - Configure mock agent behavior
 */
export async function handleMockConfig(req: Request): Promise<Response> {
  if (getCurrentAgentName() !== 'mock') {
    return Response.json(
      { error: 'Mock config only available when AGENT_TYPE=mock' },
      { status: 400 }
    );
  }

  try {
    const config = await req.json();
    MockAgent.configure(config);
    return Response.json({ success: true, config: MockAgent.getConfig() });
  } catch {
    return Response.json({ error: 'Invalid JSON' }, { status: 400 });
  }
}

/**
 * POST /mock/reset - Reset mock agent to defaults
 */
export function handleMockReset(): Response {
  if (getCurrentAgentName() !== 'mock') {
    return Response.json(
      { error: 'Mock reset only available when AGENT_TYPE=mock' },
      { status: 400 }
    );
  }

  MockAgent.reset();
  sessionManager.clear();
  return Response.json({ success: true, config: MockAgent.getConfig() });
}

/**
 * POST /config
 */
export async function handlePostConfig(req: Request): Promise<Response> {
  try {
    const config = (await req.json()) as QueryConfig;
    defaultConfig = config;
    return Response.json({ success: true, config: defaultConfig });
  } catch {
    return Response.json({ error: 'Invalid JSON' }, { status: 400 });
  }
}

/**
 * GET /config
 */
export function handleGetConfig(): Response {
  return Response.json({ config: defaultConfig });
}

/**
 * GET /sessions
 */
export function handleListSessions(): Response {
  const sessions = sessionManager.listAll().map((s) => ({
    sessionId: s.sessionId,
    workflowId: s.workflowId,
    status: s.status,
    startedAt: s.startedAt,
    completedAt: s.completedAt,
    observerCount: s.observers.size,
  }));
  return Response.json({ sessions });
}

/**
 * GET /sessions/:id
 */
export function handleGetSession(sessionId: string): Response {
  const session = sessionManager.get(sessionId);
  if (!session) {
    return Response.json({ error: 'Session not found' }, { status: 404 });
  }
  return Response.json({
    sessionId: session.sessionId,
    workflowId: session.workflowId,
    status: session.status,
    startedAt: session.startedAt,
    completedAt: session.completedAt,
    observerCount: session.observers.size,
    outputCount: session.output.length,
  });
}

/**
 * Parse and validate execute request body.
 */
async function parseExecuteRequest(
  req: Request
): Promise<{ body: ExecuteRequest } | { error: Response }> {
  let body: ExecuteRequest;
  try {
    body = (await req.json()) as ExecuteRequest;
  } catch {
    return { error: Response.json({ error: 'Invalid JSON body' }, { status: 400 }) };
  }

  if (!body.prompt) {
    return { error: Response.json({ error: 'prompt is required' }, { status: 400 }) };
  }

  return { body };
}

/**
 * Execute a session with timeout handling.
 */
async function executeWithTimeout(
  sessionId: string,
  body: ExecuteRequest
): Promise<ExecuteResponse> {
  const timeoutMs = body.timeoutMs ?? 300000;
  const controller = new AbortController();
  const timeoutId = setTimeout(() => {
    controller.abort();
    sessionManager.interrupt(sessionId);
  }, timeoutMs);

  try {
    const session = sessionManager.create(sessionId, body.workflowId);
    const config = { ...defaultConfig, ...body.config };
    const result = await runAgentSession(session, body.prompt, config, controller.signal);
    return { sessionId, status: result.status, error: result.error };
  } finally {
    clearTimeout(timeoutId);
  }
}

/**
 * POST /execute
 */
export async function handleExecute(req: Request): Promise<Response> {
  const parsed = await parseExecuteRequest(req);
  if ('error' in parsed) return parsed.error;

  const { body } = parsed;
  const sessionId = body.sessionId ?? globalThis.crypto.randomUUID();

  if (sessionManager.get(sessionId)) {
    return Response.json({ error: `Session ${sessionId} already exists` }, { status: 409 });
  }

  try {
    const response = await executeWithTimeout(sessionId, body);
    return Response.json(response);
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return Response.json(
      { sessionId, status: 'failed' as const, error: errorMessage },
      { status: 500 }
    );
  }
}

/**
 * WS /ws?session=<id>
 */
export function handleWebSocketUpgrade(
  req: Request,
  server: { upgrade: (req: Request, options?: { data?: WSData }) => boolean }
): Response | undefined {
  const url = new URL(req.url);
  const sessionId = url.searchParams.get('session');

  if (!sessionId) {
    return new Response('session parameter required', { status: 400 });
  }

  const session = sessionManager.get(sessionId);
  if (!session) {
    return new Response(`Session ${sessionId} not found`, { status: 404 });
  }

  // Upgrade with session data
  if (server.upgrade(req, { data: { sessionId } as WSData })) {
    return undefined;
  }

  return new Response('WebSocket upgrade failed', { status: 500 });
}

/**
 * WebSocket open handler
 */
export function handleWsOpen(ws: {
  send: (data: string) => void;
  close: () => void;
  data: WSData;
}): void {
  const { sessionId } = ws.data;

  if (!sessionManager.addObserver(sessionId, ws as never)) {
    const output: WSOutputMessage = {
      type: 'error',
      error: `Session ${sessionId} not found`,
    };
    ws.send(JSON.stringify(output));
    ws.close();
    return;
  }

  const output: WSOutputMessage = { type: 'connected' };
  ws.send(JSON.stringify(output));
}

/**
 * WebSocket close handler
 */
export function handleWsClose(ws: { data: WSData }): void {
  const { sessionId } = ws.data;
  sessionManager.removeObserver(sessionId, ws as never);
}

type RouteHandler = (
  req: Request,
  server: { upgrade: (req: Request, options?: { data?: WSData }) => boolean }
) => Response | Promise<Response> | undefined;

interface Route {
  method: string;
  path: string;
  handler: RouteHandler;
}

const routes: Route[] = [
  { method: 'GET', path: '/health', handler: () => handleHealth() },
  { method: 'GET', path: '/agents', handler: () => handleListAgents() },
  { method: 'POST', path: '/execute', handler: (req) => handleExecute(req) },
  { method: 'POST', path: '/config', handler: (req) => handlePostConfig(req) },
  { method: 'GET', path: '/config', handler: () => handleGetConfig() },
  { method: 'GET', path: '/sessions', handler: () => handleListSessions() },
  { method: 'GET', path: '/ws', handler: (req, server) => handleWebSocketUpgrade(req, server) },
  { method: 'POST', path: '/mock/config', handler: (req) => handleMockConfig(req) },
  { method: 'POST', path: '/mock/reset', handler: () => handleMockReset() },
];

/**
 * Main router - matches requests to handlers
 */
export function routeRequest(
  req: Request,
  server: { upgrade: (req: Request, options?: { data?: WSData }) => boolean }
): Response | Promise<Response> | undefined {
  const url = new URL(req.url);
  const { pathname } = url;
  const method = req.method;

  // Check static routes
  for (const route of routes) {
    if (route.method === method && route.path === pathname) {
      return route.handler(req, server);
    }
  }

  // Check dynamic routes
  if (method === 'GET' && pathname.startsWith('/sessions/')) {
    const sessionId = pathname.split('/')[2];
    if (sessionId) return handleGetSession(sessionId);
  }

  return new Response('Not Found', { status: 404 });
}
