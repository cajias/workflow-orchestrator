/**
 * Webhook Receiver for E2E Tests
 *
 * Simple HTTP server that receives webhook callbacks for verification.
 */
import { createServer, type Server, type IncomingMessage, type ServerResponse } from 'http';

export interface ReceivedWebhook {
  id: string;
  event: string;
  timestamp: string;
  data: {
    executionId: string;
    workflowId: string;
    status: string;
    error?: string;
  };
  receivedAt: string;
}

export class WebhookReceiver {
  private server: Server | null = null;
  private webhooks: ReceivedWebhook[] = [];
  private port: number;

  constructor(port = 3099) {
    this.port = port;
  }

  get url(): string {
    return `http://localhost:${this.port}/webhook`;
  }

  get receivedWebhooks(): ReceivedWebhook[] {
    return [...this.webhooks];
  }

  start(): Promise<void> {
    return new Promise((resolve, reject) => {
      this.server = createServer((req: IncomingMessage, res: ServerResponse) => {
        this.handleRequest(req, res);
      });

      this.server.on('error', reject);

      this.server.listen(this.port, () => {
        // eslint-disable-next-line no-console
        console.log(`Webhook receiver listening on port ${this.port}`);
        resolve();
      });
    });
  }

  stop(): Promise<void> {
    return new Promise((resolve) => {
      if (this.server) {
        this.server.close(() => {
          this.server = null;
          resolve();
        });
      } else {
        resolve();
      }
    });
  }

  clear(): void {
    this.webhooks = [];
  }

  private handleRequest(req: IncomingMessage, res: ServerResponse): void {
    if (req.method !== 'POST' || req.url !== '/webhook') {
      res.writeHead(404);
      res.end('Not Found');
      return;
    }

    let body = '';
    req.on('data', (chunk) => {
      body += chunk;
    });

    req.on('end', () => {
      try {
        const webhook = JSON.parse(body) as ReceivedWebhook;
        this.webhooks.push({
          ...webhook,
          receivedAt: new Date().toISOString(),
        });

        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ received: true }));
      } catch {
        res.writeHead(400);
        res.end('Invalid JSON');
      }
    });
  }

  /**
   * Wait for a webhook matching the criteria.
   */
  async waitForWebhook(
    criteria: { event?: string; executionId?: string },
    timeoutMs = 30000
  ): Promise<ReceivedWebhook> {
    const pWaitFor = (await import('p-wait-for')).default;
    let matchingWebhook: ReceivedWebhook | undefined;

    await pWaitFor(
      () => {
        matchingWebhook = this.webhooks.find((wh) => {
          if (criteria.event && wh.event !== criteria.event) return false;
          if (criteria.executionId && wh.data.executionId !== criteria.executionId) return false;
          return true;
        });
        return matchingWebhook !== undefined;
      },
      { interval: 100, timeout: timeoutMs }
    );

    if (!matchingWebhook) {
      throw new Error(
        `No webhook matching ${JSON.stringify(criteria)} received within ${timeoutMs}ms`
      );
    }
    return matchingWebhook;
  }

  /**
   * Check if a webhook matching the criteria was received.
   */
  hasWebhook(criteria: { event?: string; executionId?: string }): boolean {
    return this.webhooks.some((wh) => {
      if (criteria.event && wh.event !== criteria.event) return false;
      if (criteria.executionId && wh.data.executionId !== criteria.executionId) return false;
      return true;
    });
  }
}
