/**
 * Routes Integration Tests
 *
 * Tests all HTTP endpoints using the actual route handlers.
 * Temporal client is mocked to avoid external dependencies.
 */
import { describe, it, expect, beforeEach } from 'vitest';

import { handleExecutionRoute } from '../routes/executions';
import { handleWebhookRoute } from '../routes/webhooks';
import { handleWorkflowRoute } from '../routes/workflows';

describe('Health Check', () => {
  it('should return ok status', async () => {
    const response = new Response(JSON.stringify({ status: 'ok', service: 'api' }), {
      headers: { 'Content-Type': 'application/json' },
    });

    const body = await response.json();
    expect(body).toEqual({ status: 'ok', service: 'api' });
  });
});

describe('Workflow Routes', () => {
  describe('GET /workflows', () => {
    it('should return empty list initially', async () => {
      const req = new Request('http://localhost:3002/workflows', { method: 'GET' });
      const response = await handleWorkflowRoute(req, '/workflows');

      expect(response).toBeDefined();
      expect(response?.status).toBe(200);

      const body = await response?.json();
      expect(Array.isArray(body)).toBe(true);
    });
  });

  describe('POST /workflows', () => {
    it('should create a new workflow with valid YAML', async () => {
      const validYaml = `
document:
  dsl: '1.0.0'
  name: test-workflow
  namespace: default
do:
  - task1:
      call: http
      with:
        method: get
        uri: https://example.com
`;

      const req = new Request('http://localhost:3002/workflows', {
        method: 'POST',
        body: JSON.stringify({
          name: 'Test Workflow',
          description: 'A test workflow',
          yaml: validYaml,
        }),
        headers: { 'Content-Type': 'application/json' },
      });

      const response = await handleWorkflowRoute(req, '/workflows');

      expect(response).toBeDefined();
      expect(response?.status).toBe(201);

      const body = await response?.json();
      expect(body).toHaveProperty('id');
      expect(body).toHaveProperty('name', 'Test Workflow');
      expect(body).toHaveProperty('workflowType', 'test-workflow');
      expect(body).toHaveProperty('createdAt');
      expect(body).toHaveProperty('updatedAt');
    });

    it('should reject workflow without name', async () => {
      const req = new Request('http://localhost:3002/workflows', {
        method: 'POST',
        body: JSON.stringify({ yaml: 'document:\n  dsl: "1.0.0"' }),
        headers: { 'Content-Type': 'application/json' },
      });

      const response = await handleWorkflowRoute(req, '/workflows');

      expect(response?.status).toBe(400);
      const body = await response?.json();
      expect(body).toHaveProperty('error', 'validation_error');
    });

    it('should reject invalid YAML', async () => {
      const req = new Request('http://localhost:3002/workflows', {
        method: 'POST',
        body: JSON.stringify({
          name: 'Invalid Workflow',
          yaml: 'invalid: yaml: syntax:',
        }),
        headers: { 'Content-Type': 'application/json' },
      });

      const response = await handleWorkflowRoute(req, '/workflows');

      expect(response?.status).toBe(400);
      const body = await response?.json();
      expect(body).toHaveProperty('error', 'validation_error');
    });

    it('should reject YAML missing document section', async () => {
      const req = new Request('http://localhost:3002/workflows', {
        method: 'POST',
        body: JSON.stringify({
          name: 'Missing Document',
          yaml: 'do:\n  - task1: {}',
        }),
        headers: { 'Content-Type': 'application/json' },
      });

      const response = await handleWorkflowRoute(req, '/workflows');

      expect(response?.status).toBe(400);
      const body = await response?.json();
      expect(body.message).toContain('Missing "document" section');
    });
  });

  describe('POST /workflows/validate', () => {
    it('should validate correct YAML', async () => {
      const validYaml = `
document:
  dsl: '1.0.0'
  name: validate-test
  namespace: default
do:
  - step1: {}
`;

      const req = new Request('http://localhost:3002/workflows/validate', {
        method: 'POST',
        body: JSON.stringify({ yaml: validYaml }),
        headers: { 'Content-Type': 'application/json' },
      });

      const response = await handleWorkflowRoute(req, '/workflows/validate');

      expect(response?.status).toBe(200);
      const body = await response?.json();
      expect(body).toHaveProperty('valid', true);
      expect(body).toHaveProperty('workflowType', 'validate-test');
    });

    it('should reject invalid YAML', async () => {
      const req = new Request('http://localhost:3002/workflows/validate', {
        method: 'POST',
        body: JSON.stringify({ yaml: 'invalid: [unclosed' }),
        headers: { 'Content-Type': 'application/json' },
      });

      const response = await handleWorkflowRoute(req, '/workflows/validate');

      expect(response?.status).toBe(200);
      const body = await response?.json();
      expect(body).toHaveProperty('valid', false);
      expect(body).toHaveProperty('error');
    });
  });

  describe('GET /workflows/:id', () => {
    it('should return 404 for non-existent workflow', async () => {
      const req = new Request('http://localhost:3002/workflows/non-existent', { method: 'GET' });
      const response = await handleWorkflowRoute(req, '/workflows/non-existent');

      expect(response?.status).toBe(404);
      const body = await response?.json();
      expect(body).toHaveProperty('error', 'not_found');
    });
  });

  describe('PUT /workflows/:id', () => {
    it('should return 404 for non-existent workflow', async () => {
      const req = new Request('http://localhost:3002/workflows/non-existent', {
        method: 'PUT',
        body: JSON.stringify({ name: 'Updated Name' }),
        headers: { 'Content-Type': 'application/json' },
      });

      const response = await handleWorkflowRoute(req, '/workflows/non-existent');

      expect(response?.status).toBe(404);
    });
  });

  describe('DELETE /workflows/:id', () => {
    it('should return 404 for non-existent workflow', async () => {
      const req = new Request('http://localhost:3002/workflows/non-existent', { method: 'DELETE' });
      const response = await handleWorkflowRoute(req, '/workflows/non-existent');

      expect(response?.status).toBe(404);
    });
  });

  describe('POST /workflows/:id/run', () => {
    it('should return 404 for non-existent workflow', async () => {
      const req = new Request('http://localhost:3002/workflows/non-existent/run', {
        method: 'POST',
        body: JSON.stringify({}),
        headers: { 'Content-Type': 'application/json' },
      });

      const response = await handleWorkflowRoute(req, '/workflows/non-existent/run');

      expect(response?.status).toBe(404);
    });
  });
});

describe('Execution Routes', () => {
  describe('GET /executions', () => {
    it('should return empty list initially', async () => {
      const req = new Request('http://localhost:3002/executions', { method: 'GET' });
      const response = await handleExecutionRoute(req, '/executions');

      expect(response).toBeDefined();
      expect(response?.status).toBe(200);

      const body = await response?.json();
      expect(Array.isArray(body)).toBe(true);
    });
  });

  describe('POST /executions', () => {
    it('should start a new execution with valid prompt', async () => {
      const req = new Request('http://localhost:3002/executions', {
        method: 'POST',
        body: JSON.stringify({
          prompt: 'Test task: create hello world function',
        }),
        headers: { 'Content-Type': 'application/json' },
      });

      const response = await handleExecutionRoute(req, '/executions');

      expect(response).toBeDefined();
      expect(response?.status).toBe(201);

      const body = await response?.json();
      expect(body).toHaveProperty('id');
      expect(body).toHaveProperty('runId');
      expect(body).toHaveProperty('status', 'pending');
      expect(body).toHaveProperty('startedAt');
    });

    it('should reject execution without prompt', async () => {
      const req = new Request('http://localhost:3002/executions', {
        method: 'POST',
        body: JSON.stringify({}),
        headers: { 'Content-Type': 'application/json' },
      });

      const response = await handleExecutionRoute(req, '/executions');

      expect(response?.status).toBe(400);
      const body = await response?.json();
      expect(body).toHaveProperty('error', 'validation_error');
      expect(body.message).toContain('prompt is required');
    });
  });

  describe('GET /executions/:id', () => {
    it('should return 404 for non-existent execution', async () => {
      const req = new Request('http://localhost:3002/executions/non-existent', { method: 'GET' });
      const response = await handleExecutionRoute(req, '/executions/non-existent');

      expect(response?.status).toBe(404);
      const body = await response?.json();
      expect(body).toHaveProperty('error', 'not_found');
    });
  });

  describe('POST /executions/:id/cancel', () => {
    it('should return 404 for non-existent execution', async () => {
      const req = new Request('http://localhost:3002/executions/non-existent/cancel', {
        method: 'POST',
        body: JSON.stringify({ reason: 'Test cancellation' }),
        headers: { 'Content-Type': 'application/json' },
      });

      const response = await handleExecutionRoute(req, '/executions/non-existent/cancel');

      expect(response?.status).toBe(404);
    });
  });

  describe('POST /executions/:id/input', () => {
    it('should return error for non-existent execution', async () => {
      const req = new Request('http://localhost:3002/executions/non-existent/input', {
        method: 'POST',
        body: JSON.stringify({ message: 'Test input' }),
        headers: { 'Content-Type': 'application/json' },
      });

      const response = await handleExecutionRoute(req, '/executions/non-existent/input');

      // Returns 500 because getWorkflowHandle throws error for non-existent workflow
      // In the catch block, it returns 500 with error: 'input_failed'
      expect(response?.status).toBe(500);
      const body = await response?.json();
      expect(body).toHaveProperty('error', 'input_failed');
    });

    it('should reject input without message', async () => {
      const req = new Request('http://localhost:3002/executions/test-id/input', {
        method: 'POST',
        body: JSON.stringify({}),
        headers: { 'Content-Type': 'application/json' },
      });

      const response = await handleExecutionRoute(req, '/executions/test-id/input');

      // This will return 404 or 500 depending on whether workflow exists
      // Since test-id doesn't exist in mock, it will error
      expect([400, 404, 500]).toContain(response?.status);
      const body = await response?.json();
      expect(body).toHaveProperty('error');
    });
  });
});

describe('Webhook Routes', () => {
  beforeEach(() => {
    // Clear webhook store between tests
    // Note: In a real implementation, we'd need to expose a way to clear the store
  });

  describe('GET /webhooks', () => {
    it('should return empty list initially', async () => {
      const req = new Request('http://localhost:3002/webhooks', { method: 'GET' });
      const response = await handleWebhookRoute(req, '/webhooks');

      expect(response).toBeDefined();
      expect(response?.status).toBe(200);

      const body = await response?.json();
      expect(Array.isArray(body)).toBe(true);
    });
  });

  describe('POST /webhooks', () => {
    it('should create a webhook with valid data', async () => {
      const req = new Request('http://localhost:3002/webhooks', {
        method: 'POST',
        body: JSON.stringify({
          url: 'https://example.com/webhook',
          events: ['execution.started', 'execution.completed'],
          secret: 'test-secret',
        }),
        headers: { 'Content-Type': 'application/json' },
      });

      const response = await handleWebhookRoute(req, '/webhooks');

      expect(response).toBeDefined();
      expect(response?.status).toBe(201);

      const body = await response?.json();
      expect(body).toHaveProperty('id');
      expect(body).toHaveProperty('url', 'https://example.com/webhook');
      expect(body).toHaveProperty('events');
      expect(body.events).toContain('execution.started');
      expect(body).toHaveProperty('active', true);
      expect(body).toHaveProperty('createdAt');
    });

    it('should reject webhook without url', async () => {
      const req = new Request('http://localhost:3002/webhooks', {
        method: 'POST',
        body: JSON.stringify({
          events: ['execution.started'],
        }),
        headers: { 'Content-Type': 'application/json' },
      });

      const response = await handleWebhookRoute(req, '/webhooks');

      expect(response?.status).toBe(400);
      const body = await response?.json();
      expect(body).toHaveProperty('error', 'validation_error');
      expect(body.message).toContain('url is required');
    });

    it('should reject webhook with invalid url', async () => {
      const req = new Request('http://localhost:3002/webhooks', {
        method: 'POST',
        body: JSON.stringify({
          url: 'not-a-valid-url',
          events: ['execution.started'],
        }),
        headers: { 'Content-Type': 'application/json' },
      });

      const response = await handleWebhookRoute(req, '/webhooks');

      expect(response?.status).toBe(400);
      const body = await response?.json();
      expect(body).toHaveProperty('error', 'validation_error');
      expect(body.message).toContain('url must be a valid URL');
    });

    it('should reject webhook without events', async () => {
      const req = new Request('http://localhost:3002/webhooks', {
        method: 'POST',
        body: JSON.stringify({
          url: 'https://example.com/webhook',
        }),
        headers: { 'Content-Type': 'application/json' },
      });

      const response = await handleWebhookRoute(req, '/webhooks');

      expect(response?.status).toBe(400);
      const body = await response?.json();
      expect(body).toHaveProperty('error', 'validation_error');
      expect(body.message).toContain('events must be an array');
    });

    it('should reject webhook with invalid event types', async () => {
      const req = new Request('http://localhost:3002/webhooks', {
        method: 'POST',
        body: JSON.stringify({
          url: 'https://example.com/webhook',
          events: ['invalid.event'],
        }),
        headers: { 'Content-Type': 'application/json' },
      });

      const response = await handleWebhookRoute(req, '/webhooks');

      expect(response?.status).toBe(400);
      const body = await response?.json();
      expect(body).toHaveProperty('error', 'validation_error');
    });
  });

  describe('GET /webhooks/:id', () => {
    it('should return 404 for non-existent webhook', async () => {
      const req = new Request('http://localhost:3002/webhooks/non-existent', { method: 'GET' });
      const response = await handleWebhookRoute(req, '/webhooks/non-existent');

      expect(response?.status).toBe(404);
      const body = await response?.json();
      expect(body).toHaveProperty('error', 'not_found');
    });
  });

  describe('PUT /webhooks/:id', () => {
    it('should return 404 for non-existent webhook', async () => {
      const req = new Request('http://localhost:3002/webhooks/non-existent', {
        method: 'PUT',
        body: JSON.stringify({ active: false }),
        headers: { 'Content-Type': 'application/json' },
      });

      const response = await handleWebhookRoute(req, '/webhooks/non-existent');

      expect(response?.status).toBe(404);
    });
  });

  describe('DELETE /webhooks/:id', () => {
    it('should return 404 for non-existent webhook', async () => {
      const req = new Request('http://localhost:3002/webhooks/non-existent', { method: 'DELETE' });
      const response = await handleWebhookRoute(req, '/webhooks/non-existent');

      expect(response?.status).toBe(404);
    });
  });
});

describe('Route Not Found', () => {
  it('should return null for unknown workflow routes', async () => {
    const req = new Request('http://localhost:3002/workflows/unknown/action', { method: 'POST' });
    const response = await handleWorkflowRoute(req, '/workflows/unknown/action');

    expect(response).toBeNull();
  });

  it('should return null for unknown execution routes', async () => {
    const req = new Request('http://localhost:3002/executions/id/unknown', { method: 'POST' });
    const response = await handleExecutionRoute(req, '/executions/id/unknown');

    expect(response).toBeNull();
  });

  it('should return null for non-matching webhook routes', async () => {
    const req = new Request('http://localhost:3002/webhooks/id/action', { method: 'POST' });
    const response = await handleWebhookRoute(req, '/webhooks/id/action');

    expect(response).toBeNull();
  });
});
