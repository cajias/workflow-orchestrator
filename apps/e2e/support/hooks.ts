/**
 * Cucumber Hooks
 *
 * Global setup and teardown for e2e tests.
 * Fully automated - no manual steps required.
 *
 * Infrastructure lifecycle:
 *   1. Temporal (via docker compose, auto-started if needed)
 *   2. Agent runtime (with echo agent for predictable tests)
 *   3. Orchestrator worker
 *   4. API server
 */
import { execSync, spawn, type ChildProcess } from 'child_process';
import { resolve } from 'path';

import { Before, After, BeforeAll, AfterAll, Status, setDefaultTimeout } from '@cucumber/cucumber';

import { ApiClient } from './api-client';
import type { E2EWorld } from './world';

// Set default timeout for all steps (5 minutes)
setDefaultTimeout(5 * 60 * 1000);

// Infrastructure state
let dockerComposeStarted = false;
let agentRuntimeProcess: ChildProcess | null = null;
let orchestratorProcess: ChildProcess | null = null;
let apiProcess: ChildProcess | null = null;

// Configuration
const config = {
  temporal: {
    startupTimeout: 60000,
    grpcPort: 7233,
  },
  agentRuntime: {
    startupTimeout: 10000,
    readyPattern: /Agent Runtime Server started/,
    port: 3001,
  },
  orchestrator: {
    startupTimeout: 30000,
    readyPattern: /Worker started/,
  },
  api: {
    startupTimeout: 10000,
    readyPattern: /API Server started/,
    port: 3002,
  },
  shutdown: {
    timeout: 5000,
  },
};

function getWorkspacePaths(): { root: string; orchestratorMain: string } {
  const root = resolve(__dirname, '../../..');
  return {
    root,
    orchestratorMain: resolve(root, 'dist/apps/orchestrator/main.js'),
  };
}

interface ProcessConfig {
  name: string;
  command: string;
  args: string[];
  cwd: string;
  readyPattern: RegExp;
  timeoutMs: number;
  env?: Record<string, string>;
}

function startProcess(cfg: ProcessConfig): Promise<ChildProcess> {
  return new Promise((resolvePromise, reject) => {
    // eslint-disable-next-line no-console
    console.log(`Starting ${cfg.name}...`);

    const proc = spawn(cfg.command, cfg.args, {
      cwd: cfg.cwd,
      env: { ...process.env, ...cfg.env },
      stdio: ['ignore', 'pipe', 'pipe'],
    });

    let started = false;

    const handleOutput = (data: Buffer): void => {
      const output = data.toString();
      // eslint-disable-next-line no-console
      console.log(`[${cfg.name}] ${output.trim()}`);

      if (cfg.readyPattern.test(output) && !started) {
        started = true;
        // eslint-disable-next-line no-console
        console.log(`✓ ${cfg.name} started`);
        resolvePromise(proc);
      }
    };

    proc.stdout?.on('data', handleOutput);
    proc.stderr?.on('data', handleOutput);

    proc.on('error', (err) => {
      // eslint-disable-next-line no-console
      console.error(`Failed to start ${cfg.name}:`, err);
      reject(err);
    });

    proc.on('exit', (code) => {
      if (!started) {
        reject(new Error(`${cfg.name} exited with code ${code} before starting`));
      }
    });

    setTimeout(() => {
      if (!started) {
        proc.kill('SIGTERM');
        reject(new Error(`${cfg.name} did not start within ${cfg.timeoutMs}ms`));
      }
    }, cfg.timeoutMs);
  });
}

function stopProcess(name: string, proc: ChildProcess | null): void {
  if (proc) {
    // eslint-disable-next-line no-console
    console.log(`Stopping ${name}...`);
    proc.kill('SIGTERM');

    setTimeout(() => {
      if (!proc.killed) {
        proc.kill('SIGKILL');
      }
    }, config.shutdown.timeout);
  }
}

async function waitForHealthy(
  name: string,
  healthCheck: () => Promise<boolean>,
  maxAttempts = 30,
  intervalMs = 1000
): Promise<void> {
  let attempt = 0;

  while (attempt < maxAttempts) {
    attempt++;
    try {
      const healthy = await healthCheck();
      if (healthy) {
        // eslint-disable-next-line no-console
        console.log(`✓ ${name} is healthy`);
        return;
      }
    } catch {
      // Continue waiting
    }

    // eslint-disable-next-line no-console
    console.log(`Waiting for ${name}... (attempt ${attempt}/${maxAttempts})`);

    if (attempt < maxAttempts) {
      await new Promise((resolve) => setTimeout(resolve, intervalMs));
    }
  }

  throw new Error(`Timeout waiting for ${name} to become healthy after ${maxAttempts} attempts`);
}

async function isTemporalRunning(): Promise<boolean> {
  const host = 'localhost';
  const port = config.temporal.grpcPort;
  try {
    const net = await import('net');
    return new Promise((resolve) => {
      const socket = new net.Socket();
      socket.setTimeout(1000);
      socket.on('connect', () => {
        socket.destroy();
        resolve(true);
      });
      socket.on('timeout', () => {
        socket.destroy();
        resolve(false);
      });
      socket.on('error', () => {
        resolve(false);
      });
      socket.connect(port, host);
    });
  } catch {
    return false;
  }
}

function isDockerAvailable(): boolean {
  try {
    // eslint-disable-next-line sonarjs/no-os-command-from-path
    execSync('docker info', { stdio: 'ignore', timeout: 5000 });
    return true;
  } catch {
    return false;
  }
}

function startDockerCompose(cwd: string): void {
  // eslint-disable-next-line no-console
  console.log('Starting Temporal via docker compose...');
  try {
    // eslint-disable-next-line sonarjs/no-os-command-from-path
    execSync('docker compose up -d temporal postgresql', { cwd, stdio: 'inherit', timeout: 60000 });
    dockerComposeStarted = true;
  } catch (error) {
    throw new Error(`Failed to start docker compose: ${error}`);
  }
}

function stopDockerCompose(cwd: string): void {
  if (dockerComposeStarted) {
    // eslint-disable-next-line no-console
    console.log('Stopping docker compose...');
    try {
      // eslint-disable-next-line sonarjs/no-os-command-from-path
      execSync('docker compose down', { cwd, stdio: 'inherit', timeout: 30000 });
    } catch {
      // Ignore errors during cleanup
    }
    dockerComposeStarted = false;
  }
}

async function ensureTemporalRunning(paths: { root: string }): Promise<void> {
  // Check if Temporal is already running
  if (await isTemporalRunning()) {
    // eslint-disable-next-line no-console
    console.log('✓ Temporal already running');
    return;
  }

  // Start via docker compose
  if (!isDockerAvailable()) {
    throw new Error('Docker not available. Please install Docker Desktop.');
  }

  startDockerCompose(paths.root);

  // Wait for Temporal to be ready (port open)
  await waitForHealthy('Temporal', async () => isTemporalRunning(), 30, 2000);

  // Additional wait for Temporal gRPC to be fully ready after container startup
  // eslint-disable-next-line no-console
  console.log('Waiting for Temporal gRPC to be fully ready...');
  await new Promise((resolve) => setTimeout(resolve, 5000));
}

async function startAgentRuntime(paths: { root: string }): Promise<void> {
  // Use echo agent for predictable integration tests
  const agentType = process.env['AGENT_TYPE'] || 'echo';

  agentRuntimeProcess = await startProcess({
    name: `agent-runtime (${agentType})`,
    command: 'npx',
    args: ['tsx', 'apps/agent-runtime/src/server.ts'],
    cwd: paths.root,
    readyPattern: config.agentRuntime.readyPattern,
    timeoutMs: config.agentRuntime.startupTimeout,
    env: {
      PORT: String(config.agentRuntime.port),
      AGENT_TYPE: agentType,
    },
  });

  await waitForHealthy(
    'Agent Runtime',
    async () => {
      const resp = await fetch(`http://localhost:${config.agentRuntime.port}/health`);
      return resp.ok;
    },
    10,
    500
  );
}

async function startOrchestrator(paths: { root: string; orchestratorMain: string }): Promise<void> {
  orchestratorProcess = await startProcess({
    name: 'orchestrator',
    command: 'node',
    args: [paths.orchestratorMain],
    cwd: paths.root,
    readyPattern: config.orchestrator.readyPattern,
    timeoutMs: config.orchestrator.startupTimeout,
  });
}

async function startApi(paths: { root: string }): Promise<void> {
  apiProcess = await startProcess({
    name: 'api',
    command: 'npx',
    args: ['tsx', 'apps/api/src/server.ts'],
    cwd: paths.root,
    readyPattern: config.api.readyPattern,
    timeoutMs: config.api.startupTimeout,
  });

  const client = new ApiClient(`http://localhost:${config.api.port}`);
  await waitForHealthy('API', async () => {
    const health = await client.healthCheck();
    return health.status === 'ok';
  });
}

// Only run infrastructure setup for API tests (not UI tests)
// Skip if docker-hooks is managing infrastructure (full E2E mode)
const isDockerManaged = process.env['UI_TEST'] !== 'true';
const isAPITest =
  !isDockerManaged &&
  !process.argv.some(
    (arg) => arg.includes('mcp-tree-view.feature') || arg.includes('workflow-editor-phase2.feature')
  );

if (isAPITest) {
  BeforeAll({ timeout: 180000 }, async function () {
    // eslint-disable-next-line no-console
    console.log('\n🚀 Setting up e2e test environment...\n');

    const paths = getWorkspacePaths();

    // 1. Ensure Temporal is running (auto-start via docker compose if needed)
    await ensureTemporalRunning(paths);

    // 2. Start Agent Runtime (real agent, echo mode for predictable tests)
    await startAgentRuntime(paths);

    // 3. Start Orchestrator Worker (connects to Temporal)
    await startOrchestrator(paths);

    // 4. Start API Server (exposes HTTP endpoints)
    await startApi(paths);

    // eslint-disable-next-line no-console
    console.log('\n✅ All infrastructure started\n');
  });
}

if (isAPITest) {
  AfterAll(function () {
    // eslint-disable-next-line no-console
    console.log('\n🧹 Cleaning up e2e test environment...\n');

    const paths = getWorkspacePaths();

    // Stop in reverse order
    stopProcess('api', apiProcess);
    apiProcess = null;

    stopProcess('orchestrator', orchestratorProcess);
    orchestratorProcess = null;

    stopProcess('agent-runtime', agentRuntimeProcess);
    agentRuntimeProcess = null;

    // Stop docker compose if we started it
    stopDockerCompose(paths.root);
  });
}

if (isAPITest) {
  Before(async function (this: E2EWorld) {
    // Setup webhooks for this scenario
    await this.setupWebhooks();
  });

  After(async function (this: E2EWorld, scenario) {
    // Cleanup resources
    await this.cleanup();

    // Log scenario result
    const status = scenario.result?.status;
    const name = scenario.pickle.name;

    if (status === Status.FAILED) {
      // eslint-disable-next-line no-console
      console.log(`\n❌ Scenario failed: ${name}`);
    } else if (status === Status.PASSED) {
      // eslint-disable-next-line no-console
      console.log(`\n✓ Scenario passed: ${name}`);
    }
  });
}
