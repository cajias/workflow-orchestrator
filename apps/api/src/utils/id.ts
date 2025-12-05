import { nanoid } from 'nanoid';

/**
 * ID Generation Utilities
 *
 * Shared ID generation helpers using nanoid for cleaner, URL-safe IDs.
 */

/**
 * Generate a workflow ID (e.g., "wf-V1StGXR8_Z5j").
 */
export function generateWorkflowId(): string {
  return `wf-${nanoid(12)}`;
}

/**
 * Generate a webhook ID (e.g., "wh-V1StGXR8_Z5j").
 */
export function generateWebhookId(): string {
  return `wh-${nanoid(12)}`;
}

/**
 * Generate a random suffix for execution IDs.
 */
export function generateRandomSuffix(): string {
  return nanoid(8);
}

/**
 * Generate a payload/event ID (e.g., "evt-1234567890-V1StGXR8_Z5j").
 */
export function generatePayloadId(): string {
  return `evt-${Date.now()}-${nanoid(12)}`;
}
