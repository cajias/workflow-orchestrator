/**
 * Docker Compose Lifecycle Hooks
 *
 * Manages Docker Compose services for E2E tests.
 * Starts services before all tests, stops after completion.
 */
import { spawnSync } from 'child_process';
import * as path from 'path';

import { BeforeAll, AfterAll } from '@cucumber/cucumber';

// Root directory of the project (where docker-compose.yml lives)
const rootDir = path.resolve(__dirname, '../../..');

// Flag to track if we should manage Docker Compose
// Set UI_TEST=true to skip Docker management (for UI-only tests against dev server)
const shouldManageDocker = process.env['UI_TEST'] !== 'true';

// Docker binary path - can be overridden via DOCKER_BIN env var
const dockerBin = process.env['DOCKER_BIN'] || 'docker';

/**
 * Execute a Docker command safely
 */
function runDockerCommand(args: string[]): void {
  const result = spawnSync(dockerBin, args, {
    cwd: rootDir,
    stdio: 'inherit',
  });

  if (result.error) {
    throw result.error;
  }

  if (result.status !== 0) {
    throw new Error(`Docker command failed with exit code ${result.status}`);
  }
}

/**
 * Wait for a service to become healthy
 */
async function waitForHealth(url: string, timeout = 120000): Promise<void> {
  const start = Date.now();
  const interval = 2000; // Check every 2 seconds

  console.log(`⏳ Waiting for ${url} to become healthy...`);

  while (Date.now() - start < timeout) {
    try {
      const response = await fetch(url);
      if (response.ok) {
        console.log(`✅ ${url} is healthy`);
        return;
      }
    } catch {
      // Service not ready yet, continue waiting (expected during startup)
    }

    await new Promise((resolve) => setTimeout(resolve, interval));
  }

  throw new Error(`❌ Timeout: ${url} did not become healthy within ${timeout}ms`);
}

/**
 * Check if Docker is running
 */
function isDockerRunning(): boolean {
  const result = spawnSync(dockerBin, ['info'], { stdio: 'ignore' });
  return result.status === 0;
}

/**
 * Clean up existing Docker containers
 */
function cleanupContainers(): void {
  console.log('🧹 Cleaning up any existing containers...');
  runDockerCommand(['compose', 'down']);
}

/**
 * Start Docker Compose services
 */
function startDockerServices(): void {
  console.log('🚀 Starting Docker Compose services...');
  runDockerCommand([
    'compose',
    '-f',
    'docker-compose.yml',
    '-f',
    'docker-compose.test.yml',
    'up',
    '-d',
  ]);
}

/**
 * Wait for all critical services to be healthy
 */
async function waitForCriticalServices(): Promise<void> {
  console.log('⏳ Waiting for services to be healthy...');
  await Promise.all([
    waitForHealth('http://localhost:3000'), // Web frontend
    waitForHealth('http://localhost:3002/health'), // API server
    waitForHealth('http://localhost:3001/health'), // Agent runtime
  ]);
}

/**
 * Wait for Temporal Web UI (optional)
 */
async function waitForTemporalUI(): Promise<void> {
  console.log('⏳ Waiting for Temporal Web UI (this may take a while)...');
  try {
    await waitForHealth('http://localhost:8233', 180000);
    console.log('✅ Temporal Web UI is healthy');
  } catch {
    console.warn(
      '⚠️  Temporal Web UI not ready, but continuing (only gRPC service is required for tests)'
    );
  }
}

/**
 * Show Docker logs on error
 */
function showDockerLogs(): void {
  try {
    console.log('\n📋 Docker Compose logs:');
    runDockerCommand(['compose', 'logs', '--tail=50']);
  } catch (error) {
    console.warn(
      '⚠️  Could not retrieve Docker logs:',
      error instanceof Error ? error.message : 'Unknown error'
    );
  }
}

/**
 * Start Docker Compose services before all tests
 */
BeforeAll({ timeout: 360000 }, async function () {
  if (!shouldManageDocker) {
    console.log('ℹ️  UI_TEST=true - Skipping Docker Compose management');
    console.log('ℹ️  Tests will run against dev server (npm run dev)');
    return;
  }

  console.log('🐳 Starting Docker Compose services for E2E tests...');

  if (!isDockerRunning()) {
    throw new Error('❌ Docker is not running. Please start Docker Desktop and try again.');
  }

  try {
    cleanupContainers();
    startDockerServices();
    await waitForCriticalServices();
    await waitForTemporalUI();
    console.log('✅ All critical services are healthy and ready for testing!');
  } catch (error) {
    console.error('❌ Failed to start Docker Compose services:', error);
    showDockerLogs();
    throw error;
  }
});

/**
 * Stop Docker Compose services after all tests
 */
AfterAll({ timeout: 60000 }, function () {
  if (!shouldManageDocker) {
    console.log('ℹ️  Skipping Docker Compose cleanup (UI_TEST=true)');
    return;
  }

  console.log('🛑 Stopping Docker Compose services...');

  try {
    runDockerCommand(['compose', 'down']);
    console.log('✅ Docker Compose services stopped successfully');
  } catch (error) {
    console.error(
      '⚠️  Error stopping Docker Compose services:',
      error instanceof Error ? error.message : 'Unknown error'
    );
    // Don't throw - we want tests to complete even if cleanup fails
  }
});

/**
 * Utility to check service status (can be used in step definitions)
 */
export async function checkServiceHealth(serviceName: string): Promise<boolean> {
  const urls: Record<string, string> = {
    web: 'http://localhost:3000',
    api: 'http://localhost:3002/health',
    'agent-runtime': 'http://localhost:3001/health',
    temporal: 'http://localhost:8233',
  };

  const url = urls[serviceName];
  if (!url) {
    throw new Error(`Unknown service: ${serviceName}`);
  }

  try {
    const response = await fetch(url);
    return response.ok;
  } catch {
    return false;
  }
}
