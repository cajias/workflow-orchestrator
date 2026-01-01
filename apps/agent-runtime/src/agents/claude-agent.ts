/**
 * Claude Agent
 *
 * Real Claude Code agent implementation using the Claude Code CLI.
 * Spawns `claude` process and communicates via stdin/stdout streaming.
 *
 * Authentication is handled via:
 * 1. CLAUDE_CODE_OAUTH_TOKEN environment variable (subscription, remote containers)
 * 2. ~/.claude credentials directory (subscription, local development)
 * 3. ANTHROPIC_API_KEY environment variable (pay-per-token fallback)
 */
import { spawn, type ChildProcess } from 'child_process';
import { homedir } from 'os';
import { join } from 'path';
import { createInterface } from 'readline';

import { WORKSPACE_DIR_NAME } from '../const';
import type { QueryConfig } from '../message-types';
import { sessionManager, type AgentSession, type ExecuteResult } from '../session-manager';
import { sendAgentOutput, sendAgentComplete } from '../temporal-client';

import type { Agent } from './types';

// Use absolute path if WORKSPACE_DIR starts with /, otherwise join with homedir
const workspaceDirectory = WORKSPACE_DIR_NAME.startsWith('/')
  ? WORKSPACE_DIR_NAME
  : join(homedir(), WORKSPACE_DIR_NAME);

/**
 * Message types from Claude Code CLI stream-json output
 */
interface CLIMessage {
  type: string;
  [key: string]: unknown;
}

/**
 * Build CLI arguments for the `claude` command
 */
function buildClaudeArgs(config: QueryConfig): string[] {
  const args = [
    '--output-format',
    'stream-json',
    '--verbose', // Required for stream-json with -p
    '--no-session-persistence', // Don't persist sessions
  ];

  // Add allowed tools if specified
  if (config.allowedTools && config.allowedTools.length > 0) {
    args.push('--allowedTools', ...config.allowedTools);
  }

  return args;
}

/**
 * Spawn the `claude` CLI process
 */
function spawnClaudeProcess(
  prompt: string,
  config: QueryConfig,
  env: Record<string, string | undefined>
): ChildProcess {
  const args = buildClaudeArgs(config);

  // eslint-disable-next-line sonarjs/no-os-command-from-path
  return spawn('claude', ['-p', prompt, ...args], {
    cwd: workspaceDirectory,
    env: {
      ...process.env,
      ...env,
      // Environment variables are checked in priority order by Claude CLI:
      // 1. CLAUDE_CODE_OAUTH_TOKEN (subscription)
      // 2. ANTHROPIC_API_KEY (pay-per-token)
      // 3. ~/.claude/ credentials (subscription)
    },
    stdio: ['pipe', 'pipe', 'pipe'],
  });
}

/**
 * Handle a message from the CLI stream
 */
function handleCLIMessage(session: AgentSession, message: CLIMessage): ExecuteResult | null {
  sessionManager.addOutput(session.sessionId, message);

  // Broadcast to WebSocket clients
  sessionManager.broadcast(session.sessionId, { type: 'agent_message', data: message });

  // Send to Temporal workflow
  if (session.workflowId) {
    const chunk = JSON.stringify(message);
    void sendAgentOutput(session.workflowId, session.sessionId, chunk);
  }

  // Check for completion
  if (message.type === 'result') {
    return { status: 'completed', output: session.output };
  }

  return null;
}

/**
 * Setup stdout reader for CLI process
 */
function setupStdoutReader(
  claude: ChildProcess,
  session: AgentSession,
  onResult: (result: ExecuteResult) => void
): void {
  if (!claude.stdout) return;

  const stdoutReader = createInterface({ input: claude.stdout });
  stdoutReader.on('line', (line) => {
    try {
      const message: CLIMessage = JSON.parse(line);
      const messageResult = handleCLIMessage(session, message);
      if (messageResult) {
        onResult(messageResult);
      }
    } catch (parseError) {
      // Invalid JSON, log as raw output
      const errorMsg = parseError instanceof Error ? parseError.message : 'JSON parse error';
      sessionManager.broadcast(session.sessionId, {
        type: 'raw_output',
        data: `${line} (parse error: ${errorMsg})`,
      });
    }
  });
}

/**
 * Setup stderr reader for CLI process
 */
function setupStderrReader(claude: ChildProcess, session: AgentSession): void {
  if (!claude.stderr) return;

  const stderrReader = createInterface({ input: claude.stderr });
  stderrReader.on('line', (line) => {
    sessionManager.broadcast(session.sessionId, { type: 'error', data: line });
    if (session.workflowId) {
      void sendAgentOutput(session.workflowId, session.sessionId, `[stderr] ${line}`);
    }
  });
}

/**
 * Complete a session and notify Temporal
 */
function completeSession(session: AgentSession, result: ExecuteResult): void {
  sessionManager.complete(session.sessionId, result);

  if (session.workflowId) {
    void sendAgentComplete(session.workflowId, {
      sessionId: session.sessionId,
      status: result.status,
      output: result.output,
      error: result.error,
    });
  }
}

/**
 * Setup process exit handler
 */
function setupExitHandler(
  claude: ChildProcess,
  session: AgentSession,
  resultRef: { current: ExecuteResult | null },
  resolve: (result: ExecuteResult) => void
): void {
  claude.on('exit', (code, signal) => {
    // Determine final result
    if (resultRef.current) {
      completeSession(session, resultRef.current);
      resolve(resultRef.current);
    } else if (code === 0) {
      const finalResult: ExecuteResult = { status: 'completed', output: session.output };
      completeSession(session, finalResult);
      resolve(finalResult);
    } else {
      const errorResult: ExecuteResult = {
        status: 'failed',
        output: session.output,
        error: signal ? `Killed by signal ${signal}` : `Exited with code ${code}`,
      };
      completeSession(session, errorResult);
      resolve(errorResult);
    }
  });
}

/**
 * Setup error handler
 */
function setupErrorHandler(
  claude: ChildProcess,
  session: AgentSession,
  resolve: (result: ExecuteResult) => void
): void {
  claude.on('error', (error) => {
    const errorResult: ExecuteResult = {
      status: 'failed',
      output: session.output,
      error: `Failed to spawn claude CLI: ${error.message}`,
    };
    completeSession(session, errorResult);
    resolve(errorResult);
  });
}

/**
 * Claude Agent - spawns the Claude Code CLI and communicates via stdin/stdout.
 */
export class ClaudeAgent implements Agent {
  readonly name = 'claude';
  readonly description = 'Real Claude Code agent using Claude Code CLI';

  async run(
    session: AgentSession,
    prompt: string,
    config: QueryConfig,
    signal?: AbortSignal
  ): Promise<ExecuteResult> {
    sessionManager.updateStatus(session.sessionId, 'running');

    return new Promise<ExecuteResult>((resolve) => {
      const resultRef = { current: null as ExecuteResult | null };

      // Spawn the Claude CLI process
      const claude = spawnClaudeProcess(prompt, config, process.env);

      // Handle abort signal
      if (signal) {
        signal.addEventListener('abort', () => {
          claude.kill('SIGTERM');
          resultRef.current = { status: 'interrupted', output: session.output };
        });
      }

      // Setup stream readers and handlers
      setupStdoutReader(claude, session, (result) => {
        resultRef.current = result;
      });
      setupStderrReader(claude, session);
      setupExitHandler(claude, session, resultRef, resolve);
      setupErrorHandler(claude, session, resolve);
    });
  }
}
