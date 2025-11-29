/**
 * Workflow Routes
 *
 * REST endpoints for managing workflow definitions.
 * Includes DSL validation and execution.
 */
import { parseWorkflow, compileWorkflow, executeWorkflow } from '../dsl';
import type { CreateWorkflowRequest, WorkflowDefinition } from '../types';

// In-memory storage (TODO: add database persistence)
const workflowStore = new Map<string, WorkflowDefinition>();

function jsonResponse(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

function generateWorkflowId(): string {
  const chars = 'abcdefghijklmnopqrstuvwxyz0123456789';
  let result = 'wf-';
  for (let i = 0; i < 8; i++) {
    // eslint-disable-next-line sonarjs/pseudo-random -- Not security critical
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

function handleListWorkflows(): Response {
  const list = Array.from(workflowStore.values()).sort(
    (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
  );
  return jsonResponse(list);
}

async function handleCreateWorkflow(req: Request): Promise<Response> {
  const body = (await req.json()) as CreateWorkflowRequest;

  if (!body.name || !body.yaml) {
    return jsonResponse({ error: 'validation_error', message: 'name and yaml are required' }, 400);
  }

  // Validate DSL
  try {
    parseWorkflow(body.yaml);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Invalid workflow definition';
    return jsonResponse({ error: 'validation_error', message }, 400);
  }

  const id = generateWorkflowId();
  const now = new Date().toISOString();

  const workflow: WorkflowDefinition = {
    id,
    name: body.name,
    description: body.description,
    yaml: body.yaml,
    createdAt: now,
    updatedAt: now,
  };

  workflowStore.set(id, workflow);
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

  const body = (await req.json()) as Partial<CreateWorkflowRequest>;

  // Validate DSL if yaml is being updated
  if (body.yaml) {
    try {
      parseWorkflow(body.yaml);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Invalid workflow definition';
      return jsonResponse({ error: 'validation_error', message }, 400);
    }
  }

  const updated: WorkflowDefinition = {
    ...existing,
    name: body.name ?? existing.name,
    description: body.description ?? existing.description,
    yaml: body.yaml ?? existing.yaml,
    updatedAt: new Date().toISOString(),
  };

  workflowStore.set(id, updated);
  return jsonResponse(updated);
}

function handleDeleteWorkflow(id: string): Response {
  const existed = workflowStore.delete(id);
  if (!existed) {
    return jsonResponse({ error: 'not_found', message: 'Workflow not found' }, 404);
  }
  return jsonResponse({ success: true });
}

async function handleValidateWorkflow(req: Request): Promise<Response> {
  const body = (await req.json()) as { yaml: string };

  if (!body.yaml) {
    return jsonResponse({ error: 'validation_error', message: 'yaml is required' }, 400);
  }

  try {
    const parsed = parseWorkflow(body.yaml);
    const compiled = compileWorkflow(parsed);
    return jsonResponse({ valid: true, workflow: compiled });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Invalid workflow definition';
    return jsonResponse({ valid: false, error: message });
  }
}

async function handleRunWorkflow(id: string, req: Request): Promise<Response> {
  const workflow = workflowStore.get(id);
  if (!workflow) {
    return jsonResponse({ error: 'not_found', message: 'Workflow not found' }, 404);
  }

  const body = (await req.json().catch(() => ({}))) as { input?: Record<string, unknown> };

  try {
    // Parse and compile the workflow
    const parsed = parseWorkflow(workflow.yaml);
    const compiled = compileWorkflow(parsed);

    // Execute the workflow
    const result = await executeWorkflow(compiled, body.input);

    return jsonResponse(
      {
        success: true,
        executionId: result.executionId,
        taskWorkflows: result.taskWorkflows,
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
 * Handle workflow routes.
 */
// eslint-disable-next-line sonarjs/cognitive-complexity -- Router pattern requires multiple path checks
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

  // Match /workflows/:id(/:action)?
  const match = /^\/workflows\/([^/]+)(\/.*)?$/.exec(path);
  if (!match) return null;

  const id = match[1];
  const action = match[2];

  if (!action) {
    return handleWorkflowById(id, method, req);
  }

  if (action === '/run' && method === 'POST') {
    return handleRunWorkflow(id, req);
  }

  return null;
}
