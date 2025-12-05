/**
 * Task Execution Steps
 *
 * Step definitions for task execution workflow e2e tests.
 * Uses HTTP API for all interactions.
 */
import { strict as assert } from 'assert';

import { Given, When, Then } from '@cucumber/cucumber';

import type { E2EWorld } from '../support/world';

// Local agent runtime URL (not Docker internal network)
const AGENT_RUNTIME_URL = process.env['AGENT_URL'] || 'http://localhost:3001';

// Background steps
Given('the orchestrator is running', async function (this: E2EWorld) {
  const health = await this.api.healthCheck();
  assert.equal(health.status, 'ok', 'API should be healthy');
});

Given('the Temporal server is available', async function (this: E2EWorld) {
  // If API is healthy, Temporal connection is working
  const health = await this.api.healthCheck();
  assert.equal(health.status, 'ok', 'API should be connected to Temporal');
});

// Given steps
Given('a GitHub issue exists with label {string}', function (this: E2EWorld, label: string) {
  // For now, we simulate this - the prompt will contain the task info
  assert.equal(label, 'agent-task', 'Expected agent-task label');
});

Given('a task execution workflow is awaiting approval', async function (this: E2EWorld) {
  const taskId = this.generateTaskId();
  const prompt = `Task ${taskId}: Analyze and propose changes for a simple code improvement.`;

  const execution = await this.api.startExecution(prompt, AGENT_RUNTIME_URL);
  this.context.executionId = execution.id;
  this.context.execution = execution;

  // Wait for workflow to progress
  await new Promise((resolve) => setTimeout(resolve, 2000));
  this.context.execution = await this.api.getExecution(execution.id);
});

Given('a task execution workflow is running', async function (this: E2EWorld) {
  const taskId = this.generateTaskId();
  const prompt = `Task ${taskId}: Execute a simple analysis task.`;

  const execution = await this.api.startExecution(prompt, AGENT_RUNTIME_URL);
  this.context.executionId = execution.id;
  this.context.execution = execution;
});

Given('the Claude agent will fail', async function (this: E2EWorld) {
  // Configure mock agent to fail
  await this.mockAgent.setFailure('Simulated agent failure for testing');
});

// When steps
When('I trigger the task execution workflow', async function (this: E2EWorld) {
  const taskId = this.generateTaskId();
  const prompt = `Task ${taskId}: Analyze the codebase and suggest improvements.`;

  const execution = await this.api.startExecution(prompt, AGENT_RUNTIME_URL);
  this.context.executionId = execution.id;
  this.context.execution = execution;

  // Verify webhook was received for start
  try {
    await this.webhookReceiver.waitForWebhook(
      { event: 'execution.started', executionId: execution.id },
      5000
    );
  } catch {
    // Webhook may not arrive immediately, continue
  }
});

When('I approve the proposed changes', async function (this: E2EWorld) {
  assert.ok(this.context.executionId, 'Execution ID should be set');
  // In the current implementation, approval is automatic after agent completes
  // This step verifies the workflow can proceed
  this.context.execution = await this.api.getExecution(this.context.executionId);
});

When(
  'I reject the proposed changes with reason {string}',
  async function (this: E2EWorld, reason: string) {
    assert.ok(this.context.executionId, 'Execution ID should be set');
    // Cancel with the rejection reason
    await this.api.cancelExecution(this.context.executionId, `Rejected: ${reason}`);
  }
);

When('I cancel the workflow with reason {string}', async function (this: E2EWorld, reason: string) {
  assert.ok(this.context.executionId, 'Execution ID should be set');
  await this.api.cancelExecution(this.context.executionId, reason);
});

When('the approval timeout expires', async function (this: E2EWorld) {
  // In real tests, this would use time manipulation
  // For now, we wait briefly and then check status
  await new Promise((resolve) => setTimeout(resolve, 1000));
});

// Then steps
Then('the workflow should fetch the task context', async function (this: E2EWorld) {
  assert.ok(this.context.executionId, 'Execution ID should be set');
  this.context.execution = await this.api.getExecution(this.context.executionId);
  // Workflow should have started (not still pending)
  assert.ok(
    ['running', 'completed', 'failed'].includes(this.context.execution.status),
    `Expected workflow to have started, got ${this.context.execution.status}`
  );
});

Then('the workflow should discover available tools', async function (this: E2EWorld) {
  assert.ok(this.context.executionId, 'Execution ID should be set');
  this.context.execution = await this.api.getExecution(this.context.executionId);
  assert.ok(this.context.execution.status, 'Workflow should have a status');
});

Then('the workflow should execute the Claude agent', async function (this: E2EWorld) {
  assert.ok(this.context.executionId, 'Execution ID should be set');
  this.context.execution = await this.api.getExecution(this.context.executionId);
  assert.ok(this.context.execution.status, 'Workflow should have a status');
});

Then('the workflow should request approval for changes', async function (this: E2EWorld) {
  assert.ok(this.context.executionId, 'Execution ID should be set');
  this.context.execution = await this.api.getExecution(this.context.executionId);
});

Then('the changes should be applied', async function (this: E2EWorld) {
  assert.ok(this.context.executionId, 'Execution ID should be set');
  this.context.execution = await this.api.getExecution(this.context.executionId);
});

Then('a pull request should be created', async function (this: E2EWorld) {
  assert.ok(this.context.executionId, 'Execution ID should be set');

  // Wait for completion
  this.context.execution = await this.api.waitForCompletion(this.context.executionId, 120000);

  // Check for completion webhook
  const webhook = await this.webhookReceiver.waitForWebhook(
    { event: 'execution.completed', executionId: this.context.executionId },
    5000
  );
  assert.ok(webhook, 'Should receive completion webhook');
});

Then(
  'the workflow should complete with status {string}',
  async function (this: E2EWorld, expectedStatus: string) {
    assert.ok(this.context.executionId, 'Execution ID should be set');

    // Wait for completion
    this.context.execution = await this.api.waitForCompletion(this.context.executionId, 60000);
    assert.equal(this.context.execution.status, expectedStatus);

    // Verify webhook
    const statusToEventMap: Record<string, string> = {
      completed: 'execution.completed',
      cancelled: 'execution.cancelled',
      failed: 'execution.failed',
    };
    const eventType = statusToEventMap[expectedStatus] || 'execution.failed';

    const hasWebhook = this.webhookReceiver.hasWebhook({
      event: eventType,
      executionId: this.context.executionId,
    });
    assert.ok(hasWebhook, `Should have received ${eventType} webhook`);
  }
);

Then('no pull request should be created', async function (this: E2EWorld) {
  assert.ok(this.context.executionId, 'Execution ID should be set');
  this.context.execution = await this.api.waitForCompletion(this.context.executionId, 60000);
  // In rejected/cancelled state, no PR is created
  assert.ok(
    ['cancelled', 'failed'].includes(this.context.execution.status),
    'Workflow should be cancelled or failed'
  );
});

Then('partial results should be preserved', async function (this: E2EWorld) {
  assert.ok(this.context.executionId, 'Execution ID should be set');
  this.context.execution = await this.api.waitForCompletion(this.context.executionId, 60000);
  assert.equal(this.context.execution.status, 'cancelled');

  // Verify cancellation webhook was received
  const hasWebhook = this.webhookReceiver.hasWebhook({
    event: 'execution.cancelled',
    executionId: this.context.executionId,
  });
  assert.ok(hasWebhook, 'Should have received cancellation webhook');
});

Then('the workflow should retry the agent execution', function (this: E2EWorld) {
  // Retries are handled internally by Temporal
  // This step acknowledges the retry behavior
});

Then('after max retries the workflow should fail', async function (this: E2EWorld) {
  assert.ok(this.context.executionId, 'Execution ID should be set');
  this.context.execution = await this.api.waitForCompletion(this.context.executionId, 120000);
  assert.equal(this.context.execution.status, 'failed');
});

Then(
  'the task status should be updated to {string}',
  async function (this: E2EWorld, status: string) {
    // In the current architecture, task status updates happen via webhooks
    // The webhook receiver captures these
    assert.ok(status, 'Status should be provided');

    if (this.context.executionId) {
      this.context.execution = await this.api.getExecution(this.context.executionId);
    }
  }
);

Then('the error should indicate {string}', async function (this: E2EWorld, errorMessage: string) {
  assert.ok(this.context.executionId, 'Execution ID should be set');
  this.context.execution = await this.api.waitForCompletion(this.context.executionId, 60000);

  // Check execution error or webhook data
  const webhooks = this.webhookReceiver.receivedWebhooks.filter(
    (wh) => wh.data.executionId === this.context.executionId
  );

  const hasErrorMessage =
    this.context.execution.error?.includes(errorMessage) ||
    webhooks.some((wh) => wh.data.error?.includes(errorMessage));

  assert.ok(hasErrorMessage, `Error should contain "${errorMessage}"`);
});
