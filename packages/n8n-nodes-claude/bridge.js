/**
 * Simple Claude Bridge Server
 *
 * Runs inside the n8n container to expose Claude CLI via HTTP.
 * This bypasses n8n's JS Task Runner isolation.
 */

const http = require('http');
const { spawn } = require('child_process');

const PORT = process.env.BRIDGE_PORT || 3334;

/**
 * Run claude CLI and return the response
 */
function runClaude(prompt, options = {}) {
  return new Promise((resolve, reject) => {
    const args = ['-p', '--no-session-persistence'];

    if (options.model && options.model !== 'sonnet') {
      args.push('--model', options.model);
    }

    if (options.outputFormat === 'json') {
      args.push('--output-format', 'json');
    }

    if (options.maxTurns && options.maxTurns > 1) {
      args.push('--max-turns', String(options.maxTurns));
    }

    // Build full prompt with system message
    let fullPrompt = prompt;
    if (options.systemMessage) {
      fullPrompt = `[System: ${options.systemMessage}]\n\n${prompt}`;
    }

    args.push(fullPrompt);

    console.log(`[Bridge] Running: /usr/local/bin/claude ${args.slice(0, 3).join(' ')} ...`);

    const child = spawn('/usr/local/bin/claude', args, {
      cwd: '/tmp',
      env: process.env,
      stdio: ['ignore', 'pipe', 'pipe'], // Don't use stdin
    });

    let stdout = '';
    let stderr = '';

    child.stdout.on('data', (data) => {
      stdout += data.toString();
    });

    child.stderr.on('data', (data) => {
      stderr += data.toString();
    });

    child.on('error', (err) => {
      reject(new Error(`Failed to spawn claude: ${err.message}`));
    });

    child.on('close', (code) => {
      if (code === 0) {
        resolve({ response: stdout.trim(), stderr: stderr || undefined });
      } else {
        reject(new Error(`Claude exited with code ${code}: ${stderr || stdout}`));
      }
    });

    // Timeout after 120 seconds
    setTimeout(() => {
      child.kill('SIGTERM');
      reject(new Error('Claude CLI timeout'));
    }, 120000);
  });
}

/**
 * HTTP request handler
 */
async function handleRequest(req, res) {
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
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ status: 'healthy', service: 'claude-bridge' }));
    return;
  }

  if (req.method === 'POST' && req.url === '/chat') {
    let body = '';

    req.on('data', (chunk) => {
      body += chunk.toString();
    });

    req.on('end', async () => {
      try {
        const data = JSON.parse(body);

        if (!data.prompt) {
          res.writeHead(400, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ error: 'prompt is required' }));
          return;
        }

        console.log(`[Bridge] Request: "${data.prompt.substring(0, 50)}..."`);

        const result = await runClaude(data.prompt, {
          systemMessage: data.systemMessage,
          model: data.model,
          outputFormat: data.outputFormat,
          maxTurns: data.maxTurns,
        });

        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({
          response: result.response,
          model: data.model || 'sonnet',
          stderr: result.stderr,
        }));

        console.log(`[Bridge] Success: ${result.response.length} chars`);

      } catch (err) {
        console.error(`[Bridge] Error: ${err.message}`);
        res.writeHead(500, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: err.message }));
      }
    });

    return;
  }

  res.writeHead(404, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({ error: 'Not found' }));
}

// Start server
const server = http.createServer(handleRequest);

server.listen(PORT, '0.0.0.0', () => {
  console.log(`[Bridge] Claude bridge running on port ${PORT}`);
  console.log(`[Bridge] POST /chat - Send message to Claude`);
  console.log(`[Bridge] GET /health - Health check`);
});
