/**
 * Cucumber World
 *
 * Shared state and utilities for all step definitions.
 */
import { World, IWorldOptions } from '@cucumber/cucumber';

import { ApiClient, MockAgentClient, type ExecutionResponse } from './api-client';
import { WebhookReceiver, type ReceivedWebhook } from './webhook-receiver';

export interface TestContext {
  executionId?: string;
  execution?: ExecutionResponse;
  webhookId?: string;
  webhooks: ReceivedWebhook[];
}

export class E2EWorld extends World {
  public api: ApiClient;
  public mockAgent: MockAgentClient;
  public webhookReceiver: WebhookReceiver;
  public context: TestContext;

  constructor(options: IWorldOptions) {
    super(options);
    this.api = new ApiClient(process.env['API_URL'] || 'http://localhost:3002');
    this.mockAgent = new MockAgentClient(process.env['AGENT_URL'] || 'http://localhost:3001');
    this.webhookReceiver = new WebhookReceiver(3099);
    this.context = { webhooks: [] };
  }

  async setupWebhooks(): Promise<void> {
    await this.webhookReceiver.start();

    // Register webhook with API
    const webhook = await this.api.registerWebhook(this.webhookReceiver.url, [
      'execution.started',
      'execution.completed',
      'execution.failed',
      'execution.cancelled',
    ]);
    this.context.webhookId = webhook.id;
  }

  async cleanup(): Promise<void> {
    // Cancel any running execution
    if (this.context.executionId) {
      try {
        await this.api.cancelExecution(this.context.executionId, 'Test cleanup');
      } catch {
        // Execution may already be completed
      }
    }

    // Delete webhook registration
    if (this.context.webhookId) {
      try {
        await this.api.deleteWebhook(this.context.webhookId);
      } catch {
        // Webhook may already be deleted
      }
    }

    // Stop webhook receiver
    await this.webhookReceiver.stop();

    // Reset context
    this.context = { webhooks: [] };
  }

  generateTaskId(): string {
    // eslint-disable-next-line sonarjs/pseudo-random -- Not security critical, just for test task identification
    return `e2e-task-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  }
}

// NOTE: Don't set world constructor here
// BrowserWorld is set in browser-world.ts for UI tests
// API tests would set E2EWorld explicitly when needed
