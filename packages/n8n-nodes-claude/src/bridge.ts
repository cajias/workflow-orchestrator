/**
 * Simple Claude Bridge Server
 *
 * Runs inside the n8n container to expose Claude CLI via HTTP.
 * This bypasses n8n's JS Task Runner isolation.
 */

import { spawn, type ChildProcess } from 'node:child_process';
import { createServer, type IncomingMessage, type ServerResponse } from 'node:http';

const PORT = Number(process.env.BRIDGE_PORT) || 3334;
const CLAUDE_PATH: string =
  process.env.CLAUDE_PATH !== undefined && process.env.CLAUDE_PATH !== ''
    ? process.env.CLAUDE_PATH
    : 'claude';
const CONTENT_TYPE_JSON = 'application/json';
const MAX_BODY_SIZE = 1024 * 1024; // 1MB max body size
const MIN_TIMEOUT_MS = 10_000; // 10 seconds minimum
const MAX_TIMEOUT_MS = 600_000; // 10 minutes maximum
const UNKNOWN_ERROR = 'Unknown error';

/**
 * Get clean environment for Claude CLI
 * Excludes ANTHROPIC_API_KEY to ensure OAuth token is used
 */
function getClaudeEnv(): NodeJS.ProcessEnv {
  const env = { ...process.env };
  // Remove API key to force OAuth token usage
  delete env.ANTHROPIC_API_KEY;
  return env;
}

/**
 * Simple logger using process.stdout/stderr
 */
const log = {
  info: (message: string): void => {
    process.stdout.write(`${message}\n`);
  },
  error: (message: string): void => {
    process.stderr.write(`${message}\n`);
  },
};

interface ClaudeOptions {
  systemMessage?: string;
  model?: string;
  outputFormat?: string;
  maxTurns?: number;
}

interface ClaudeResult {
  response: string;
  stderr?: string;
}

interface ChatRequest {
  prompt: string;
  systemMessage?: string;
  model?: string;
  outputFormat?: string;
  maxTurns?: number;
}

interface GrokRequest {
  prompt: string;
  sessionId?: string; // Continue existing conversation
  timeout?: number;
}

interface GrokSession {
  url: string;
  createdAt: Date;
  lastUsed: Date;
}

// In-memory session store for Grok conversations
const grokSessions = new Map<string, GrokSession>();

/**
 * Check if prompt is empty or invalid
 */
function isEmptyPrompt(prompt: unknown): boolean {
  return prompt === undefined || prompt === null || prompt === '';
}

/**
 * Validate and clamp timeout to allowed range
 */
function validateTimeout(timeout: number | undefined, defaultMs: number): number {
  if (timeout === undefined) return defaultMs;
  if (timeout < MIN_TIMEOUT_MS) {
    log.info(`[Bridge] Timeout ${timeout}ms below minimum, using ${MIN_TIMEOUT_MS}ms`);
    return MIN_TIMEOUT_MS;
  }
  if (timeout > MAX_TIMEOUT_MS) {
    log.info(`[Bridge] Timeout ${timeout}ms above maximum, using ${MAX_TIMEOUT_MS}ms`);
    return MAX_TIMEOUT_MS;
  }
  return timeout;
}

// Clean up old sessions (older than 1 hour)
setInterval(
  () => {
    try {
      const oneHourAgo = Date.now() - 60 * 60 * 1000;
      for (const [id, session] of grokSessions) {
        if (session.lastUsed.getTime() < oneHourAgo) {
          grokSessions.delete(id);
          log.info(`[Grok] Cleaned up expired session: ${id}`);
        }
      }
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : UNKNOWN_ERROR;
      log.error(`[Grok] Session cleanup error: ${message}`);
    }
  },
  5 * 60 * 1000
); // Check every 5 minutes

/**
 * Run claude CLI and return the response
 */
async function runClaude(prompt: string, options: ClaudeOptions = {}): Promise<ClaudeResult> {
  return new Promise((resolve, reject) => {
    const args: string[] = ['-p', '--no-session-persistence'];

    if (options.model !== undefined && options.model !== 'sonnet') {
      args.push('--model', options.model);
    }

    if (options.outputFormat === 'json') {
      args.push('--output-format', 'json');
    }

    if (options.maxTurns !== undefined && options.maxTurns > 1) {
      args.push('--max-turns', String(options.maxTurns));
    }

    // Build full prompt with system message
    let fullPrompt = prompt;
    if (options.systemMessage !== undefined) {
      fullPrompt = `[System: ${options.systemMessage}]\n\n${prompt}`;
    }

    args.push(fullPrompt);

    log.info(`[Bridge] Running: ${CLAUDE_PATH} ${args.slice(0, 3).join(' ')} ...`);

    const child: ChildProcess = spawn(CLAUDE_PATH, args, {
      cwd: '/tmp',
      env: getClaudeEnv(),
      stdio: ['ignore', 'pipe', 'pipe'],
    });

    let stdout = '';
    let stderr = '';

    child.stdout?.on('data', (data: Buffer) => {
      stdout += data.toString();
    });

    child.stderr?.on('data', (data: Buffer) => {
      stderr += data.toString();
    });

    child.on('error', (err: Error) => {
      reject(new Error(`Failed to spawn claude: ${err.message}`));
    });

    child.on('close', (code: number | null) => {
      if (code === 0) {
        resolve({ response: stdout.trim(), stderr: stderr.length > 0 ? stderr : undefined });
      } else {
        const errorOutput = stderr.length > 0 ? stderr : stdout;
        reject(new Error(`Claude exited with code ${String(code)}: ${errorOutput}`));
      }
    });

    // Timeout after 120 seconds
    setTimeout(() => {
      child.kill('SIGTERM');
      reject(new Error('Claude CLI timeout'));
    }, 120_000);
  });
}

/**
 * Build args for claude --chrome command
 */
function buildChromeArgs(prompt: string): string[] {
  return [
    '-p',
    '--chrome',
    '--no-session-persistence',
    '--allow-dangerously-skip-permissions', // Skip domain approval for automation
    '--max-turns',
    '30', // More turns for complex browser interactions
    prompt,
  ];
}

/**
 * Setup process timeout with graceful SIGTERM then SIGKILL
 */
function setupProcessTimeout(
  child: ChildProcess,
  timeout: number,
  onTimeout: () => void
): NodeJS.Timeout {
  return setTimeout(() => {
    onTimeout();
    child.kill('SIGTERM');
    // Give process time to terminate gracefully, then force kill
    setTimeout(() => {
      if (!child.killed) child.kill('SIGKILL');
    }, 5000);
  }, timeout);
}

/**
 * Run claude CLI with --chrome flag for browser automation
 */
async function runClaudeWithChrome(prompt: string, timeout = 180_000): Promise<ClaudeResult> {
  return new Promise((resolve, reject) => {
    const args = buildChromeArgs(prompt);
    log.info(`[Grok] Running ${CLAUDE_PATH} --chrome ...`);

    const child: ChildProcess = spawn(CLAUDE_PATH, args, {
      cwd: '/tmp',
      env: getClaudeEnv(),
      stdio: ['ignore', 'pipe', 'pipe'],
    });

    let stdout = '';
    let stderr = '';
    let settled = false;
    const settle = (): boolean => {
      if (settled) return false;
      settled = true;
      return true;
    };

    child.stdout?.on('data', (data: Buffer) => {
      stdout += data.toString();
    });
    child.stderr?.on('data', (data: Buffer) => {
      stderr += data.toString();
    });

    child.on('error', (err: Error) => {
      if (settle()) reject(new Error(`Failed to spawn claude: ${err.message}`));
    });

    child.on('close', (code: number | null) => {
      if (!settle()) return;
      if (code === 0) {
        resolve({ response: stdout.trim(), stderr: stderr.length > 0 ? stderr : undefined });
      } else {
        const errorOutput = stderr.length > 0 ? stderr : stdout;
        reject(new Error(`Claude exited with code ${String(code)}: ${errorOutput}`));
      }
    });

    const timeoutId = setupProcessTimeout(child, timeout, () => {
      if (settle()) reject(new Error('Claude --chrome timeout'));
    });
    child.on('close', () => clearTimeout(timeoutId));
  });
}

/**
 * Generate a simple session ID
 */
function generateSessionId(): string {
  return `grok_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

/**
 * Send JSON response
 */
function sendJson(res: ServerResponse, status: number, data: object): void {
  res.setHeader('Content-Type', CONTENT_TYPE_JSON);
  res.writeHead(status);
  res.end(JSON.stringify(data));
}

interface BodyReaderResult {
  body: string;
  error?: string;
  statusCode?: number;
}

/**
 * Read and validate request body with size limit
 */
async function readRequestBody(req: IncomingMessage, logPrefix: string): Promise<BodyReaderResult> {
  return new Promise((resolve) => {
    let body = '';
    let bodySize = 0;
    let resolved = false;

    req.on('error', (err: Error) => {
      if (!resolved) {
        resolved = true;
        log.error(`[${logPrefix}] Request stream error: ${err.message}`);
        resolve({ body: '', error: 'Request stream error', statusCode: 500 });
      }
    });

    req.on('data', (chunk: Buffer) => {
      if (resolved) return;
      bodySize += chunk.length;
      if (bodySize > MAX_BODY_SIZE) {
        resolved = true;
        req.destroy();
        resolve({ body: '', error: 'Request body too large (max 1MB)', statusCode: 413 });
        return;
      }
      body += chunk.toString();
    });

    req.on('end', () => {
      if (!resolved) resolve({ body });
    });
  });
}

/**
 * Process the chat request after body is read
 */
async function processChatRequest(data: ChatRequest): Promise<object> {
  log.info(`[Bridge] Request: "${data.prompt.slice(0, 50)}..."`);
  const result = await runClaude(data.prompt, {
    systemMessage: data.systemMessage,
    model: data.model,
    outputFormat: data.outputFormat,
    maxTurns: data.maxTurns,
  });
  log.info(`[Bridge] Success: ${String(result.response.length)} chars`);
  return { response: result.response, model: data.model ?? 'sonnet', stderr: result.stderr };
}

/**
 * Handle POST /chat request
 */
function handleChat(req: IncomingMessage, res: ServerResponse): void {
  void (async (): Promise<void> => {
    const { body, error, statusCode } = await readRequestBody(req, 'Bridge');
    if (error !== undefined) {
      sendJson(res, statusCode ?? 500, { error });
      return;
    }

    let data: ChatRequest;
    try {
      data = JSON.parse(body) as ChatRequest;
    } catch {
      sendJson(res, 400, { error: 'Invalid JSON in request body' });
      return;
    }

    if (isEmptyPrompt(data.prompt)) {
      sendJson(res, 400, { error: 'prompt is required' });
      return;
    }

    try {
      const result = await processChatRequest(data);
      sendJson(res, 200, result);
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : UNKNOWN_ERROR;
      log.error(`[Bridge] Error: ${message}`);
      sendJson(res, 500, { error: message });
    }
  })();
}

interface GrokProcessResult {
  response: string;
  sessionId: string;
  url: string;
  isNewSession: boolean;
}

/**
 * Process a Grok request - extracted for reduced complexity
 */
async function processGrokRequest(data: GrokRequest): Promise<GrokProcessResult> {
  const sessionIdProvided = data.sessionId !== undefined && data.sessionId !== '';
  const sessionExists = sessionIdProvided && grokSessions.has(data.sessionId!);

  // Warn if sessionId was provided but not found
  if (sessionIdProvided && !sessionExists) {
    log.info(`[Grok] Warning: sessionId '${data.sessionId}' not found, creating new session`);
  }

  const session = sessionExists ? grokSessions.get(data.sessionId!) : undefined;
  const sessionId = sessionExists ? data.sessionId! : generateSessionId();
  const isNewSession = !sessionExists;

  log.info(`[Grok] ${isNewSession ? 'Creating new' : 'Continuing'} session: ${sessionId}`);

  const targetUrl = session?.url ?? 'https://grok.com';
  // Note: using replace with /g instead of replaceAll to avoid ESLint type inference issue
  // eslint-disable-next-line unicorn/prefer-string-replace-all
  const escapedPrompt = data.prompt.replace(/"/g, '\\"');
  const chromePrompt = `Go to ${targetUrl}, send this message to Grok: "${escapedPrompt}", wait for the response to finish streaming, then tell me what Grok replied. Just give me Grok's response, nothing else.`;

  const timeoutMs = data.timeout;
  const validatedTimeout = validateTimeout(timeoutMs, 180_000);
  const result = await runClaudeWithChrome(chromePrompt, validatedTimeout);
  const grokResponse = result.response.trim();

  // Update session store
  const now = new Date();
  grokSessions.set(sessionId, {
    url: targetUrl,
    createdAt: session?.createdAt ?? now,
    lastUsed: now,
  });

  return { response: grokResponse, sessionId, url: targetUrl, isNewSession };
}

/**
 * Handle POST /grok request - interact with Grok via Chrome browser
 */
function handleGrok(req: IncomingMessage, res: ServerResponse): void {
  void (async (): Promise<void> => {
    const { body, error, statusCode } = await readRequestBody(req, 'Grok');
    if (error !== undefined) {
      sendJson(res, statusCode ?? 500, { error });
      return;
    }

    let data: GrokRequest;
    try {
      data = JSON.parse(body) as GrokRequest;
    } catch {
      sendJson(res, 400, { error: 'Invalid JSON in request body' });
      return;
    }

    if (isEmptyPrompt(data.prompt)) {
      sendJson(res, 400, { error: 'prompt is required' });
      return;
    }

    try {
      log.info(`[Grok] Request: "${data.prompt.slice(0, 50)}..."`);
      const result = await processGrokRequest(data);
      sendJson(res, 200, result);
      log.info(`[Grok] Success: ${result.response.length} chars, session: ${result.sessionId}`);
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : UNKNOWN_ERROR;
      log.error(`[Grok] Error: ${message}`);
      sendJson(res, 500, { error: message });
    }
  })();
}

/**
 * GET /grok/sessions - List active sessions
 */
function handleGrokSessions(res: ServerResponse): void {
  const sessions = [...grokSessions.entries()].map(([id, session]) => ({
    sessionId: id,
    url: session.url,
    createdAt: session.createdAt.toISOString(),
    lastUsed: session.lastUsed.toISOString(),
  }));
  sendJson(res, 200, { sessions, count: sessions.length });
}

/**
 * HTTP request handler
 */
function handleRequest(req: IncomingMessage, res: ServerResponse): void {
  // CORS headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }

  if (req.method === 'GET' && req.url === '/health') {
    sendJson(res, 200, { status: 'healthy', service: 'claude-bridge' });
    return;
  }

  if (req.method === 'POST' && req.url === '/chat') {
    handleChat(req, res);
    return;
  }

  if (req.method === 'POST' && req.url === '/grok') {
    handleGrok(req, res);
    return;
  }

  if (req.method === 'GET' && req.url === '/grok/sessions') {
    handleGrokSessions(res);
    return;
  }

  sendJson(res, 404, { error: 'Not found' });
}

// Start server
const server = createServer(handleRequest);

server.listen(PORT, '0.0.0.0', () => {
  log.info(`[Bridge] Claude bridge running on port ${String(PORT)}`);
  log.info(`[Bridge] Endpoints:`);
  log.info(`[Bridge]   POST /chat          - Send message to Claude CLI`);
  log.info(`[Bridge]   POST /grok          - Send message to Grok via Chrome`);
  log.info(`[Bridge]   GET  /grok/sessions - List active Grok sessions`);
  log.info(`[Bridge]   GET  /health        - Health check`);
});
