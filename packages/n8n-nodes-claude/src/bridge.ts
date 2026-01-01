/**
 * Simple Claude Bridge Server
 *
 * Runs inside the n8n container to expose Claude CLI via HTTP.
 * This bypasses n8n's JS Task Runner isolation.
 */

import { spawn, type ChildProcess } from 'node:child_process';
import { createServer, type IncomingMessage, type ServerResponse } from 'node:http';

const PORT = Number(process.env.BRIDGE_PORT) || 3334;
const CONTENT_TYPE_JSON = 'application/json';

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

    log.info(`[Bridge] Running: /usr/local/bin/claude ${args.slice(0, 3).join(' ')} ...`);

    const child: ChildProcess = spawn('/usr/local/bin/claude', args, {
      cwd: '/tmp',
      env: process.env,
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
 * Send JSON response
 */
function sendJson(res: ServerResponse, status: number, data: object): void {
  res.setHeader('Content-Type', CONTENT_TYPE_JSON);
  res.writeHead(status);
  res.end(JSON.stringify(data));
}

/**
 * Handle POST /chat request
 */
function handleChat(req: IncomingMessage, res: ServerResponse): void {
  let body = '';

  req.on('data', (chunk: Buffer) => {
    body += chunk.toString();
  });

  req.on('end', () => {
    void (async (): Promise<void> => {
      try {
        const data = JSON.parse(body) as ChatRequest;

        if (data.prompt === undefined || data.prompt === null || data.prompt.length === 0) {
          sendJson(res, 400, { error: 'prompt is required' });
          return;
        }

        log.info(`[Bridge] Request: "${data.prompt.slice(0, 50)}..."`);

        const result = await runClaude(data.prompt, {
          systemMessage: data.systemMessage,
          model: data.model,
          outputFormat: data.outputFormat,
          maxTurns: data.maxTurns,
        });

        sendJson(res, 200, {
          response: result.response,
          model: data.model ?? 'sonnet',
          stderr: result.stderr,
        });

        log.info(`[Bridge] Success: ${String(result.response.length)} chars`);
      } catch (error) {
        const message = error instanceof Error ? error.message : 'Unknown error';
        log.error(`[Bridge] Error: ${message}`);
        sendJson(res, 500, { error: message });
      }
    })();
  });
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

  sendJson(res, 404, { error: 'Not found' });
}

// Start server
const server = createServer(handleRequest);

server.listen(PORT, '0.0.0.0', () => {
  log.info(`[Bridge] Claude bridge running on port ${String(PORT)}`);
  log.info(`[Bridge] POST /chat - Send message to Claude`);
  log.info(`[Bridge] GET /health - Health check`);
});
