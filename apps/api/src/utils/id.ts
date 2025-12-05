/**
 * ID Generation Utilities
 *
 * Shared ID generation helpers.
 */

/**
 * Generate a workflow ID (e.g., "wf-abc12345").
 */
export function generateWorkflowId(): string {
  return `wf-${globalThis.crypto.randomUUID().slice(0, 8)}`;
}

/**
 * Generate a webhook ID (e.g., "wh-abc12345").
 */
export function generateWebhookId(): string {
  return `wh-${globalThis.crypto.randomUUID().slice(0, 8)}`;
}

/**
 * Generate a random suffix for execution IDs.
 */
export function generateRandomSuffix(): string {
  return globalThis.crypto.randomUUID().slice(0, 6);
}

/**
 * Generate a payload/event ID (e.g., "evt-1234567890-abc123").
 */
export function generatePayloadId(): string {
  return `evt-${Date.now()}-${globalThis.crypto.randomUUID().slice(0, 8)}`;
}
