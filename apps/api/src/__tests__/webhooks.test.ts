/**
 * Webhook Integration Tests
 *
 * Tests webhook dispatch logic, HMAC signatures, and event filtering.
 */
import { describe, it, expect, beforeEach, vi } from 'vitest';

import { dispatchWebhook, handleWebhookRoute, clearWebhookStore } from '../routes/webhooks';
import type { WebhookEventType } from '../types';

// Mock global fetch
const mockFetch = vi.fn();
globalThis.fetch = mockFetch;

describe('Webhook Dispatch', () => {
  beforeEach(() => {
    clearWebhookStore();
    mockFetch.mockClear();
    mockFetch.mockResolvedValue(
      new Response(null, { status: 200, headers: { 'Content-Type': 'application/json' } })
    );
  });

  it('should not dispatch when no webhooks are registered', async () => {
    await dispatchWebhook('execution.started', 'exec-1', 'wf-1', 'running');

    expect(mockFetch).not.toHaveBeenCalled();
  });

  it('should dispatch to matching webhooks', async () => {
    // Create a webhook that subscribes to execution.started
    const createReq = new Request('http://localhost:3002/webhooks', {
      method: 'POST',
      body: JSON.stringify({
        url: 'https://example.com/webhook',
        events: ['execution.started', 'execution.completed'],
      }),
      headers: { 'Content-Type': 'application/json' },
    });

    const createResponse = await handleWebhookRoute(createReq, '/webhooks');
    expect(createResponse?.status).toBe(201);

    // Dispatch an event
    await dispatchWebhook('execution.started', 'exec-123', 'wf-123', 'running');

    // Verify fetch was called
    expect(mockFetch).toHaveBeenCalledTimes(1);
    expect(mockFetch).toHaveBeenCalledWith(
      'https://example.com/webhook',
      expect.objectContaining({
        method: 'POST',
        headers: expect.objectContaining({
          'Content-Type': 'application/json',
        }),
      })
    );

    // Verify payload structure
    const callArgs = mockFetch.mock.calls[0];
    const body = JSON.parse(callArgs[1].body);

    expect(body).toHaveProperty('id');
    expect(body).toHaveProperty('event', 'execution.started');
    expect(body).toHaveProperty('timestamp');
    expect(body).toHaveProperty('data');
    expect(body.data).toEqual({
      executionId: 'exec-123',
      workflowId: 'wf-123',
      status: 'running',
      error: undefined,
      output: undefined,
    });
  });

  it('should not dispatch to webhooks not subscribed to event', async () => {
    // Create a webhook that only subscribes to execution.completed
    const createReq = new Request('http://localhost:3002/webhooks', {
      method: 'POST',
      body: JSON.stringify({
        url: 'https://example.com/webhook',
        events: ['execution.completed'],
      }),
      headers: { 'Content-Type': 'application/json' },
    });

    await handleWebhookRoute(createReq, '/webhooks');

    // Dispatch a different event
    await dispatchWebhook('execution.started', 'exec-456', 'wf-456', 'running');

    // Verify fetch was not called
    expect(mockFetch).not.toHaveBeenCalled();
  });

  it('should not dispatch to inactive webhooks', async () => {
    // Create a webhook
    const createReq = new Request('http://localhost:3002/webhooks', {
      method: 'POST',
      body: JSON.stringify({
        url: 'https://example.com/webhook',
        events: ['execution.started'],
      }),
      headers: { 'Content-Type': 'application/json' },
    });

    const createResponse = await handleWebhookRoute(createReq, '/webhooks');
    const webhook = await createResponse?.json();

    // Deactivate the webhook
    const updateReq = new Request(`http://localhost:3002/webhooks/${webhook.id}`, {
      method: 'PUT',
      body: JSON.stringify({ active: false }),
      headers: { 'Content-Type': 'application/json' },
    });

    await handleWebhookRoute(updateReq, `/webhooks/${webhook.id}`);

    // Dispatch an event
    await dispatchWebhook('execution.started', 'exec-789', 'wf-789', 'running');

    // Verify fetch was not called
    expect(mockFetch).not.toHaveBeenCalled();
  });

  it('should include HMAC signature when secret is provided', async () => {
    // Create a webhook with secret
    const createReq = new Request('http://localhost:3002/webhooks', {
      method: 'POST',
      body: JSON.stringify({
        url: 'https://example.com/webhook',
        events: ['execution.completed'],
        secret: 'my-secret-key',
      }),
      headers: { 'Content-Type': 'application/json' },
    });

    await handleWebhookRoute(createReq, '/webhooks');

    // Dispatch an event
    await dispatchWebhook('execution.completed', 'exec-999', 'wf-999', 'completed');

    // Verify signature header was included
    expect(mockFetch).toHaveBeenCalledTimes(1);
    const callArgs = mockFetch.mock.calls[0];
    const headers = callArgs[1].headers;

    expect(headers).toHaveProperty('X-Webhook-Signature');
    expect(typeof headers['X-Webhook-Signature']).toBe('string');
    expect(headers['X-Webhook-Signature'].length).toBeGreaterThan(0);
  });

  it('should dispatch to multiple matching webhooks', async () => {
    // Create first webhook
    const req1 = new Request('http://localhost:3002/webhooks', {
      method: 'POST',
      body: JSON.stringify({
        url: 'https://webhook1.example.com',
        events: ['execution.failed'],
      }),
      headers: { 'Content-Type': 'application/json' },
    });
    await handleWebhookRoute(req1, '/webhooks');

    // Create second webhook
    const req2 = new Request('http://localhost:3002/webhooks', {
      method: 'POST',
      body: JSON.stringify({
        url: 'https://webhook2.example.com',
        events: ['execution.failed', 'execution.cancelled'],
      }),
      headers: { 'Content-Type': 'application/json' },
    });
    await handleWebhookRoute(req2, '/webhooks');

    // Dispatch an event
    await dispatchWebhook('execution.failed', 'exec-error', 'wf-error', 'failed', 'Test error');

    // Verify both webhooks were called
    expect(mockFetch).toHaveBeenCalledTimes(2);

    const urls = mockFetch.mock.calls.map((call) => call[0]);
    expect(urls).toContain('https://webhook1.example.com');
    expect(urls).toContain('https://webhook2.example.com');
  });

  it('should include error in payload when provided', async () => {
    const createReq = new Request('http://localhost:3002/webhooks', {
      method: 'POST',
      body: JSON.stringify({
        url: 'https://example.com/webhook',
        events: ['execution.failed'],
      }),
      headers: { 'Content-Type': 'application/json' },
    });

    await handleWebhookRoute(createReq, '/webhooks');

    await dispatchWebhook(
      'execution.failed',
      'exec-fail',
      'wf-fail',
      'failed',
      'Connection timeout'
    );

    const callArgs = mockFetch.mock.calls[0];
    const body = JSON.parse(callArgs[1].body);

    expect(body.data.error).toBe('Connection timeout');
  });

  it('should include output in payload when provided', async () => {
    const createReq = new Request('http://localhost:3002/webhooks', {
      method: 'POST',
      body: JSON.stringify({
        url: 'https://example.com/webhook',
        events: ['execution.completed'],
      }),
      headers: { 'Content-Type': 'application/json' },
    });

    await handleWebhookRoute(createReq, '/webhooks');

    const output = { result: 'success', filesCreated: 3 };
    await dispatchWebhook(
      'execution.completed',
      'exec-success',
      'wf-success',
      'completed',
      undefined,
      output
    );

    const callArgs = mockFetch.mock.calls[0];
    const body = JSON.parse(callArgs[1].body);

    expect(body.data.output).toEqual(output);
  });

  it('should handle webhook dispatch failures gracefully', async () => {
    // Mock fetch to fail
    mockFetch.mockRejectedValueOnce(new Error('Network error'));

    const createReq = new Request('http://localhost:3002/webhooks', {
      method: 'POST',
      body: JSON.stringify({
        url: 'https://example.com/webhook',
        events: ['execution.started'],
      }),
      headers: { 'Content-Type': 'application/json' },
    });

    await handleWebhookRoute(createReq, '/webhooks');

    // Should not throw
    await expect(
      dispatchWebhook('execution.started', 'exec-err', 'wf-err', 'running')
    ).resolves.toBeUndefined();
  });
});

describe('Webhook CRUD Operations', () => {
  beforeEach(() => {
    clearWebhookStore();
  });

  it('should create, retrieve, update, and delete webhook', async () => {
    // Create
    const createReq = new Request('http://localhost:3002/webhooks', {
      method: 'POST',
      body: JSON.stringify({
        url: 'https://test.example.com',
        events: ['execution.started'],
        secret: 'test-secret',
      }),
      headers: { 'Content-Type': 'application/json' },
    });

    const createRes = await handleWebhookRoute(createReq, '/webhooks');
    expect(createRes?.status).toBe(201);
    const created = await createRes?.json();
    expect(created).toHaveProperty('id');
    const webhookId = created.id;

    // Retrieve
    const getReq = new Request(`http://localhost:3002/webhooks/${webhookId}`, { method: 'GET' });
    const getRes = await handleWebhookRoute(getReq, `/webhooks/${webhookId}`);
    expect(getRes?.status).toBe(200);
    const retrieved = await getRes?.json();
    expect(retrieved.url).toBe('https://test.example.com');

    // Update
    const updateReq = new Request(`http://localhost:3002/webhooks/${webhookId}`, {
      method: 'PUT',
      body: JSON.stringify({
        url: 'https://updated.example.com',
        active: false,
      }),
      headers: { 'Content-Type': 'application/json' },
    });
    const updateRes = await handleWebhookRoute(updateReq, `/webhooks/${webhookId}`);
    expect(updateRes?.status).toBe(200);
    const updated = await updateRes?.json();
    expect(updated.url).toBe('https://updated.example.com');
    expect(updated.active).toBe(false);

    // Delete
    const deleteReq = new Request(`http://localhost:3002/webhooks/${webhookId}`, {
      method: 'DELETE',
    });
    const deleteRes = await handleWebhookRoute(deleteReq, `/webhooks/${webhookId}`);
    expect(deleteRes?.status).toBe(200);

    // Verify deleted
    const getDeletedReq = new Request(`http://localhost:3002/webhooks/${webhookId}`, {
      method: 'GET',
    });
    const getDeletedRes = await handleWebhookRoute(getDeletedReq, `/webhooks/${webhookId}`);
    expect(getDeletedRes?.status).toBe(404);
  });
});

describe('Webhook Event Types', () => {
  beforeEach(() => {
    clearWebhookStore();
  });

  const validEvents: WebhookEventType[] = [
    'execution.started',
    'execution.completed',
    'execution.failed',
    'execution.cancelled',
  ];

  validEvents.forEach((event) => {
    it(`should accept valid event type: ${event}`, async () => {
      const req = new Request('http://localhost:3002/webhooks', {
        method: 'POST',
        body: JSON.stringify({
          url: 'https://example.com/webhook',
          events: [event],
        }),
        headers: { 'Content-Type': 'application/json' },
      });

      const response = await handleWebhookRoute(req, '/webhooks');
      expect(response?.status).toBe(201);
    });
  });

  it('should accept multiple valid event types', async () => {
    const req = new Request('http://localhost:3002/webhooks', {
      method: 'POST',
      body: JSON.stringify({
        url: 'https://example.com/webhook',
        events: validEvents,
      }),
      headers: { 'Content-Type': 'application/json' },
    });

    const response = await handleWebhookRoute(req, '/webhooks');
    expect(response?.status).toBe(201);

    const webhook = await response?.json();
    expect(webhook.events).toHaveLength(4);
  });
});

describe('Webhook List Operation', () => {
  beforeEach(() => {
    clearWebhookStore();
  });

  it('should list all webhooks sorted by creation date', async () => {
    // Create multiple webhooks
    for (let i = 1; i <= 3; i++) {
      const req = new Request('http://localhost:3002/webhooks', {
        method: 'POST',
        body: JSON.stringify({
          url: `https://webhook${i}.example.com`,
          events: ['execution.started'],
        }),
        headers: { 'Content-Type': 'application/json' },
      });
      await handleWebhookRoute(req, '/webhooks');
      // Small delay to ensure different timestamps
      await new Promise((resolve) => {
        setTimeout(resolve, 10);
      });
    }

    // List all webhooks
    const listReq = new Request('http://localhost:3002/webhooks', { method: 'GET' });
    const listRes = await handleWebhookRoute(listReq, '/webhooks');
    expect(listRes?.status).toBe(200);

    const webhooks = await listRes?.json();
    expect(webhooks.length).toBeGreaterThanOrEqual(3);

    // Verify sorted by createdAt (newest first)
    // Using Array.at() to avoid object injection sink warnings
    for (let i = 1; i < webhooks.length; i++) {
      const prevWebhook = webhooks.at(i - 1);
      const currWebhook = webhooks.at(i);
      if (prevWebhook && currWebhook) {
        const prev = new Date(prevWebhook.createdAt).getTime();
        const curr = new Date(currWebhook.createdAt).getTime();
        expect(prev).toBeGreaterThanOrEqual(curr);
      }
    }
  });
});
