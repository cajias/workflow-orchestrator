/**
 * Validation Schemas
 *
 * Zod schemas for request validation across the API.
 */
import { z } from 'zod';

// Webhook schemas
export const WebhookEventTypes = z.enum([
  'execution.started',
  'execution.completed',
  'execution.failed',
  'execution.cancelled',
]);

const urlSchema = z
  .string({ required_error: 'url is required' })
  .min(1, 'url is required')
  .refine(
    (val) => {
      try {
        new URL(val);
        return true;
      } catch {
        return false;
      }
    },
    { message: 'url must be a valid URL' }
  );

export const CreateWebhookSchema = z.object({
  url: urlSchema,
  events: z.array(WebhookEventTypes).min(1, 'events must be an array of valid event types'),
  secret: z.string().optional(),
});

export const UpdateWebhookSchema = z.object({
  url: urlSchema.optional(),
  events: z.array(WebhookEventTypes).optional(),
  secret: z.string().optional(),
  active: z.boolean().optional(),
});

// Workflow schemas
export const CreateWorkflowSchema = z.object({
  name: z.string().min(1, 'name is required'),
  description: z.string().optional(),
  yaml: z.string().min(1, 'yaml is required'),
});

export const UpdateWorkflowSchema = z.object({
  name: z.string().optional(),
  description: z.string().optional(),
  yaml: z.string().optional(),
});

export const RunWorkflowSchema = z.object({
  input: z.record(z.unknown()).optional(),
});

// Execution schemas
export const CreateExecutionSchema = z.object({
  prompt: z.string({ required_error: 'prompt is required' }).min(1, 'prompt is required'),
  runtimeUrl: z.string().optional(),
});

export const SendMessageSchema = z.object({
  message: z.string({ required_error: 'message is required' }).min(1, 'message is required'),
});

/**
 * Validation helper function.
 * Returns a discriminated union with success/error states.
 */
export function validateRequest<T>(
  schema: z.ZodSchema<T>,
  data: unknown
): { success: true; data: T } | { success: false; error: string } {
  const result = schema.safeParse(data);
  if (!result.success) {
    // Get first error message from zod issues
    const issues = result.error.issues;
    if (issues && issues.length > 0) {
      const firstIssue = issues[0];

      // Provide custom error messages for missing required fields
      if (firstIssue.code === 'invalid_type' && firstIssue.message.includes('received undefined')) {
        const fieldName = firstIssue.path[0];
        if (fieldName === 'events') {
          return { success: false, error: 'events must be an array of valid event types' };
        }
        return { success: false, error: `${String(fieldName)} is required` };
      }

      return { success: false, error: firstIssue.message };
    }
    // Fallback
    return { success: false, error: 'Validation failed' };
  }
  return { success: true, data: result.data };
}
