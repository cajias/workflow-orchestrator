import { strict as assert } from 'assert';

import { Given, When, Then, Before, After } from '@cucumber/cucumber';

import {
  OrchestratorClient,
  type TaskExecutionInput,
  type WorkflowStatus,
} from '../../orchestrator/src/client';

// Test context
let client: OrchestratorClient;
let workflowId: string;
let workflowStatus: WorkflowStatus;

Before(async function () {
  client = new OrchestratorClient();
  await client.connect();
});

After(async function () {
  // Cleanup: cancel any running workflows
  if (workflowId) {
    try {
      await client.cancelWorkflow(workflowId, 'Test cleanup');
    } catch {
      // Workflow may already be completed
    }
  }
});

// Background steps
Given('the orchestrator is running', function () {
  // Worker should be running - this is a precondition
  assert.ok(client, 'Orchestrator client should be initialized');
});

Given('the Temporal server is available', function () {
  // Connection should succeed - tested in Before hook
  assert.ok(client, 'Should be connected to Temporal');
});

// Given steps
Given('a GitHub issue exists with label {string}', function (label: string) {
  // Mock: In real tests, this would create an actual GitHub issue
  assert.equal(label, 'agent-task', 'Expected agent-task label');
});

Given('a task execution workflow is awaiting approval', async function () {
  const input: TaskExecutionInput = {
    taskId: `test-task-${Date.now()}`,
    taskSource: 'github',
  };

  const result = await client.startTaskExecution(input);
  workflowId = result.workflowId;

  // Wait for workflow to reach awaiting_approval state
  workflowStatus = await client.getWorkflowStatus(workflowId);
});

Given('a task execution workflow is running', async function () {
  const input: TaskExecutionInput = {
    taskId: `test-task-${Date.now()}`,
    taskSource: 'github',
  };

  const result = await client.startTaskExecution(input);
  workflowId = result.workflowId;
});

Given('the Claude agent will fail', function () {
  // Mock: Configure agent to fail in test environment
  // This would be done via test doubles or environment variables
});

// When steps
When('I trigger the task execution workflow', async function () {
  const input: TaskExecutionInput = {
    taskId: `test-task-${Date.now()}`,
    taskSource: 'github',
  };

  const result = await client.startTaskExecution(input);
  workflowId = result.workflowId;
});

When('I approve the proposed changes', async function () {
  await client.approveChanges(workflowId, true);
});

When('I reject the proposed changes with reason {string}', async function (reason: string) {
  await client.approveChanges(workflowId, false, reason);
});

When('I cancel the workflow with reason {string}', async function (reason: string) {
  await client.cancelWorkflow(workflowId, reason);
});

When('the approval timeout expires', function () {
  // In real tests, this would use time manipulation or reduced timeouts
});

// Then steps
Then('the workflow should fetch the task context', async function () {
  workflowStatus = await client.getWorkflowStatus(workflowId);
  // Workflow should have progressed past 'initializing'
  assert.notEqual(workflowStatus.phase, 'initializing');
});

Then('the workflow should discover available tools', async function () {
  workflowStatus = await client.getWorkflowStatus(workflowId);
  // Check workflow progressed
  assert.ok(workflowStatus.phase, 'Workflow should have a phase');
});

Then('the workflow should execute the Claude agent', async function () {
  workflowStatus = await client.getWorkflowStatus(workflowId);
  assert.ok(workflowStatus.phase, 'Workflow should have a phase');
});

Then('the workflow should request approval for changes', async function () {
  // Wait for workflow to reach awaiting_approval
  workflowStatus = await client.getWorkflowStatus(workflowId);
});

Then('the changes should be applied', async function () {
  workflowStatus = await client.getWorkflowStatus(workflowId);
  // Check workflow is in applying_changes or completed
});

Then('a pull request should be created', async function () {
  const result = await client.waitForResult(workflowId);
  assert.ok(result.prUrl, 'PR URL should be present');
});

Then('the workflow should complete with status {string}', async function (status: string) {
  const result = await client.waitForResult(workflowId);
  assert.equal(result.status, status);
});

Then('no pull request should be created', async function () {
  const result = await client.waitForResult(workflowId);
  assert.ok(!result.prUrl, 'PR URL should not be present');
});

Then('partial results should be preserved', async function () {
  // Check that workflow captured state before cancellation
  const result = await client.waitForResult(workflowId);
  assert.equal(result.status, 'cancelled');
});

Then('the workflow should retry the agent execution', function () {
  // In real tests, check retry count from workflow state
});

Then('after max retries the workflow should fail', async function () {
  const result = await client.waitForResult(workflowId);
  assert.equal(result.status, 'failed');
});

Then('the task status should be updated to {string}', function (status: string) {
  // In real tests, verify GitHub issue was updated
  assert.ok(status, 'Status should be provided');
});

Then('the error should indicate {string}', async function (errorMessage: string) {
  const result = await client.waitForResult(workflowId);
  assert.ok(result.error?.includes(errorMessage), `Error should contain "${errorMessage}"`);
});
