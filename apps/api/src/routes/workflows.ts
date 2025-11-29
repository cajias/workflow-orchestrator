/**
 * Workflow Routes
 *
 * REST endpoints for managing workflow definitions.
 * In Phase 4, these will compile Zigflow YAML to Temporal workflows.
 */
import type { CreateWorkflowRequest, WorkflowDefinition } from '../types';

// In-memory storage for now (Phase 4 will add persistence)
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

/**
 * Handle workflow routes.
 */
export async function handleWorkflowRoute(req: Request, path: string): Promise<Response | null> {
  const method = req.method;

  if (path === '/workflows' && method === 'GET') return handleListWorkflows();
  if (path === '/workflows' && method === 'POST') return handleCreateWorkflow(req);

  const match = /^\/workflows\/([^/]+)$/.exec(path);
  if (!match) return null;

  const id = match[1];
  if (method === 'GET') return handleGetWorkflow(id);
  if (method === 'PUT') return handleUpdateWorkflow(id, req);
  if (method === 'DELETE') return handleDeleteWorkflow(id);

  return null;
}
