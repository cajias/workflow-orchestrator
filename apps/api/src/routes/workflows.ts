/**
 * Workflow Routes
 *
 * REST endpoints for managing workflow definitions.
 * Workflows are executed via Zigflow (CNCF Serverless Workflow spec).
 *
 * Workflow YAML files are stored:
 *   - In-memory for API CRUD operations
 *   - In ./workflows/ directory for Zigflow to pick up
 */
import { writeFile, unlink, mkdir } from 'fs/promises';
import { resolve, normalize } from 'path';

import { parse as parseYaml } from 'yaml';

import {
  CreateWorkflowSchema,
  UpdateWorkflowSchema,
  RunWorkflowSchema,
  validateRequest,
} from '../schemas';
import { startWorkflow } from '../temporal-client';
import type { WorkflowDefinition } from '../types';
import { generateWorkflowId, jsonResponse } from '../utils';

// Zigflow task queue (matches namespace in YAML)
const ZIGFLOW_TASK_QUEUE = 'zigflow';

// Directory where Zigflow reads workflow definitions
const WORKFLOWS_DIR = process.env['WORKFLOWS_DIR'] ?? '/workflows';

// In-memory storage (data resets on restart)
const workflowStore = new Map<string, WorkflowDefinition>();

/**
 * Validate workflow YAML syntax and extract workflow name.
 * Returns the workflow type name from the document.name field.
 */
function validateWorkflowYaml(
  yaml: string
): { valid: true; workflowType: string } | { valid: false; error: string } {
  try {
    const doc = parseYaml(yaml) as {
      document?: { name?: string; namespace?: string; dsl?: string };
      do?: unknown[];
    };

    if (!doc.document) {
      return { valid: false, error: 'Missing "document" section' };
    }

    if (!doc.document.dsl) {
      return { valid: false, error: 'Missing "document.dsl" version' };
    }

    if (!doc.document.name) {
      return { valid: false, error: 'Missing "document.name" (workflow type)' };
    }

    if (!doc.do || !Array.isArray(doc.do)) {
      return { valid: false, error: 'Missing "do" section (workflow steps)' };
    }

    return { valid: true, workflowType: doc.document.name };
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Invalid YAML syntax';
    return { valid: false, error: message };
  }
}

/**
 * Validate that the workflow file path is safe.
 * Ensures the resolved path is within WORKFLOWS_DIR to prevent path traversal.
 */
function validateWorkflowPath(id: string): string | null {
  // Only allow alphanumeric characters, hyphens, and underscores in workflow IDs
  if (!/^[\w-]+$/.test(id)) {
    return null;
  }

  const resolvedDir = resolve(WORKFLOWS_DIR);
  const resolvedPath = resolve(WORKFLOWS_DIR, `${id}.yaml`);
  const normalizedPath = normalize(resolvedPath);

  // Ensure the resolved path is within WORKFLOWS_DIR
  if (!normalizedPath.startsWith(resolvedDir + '/') && normalizedPath !== resolvedDir) {
    return null;
  }

  return resolvedPath;
}

/**
 * Write workflow YAML to Zigflow directory for hot-reload.
 */
async function writeWorkflowFile(id: string, yaml: string): Promise<void> {
  try {
    const filePath = validateWorkflowPath(id);
    if (!filePath) {
      return; // Invalid path, skip silently
    }

    // Path has been validated to be within WORKFLOWS_DIR
    // eslint-disable-next-line security/detect-non-literal-fs-filename -- Path validated by validateWorkflowPath
    await mkdir(WORKFLOWS_DIR, { recursive: true });
    // eslint-disable-next-line security/detect-non-literal-fs-filename -- Path validated by validateWorkflowPath
    await writeFile(filePath, yaml, 'utf-8');
  } catch {
    // Ignore errors - Zigflow may not be running in dev mode
  }
}

/**
 * Delete workflow YAML from Zigflow directory.
 */
async function deleteWorkflowFile(id: string): Promise<void> {
  try {
    const filePath = validateWorkflowPath(id);
    if (!filePath) {
      return; // Invalid path, skip silently
    }

    // Path has been validated to be within WORKFLOWS_DIR
    // eslint-disable-next-line security/detect-non-literal-fs-filename -- Path validated by validateWorkflowPath
    await unlink(filePath);
  } catch {
    // Ignore errors
  }
}

function handleListWorkflows(): Response {
  const list = Array.from(workflowStore.values()).sort(
    (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
  );
  return jsonResponse(list);
}

async function handleCreateWorkflow(req: Request): Promise<Response> {
  const result = validateRequest(CreateWorkflowSchema, await req.json());
  if (!result.success) {
    return jsonResponse({ error: 'validation_error', message: result.error }, 400);
  }
  const body = result.data;

  // Validate YAML structure
  const validation = validateWorkflowYaml(body.yaml);
  if (!validation.valid) {
    return jsonResponse({ error: 'validation_error', message: validation.error }, 400);
  }

  const id = generateWorkflowId();
  const now = new Date().toISOString();

  const workflow: WorkflowDefinition = {
    id,
    name: body.name,
    description: body.description,
    yaml: body.yaml,
    workflowType: validation.workflowType,
    createdAt: now,
    updatedAt: now,
  };

  workflowStore.set(id, workflow);

  // Write to Zigflow directory
  await writeWorkflowFile(id, body.yaml);

  return jsonResponse(workflow, 201);
}

function handleGetWorkflow(id: string): Response {
  const workflow = workflowStore.get(id);
  if (!workflow) {
    return jsonResponse({ error: 'not_found', message: 'Workflow not found' }, 404);
  }
  return jsonResponse(workflow);
}

async function handleUpdateWorkflow(id: string, req: Request): Promise<Response> {
  const existing = workflowStore.get(id);
  if (!existing) {
    return jsonResponse({ error: 'not_found', message: 'Workflow not found' }, 404);
  }

  const result = validateRequest(UpdateWorkflowSchema, await req.json());
  if (!result.success) {
    return jsonResponse({ error: 'validation_error', message: result.error }, 400);
  }
  const body = result.data;

  // Validate YAML if being updated
  let workflowType = existing.workflowType;
  if (body.yaml) {
    const validation = validateWorkflowYaml(body.yaml);
    if (!validation.valid) {
      return jsonResponse({ error: 'validation_error', message: validation.error }, 400);
    }
    workflowType = validation.workflowType;
  }

  const updated: WorkflowDefinition = {
    ...existing,
    name: body.name ?? existing.name,
    description: body.description ?? existing.description,
    yaml: body.yaml ?? existing.yaml,
    workflowType,
    updatedAt: new Date().toISOString(),
  };

  workflowStore.set(id, updated);

  // Update Zigflow file
  await writeWorkflowFile(id, updated.yaml);

  return jsonResponse(updated);
}

async function handleDeleteWorkflow(id: string): Promise<Response> {
  const existed = workflowStore.delete(id);
  if (!existed) {
    return jsonResponse({ error: 'not_found', message: 'Workflow not found' }, 404);
  }

  // Remove from Zigflow directory
  await deleteWorkflowFile(id);

  return jsonResponse({ success: true });
}

async function handleValidateWorkflow(req: Request): Promise<Response> {
  const body = (await req.json()) as { yaml: string };

  if (!body.yaml) {
    return jsonResponse({ error: 'validation_error', message: 'yaml is required' }, 400);
  }

  const validation = validateWorkflowYaml(body.yaml);
  if (!validation.valid) {
    return jsonResponse({ valid: false, error: validation.error });
  }

  return jsonResponse({ valid: true, workflowType: validation.workflowType });
}

async function handleRunWorkflow(id: string, req: Request): Promise<Response> {
  const workflow = workflowStore.get(id);
  if (!workflow) {
    return jsonResponse({ error: 'not_found', message: 'Workflow not found' }, 404);
  }

  const result = validateRequest(RunWorkflowSchema, await req.json().catch(() => ({})));
  if (!result.success) {
    return jsonResponse({ error: 'validation_error', message: result.error }, 400);
  }
  const body = result.data;

  if (!workflow.workflowType) {
    return jsonResponse(
      { error: 'invalid_workflow', message: 'Workflow missing workflowType' },
      400
    );
  }

  try {
    // Generate execution ID
    const executionId = `${id}-${Date.now()}`;

    // Start Zigflow workflow via Temporal
    const workflowResult = await startWorkflow(
      executionId,
      ZIGFLOW_TASK_QUEUE,
      workflow.workflowType,
      [body.input ?? {}]
    );

    return jsonResponse(
      {
        success: true,
        executionId: workflowResult.workflowId,
        runId: workflowResult.runId,
        workflowType: workflow.workflowType,
      },
      201
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Execution failed';
    return jsonResponse({ error: 'execution_error', message }, 500);
  }
}

function handleWorkflowById(
  id: string,
  method: string,
  req: Request
): Promise<Response> | Response | null {
  if (method === 'GET') return handleGetWorkflow(id);
  if (method === 'PUT') return handleUpdateWorkflow(id, req);
  if (method === 'DELETE') return handleDeleteWorkflow(id);
  return null;
}

/**
 * Parse workflow path to extract ID and action.
 * Returns null if path is invalid.
 */
function parseWorkflowPath(path: string): { id: string; action?: string } | null {
  // Use simple parsing to avoid ReDoS
  if (!path.startsWith('/workflows/')) return null;

  const parts = path.substring('/workflows/'.length).split('/');
  if (parts.length === 0 || parts.length > 2) return null;

  const id = parts[0];
  const action = parts[1] ? `/${parts[1]}` : undefined;

  // Validate ID format (alphanumeric, hyphens, underscores only)
  if (!id || !/^[\w-]{1,100}$/.test(id)) return null;

  return { id, action };
}

/**
 * Handle workflow routes.
 */
export async function handleWorkflowRoute(req: Request, path: string): Promise<Response | null> {
  const method = req.method;

  // Collection routes
  if (path === '/workflows') {
    if (method === 'GET') return handleListWorkflows();
    if (method === 'POST') return handleCreateWorkflow(req);
    return null;
  }

  if (path === '/workflows/validate' && method === 'POST') {
    return handleValidateWorkflow(req);
  }

  // Match /workflows/:id or /workflows/:id/action
  const parsed = parseWorkflowPath(path);
  if (!parsed) return null;

  const { id, action } = parsed;

  if (!action) {
    return handleWorkflowById(id, method, req);
  }

  if (action === '/run' && method === 'POST') {
    return handleRunWorkflow(id, req);
  }

  return null;
}
