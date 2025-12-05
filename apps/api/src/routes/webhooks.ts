/**
 * Webhook Routes
 *
 * REST endpoints for managing webhook registrations.
 * Webhooks are called when workflow execution events occur.
 */
import { createChildLogger } from '../logger';
import type {
  ExecutionStatus,
  WebhookEventType,
  WebhookPayload,
  WebhookRegistration,
} from '../types';
import { CreateWebhookSchema, UpdateWebhookSchema, validateRequest } from '../schemas';
import { generatePayloadId, generateWebhookId, jsonResponse } from '../utils';

const logger = createChildLogger('webhooks');

// In-memory storage (data resets on restart)
const webhookStore = new Map<string, WebhookRegistration>();

/**
 * Clear webhook store (for testing)
 */
export function clearWebhookStore(): void {
  webhookStore.clear();
}

function handleListWebhooks(): Response {
  const list = Array.from(webhookStore.values()).sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
  return jsonResponse(list);
}

async function handleCreateWebhook(req: Request): Promise<Response> {
  const result = validateRequest(CreateWebhookSchema, await req.json());
  if (!result.success) {
    return jsonResponse({ error: 'validation_error', message: result.error }, 400);
  }
  const body = result.data;

  const id = generateWebhookId();
  const webhook: WebhookRegistration = {
    id,
    url: body.url,
    events: body.events,
    secret: body.secret,
    createdAt: new Date().toISOString(),
    active: true,
  };

  webhookStore.set(id, webhook);
  return jsonResponse(webhook, 201);
}

function handleGetWebhook(id: string): Response {
  const webhook = webhookStore.get(id);
  if (!webhook) {
    return jsonResponse({ error: 'not_found', message: 'Webhook not found' }, 404);
  }
  return jsonResponse(webhook);
}

function handleDeleteWebhook(id: string): Response {
  const existed = webhookStore.delete(id);
  if (!existed) {
    return jsonResponse({ error: 'not_found', message: 'Webhook not found' }, 404);
  }
  return jsonResponse({ success: true });
}

async function handleUpdateWebhook(id: string, req: Request): Promise<Response> {
  const existing = webhookStore.get(id);
  if (!existing) {
    return jsonResponse({ error: 'not_found', message: 'Webhook not found' }, 404);
  }

  const result = validateRequest(UpdateWebhookSchema, await req.json());
  if (!result.success) {
    return jsonResponse({ error: 'validation_error', message: result.error }, 400);
  }
  const body = result.data;

  const updated: WebhookRegistration = {
    ...existing,
    url: body.url ?? existing.url,
    events: body.events ?? existing.events,
    secret: body.secret ?? existing.secret,
    active: body.active ?? existing.active,
  };

  webhookStore.set(id, updated);
  return jsonResponse(updated);
}

/**
 * Handle webhook routes.
 */
export async function handleWebhookRoute(req: Request, path: string): Promise<Response | null> {
  const method = req.method;

  if (path === '/webhooks') {
    if (method === 'GET') return handleListWebhooks();
    if (method === 'POST') return handleCreateWebhook(req);
    return null;
  }

  const match = /^\/webhooks\/([^/]+)$/.exec(path);
  if (!match) return null;

  const id = match[1];

  if (method === 'GET') return handleGetWebhook(id);
  if (method === 'PUT') return handleUpdateWebhook(id, req);
  if (method === 'DELETE') return handleDeleteWebhook(id);

  return null;
}

/**
 * Compute HMAC signature for webhook payload.
 */
async function computeSignature(payload: string, secret: string): Promise<string> {
  const encoder = new TextEncoder();
  // eslint-disable-next-line no-undef -- Bun global
  const key = await crypto.subtle.importKey(
    'raw',
    encoder.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  // eslint-disable-next-line no-undef -- Bun global
  const signature = await crypto.subtle.sign('HMAC', key, encoder.encode(payload));
  return Buffer.from(signature).toString('base64');
}

/**
 * Send a single webhook request.
 */
async function sendWebhookRequest(
  webhook: WebhookRegistration,
  payload: WebhookPayload
): Promise<void> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };

  const body = JSON.stringify(payload);

  if (webhook.secret) {
    headers['X-Webhook-Signature'] = await computeSignature(body, webhook.secret);
  }

  // eslint-disable-next-line no-undef -- Bun global
  await fetch(webhook.url, { method: 'POST', headers, body });
}

/**
 * Dispatch webhook for an execution event.
 * Calls all registered webhooks that subscribe to this event type.
 */
export async function dispatchWebhook(
  event: WebhookEventType,
  executionId: string,
  workflowId: string,
  status: ExecutionStatus,
  error?: string,
  output?: Record<string, unknown>
): Promise<void> {
  const payload: WebhookPayload = {
    id: generatePayloadId(),
    event,
    timestamp: new Date().toISOString(),
    data: { executionId, workflowId, status, error, output },
  };

  const webhooks = Array.from(webhookStore.values()).filter(
    (wh) => wh.active && wh.events.includes(event)
  );

  const dispatchPromises = webhooks.map(async (webhook) => {
    try {
      await sendWebhookRequest(webhook, payload);
    } catch (err) {
      logger.error(
        { err, webhookId: webhook.id, webhookUrl: webhook.url, event },
        'Failed to dispatch webhook'
      );
    }
  });

  await Promise.allSettled(dispatchPromises);
}
