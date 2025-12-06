/**
 * API Client Tests
 */
import { describe, it, expect, beforeEach, vi } from 'vitest';

import { workflowApi, executionApi } from '../lib/api';
import type { WorkflowDefinition, WorkflowExecution, CreateWorkflowRequest } from '../lib/types';

describe('API Client', () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  describe('workflowApi', () => {
    describe('list', () => {
      it('should fetch all workflows', async () => {
        const mockWorkflows: WorkflowDefinition[] = [
          {
            id: '1',
            name: 'Test Workflow',
            description: 'A test workflow',
            yaml: 'version: "1.0"',
            createdAt: '2024-01-01T00:00:00Z',
            updatedAt: '2024-01-01T00:00:00Z',
          },
        ];

        globalThis.fetch = vi.fn().mockResolvedValueOnce({
          ok: true,
          json: () => Promise.resolve(mockWorkflows),
        }) as unknown as typeof fetch;

        const result = await workflowApi.list();

        expect(result).toEqual(mockWorkflows);
        expect(globalThis.fetch).toHaveBeenCalledWith('/api/workflows', {
          headers: {
            'Content-Type': 'application/json',
          },
        });
      });
    });

    describe('get', () => {
      it('should fetch a single workflow by id', async () => {
        const mockWorkflow: WorkflowDefinition = {
          id: '1',
          name: 'Test Workflow',
          description: 'A test workflow',
          yaml: 'version: "1.0"',
          createdAt: '2024-01-01T00:00:00Z',
          updatedAt: '2024-01-01T00:00:00Z',
        };

        globalThis.fetch = vi.fn().mockResolvedValueOnce({
          ok: true,
          json: () => Promise.resolve(mockWorkflow),
        }) as unknown as typeof fetch;

        const result = await workflowApi.get('1');

        expect(result).toEqual(mockWorkflow);
        expect(globalThis.fetch).toHaveBeenCalledWith('/api/workflows/1', {
          headers: {
            'Content-Type': 'application/json',
          },
        });
      });
    });

    describe('create', () => {
      it('should create a new workflow', async () => {
        const mockRequest: CreateWorkflowRequest = {
          name: 'New Workflow',
          description: 'A new workflow',
          yaml: 'version: "1.0"',
        };

        const mockResponse: WorkflowDefinition = {
          id: '2',
          ...mockRequest,
          createdAt: '2024-01-01T00:00:00Z',
          updatedAt: '2024-01-01T00:00:00Z',
        };

        globalThis.fetch = vi.fn().mockResolvedValueOnce({
          ok: true,
          json: () => Promise.resolve(mockResponse),
        }) as unknown as typeof fetch;

        const result = await workflowApi.create(mockRequest);

        expect(result).toEqual(mockResponse);
        expect(globalThis.fetch).toHaveBeenCalledWith('/api/workflows', {
          method: 'POST',
          body: JSON.stringify(mockRequest),
          headers: {
            'Content-Type': 'application/json',
          },
        });
      });
    });

    describe('update', () => {
      it('should update an existing workflow', async () => {
        const mockRequest: CreateWorkflowRequest = {
          name: 'Updated Workflow',
          description: 'An updated workflow',
          yaml: 'version: "1.0"',
        };

        const mockResponse: WorkflowDefinition = {
          id: '1',
          ...mockRequest,
          createdAt: '2024-01-01T00:00:00Z',
          updatedAt: '2024-01-02T00:00:00Z',
        };

        globalThis.fetch = vi.fn().mockResolvedValueOnce({
          ok: true,
          json: () => Promise.resolve(mockResponse),
        }) as unknown as typeof fetch;

        const result = await workflowApi.update('1', mockRequest);

        expect(result).toEqual(mockResponse);
        expect(globalThis.fetch).toHaveBeenCalledWith('/api/workflows/1', {
          method: 'PUT',
          body: JSON.stringify(mockRequest),
          headers: {
            'Content-Type': 'application/json',
          },
        });
      });
    });

    describe('delete', () => {
      it('should delete a workflow', async () => {
        globalThis.fetch = vi.fn().mockResolvedValueOnce({
          ok: true,
          json: () => Promise.resolve(undefined),
        }) as unknown as typeof fetch;

        await workflowApi.delete('1');

        expect(globalThis.fetch).toHaveBeenCalledWith('/api/workflows/1', {
          method: 'DELETE',
          headers: {
            'Content-Type': 'application/json',
          },
        });
      });
    });

    describe('error handling', () => {
      it('should throw error with message from API', async () => {
        globalThis.fetch = vi.fn().mockResolvedValueOnce({
          ok: false,
          json: () => Promise.resolve({ message: 'Not found' }),
        }) as unknown as typeof fetch;

        await expect(workflowApi.get('999')).rejects.toThrow('Not found');
      });

      it('should throw generic error when API returns no message', async () => {
        globalThis.fetch = vi.fn().mockResolvedValueOnce({
          ok: false,
          json: () => Promise.resolve({}),
        }) as unknown as typeof fetch;

        await expect(workflowApi.get('999')).rejects.toThrow('An error occurred');
      });

      it('should handle JSON parse errors', async () => {
        globalThis.fetch = vi.fn().mockResolvedValueOnce({
          ok: false,
          json: () => Promise.reject(new Error('Invalid JSON')),
        }) as unknown as typeof fetch;

        await expect(workflowApi.get('999')).rejects.toThrow('An error occurred');
      });
    });
  });

  describe('executionApi', () => {
    describe('list', () => {
      it('should fetch all executions', async () => {
        const mockExecutions: WorkflowExecution[] = [
          {
            id: '1',
            workflowId: 'wf-1',
            workflowName: 'Test Workflow',
            status: 'completed',
            startedAt: '2024-01-01T00:00:00Z',
            completedAt: '2024-01-01T00:05:00Z',
          },
        ];

        globalThis.fetch = vi.fn().mockResolvedValueOnce({
          ok: true,
          json: () => Promise.resolve(mockExecutions),
        }) as unknown as typeof fetch;

        const result = await executionApi.list();

        expect(result).toEqual(mockExecutions);
        expect(globalThis.fetch).toHaveBeenCalledWith('/api/executions', {
          headers: {
            'Content-Type': 'application/json',
          },
        });
      });
    });

    describe('get', () => {
      it('should fetch a single execution by id', async () => {
        const mockExecution: WorkflowExecution = {
          id: '1',
          workflowId: 'wf-1',
          workflowName: 'Test Workflow',
          status: 'running',
          startedAt: '2024-01-01T00:00:00Z',
        };

        globalThis.fetch = vi.fn().mockResolvedValueOnce({
          ok: true,
          json: () => Promise.resolve(mockExecution),
        }) as unknown as typeof fetch;

        const result = await executionApi.get('1');

        expect(result).toEqual(mockExecution);
        expect(globalThis.fetch).toHaveBeenCalledWith('/api/executions/1', {
          headers: {
            'Content-Type': 'application/json',
          },
        });
      });
    });

    describe('run', () => {
      it('should start a workflow execution', async () => {
        const mockInput = { key: 'value' };
        const mockExecution: WorkflowExecution = {
          id: '2',
          workflowId: 'wf-1',
          workflowName: 'Test Workflow',
          status: 'pending',
          startedAt: '2024-01-01T00:00:00Z',
          input: mockInput,
        };

        globalThis.fetch = vi.fn().mockResolvedValueOnce({
          ok: true,
          json: () => Promise.resolve(mockExecution),
        }) as unknown as typeof fetch;

        const result = await executionApi.run('wf-1', { input: mockInput });

        expect(result).toEqual(mockExecution);
        expect(globalThis.fetch).toHaveBeenCalledWith('/api/executions', {
          method: 'POST',
          body: JSON.stringify({ workflowId: 'wf-1', input: mockInput }),
          headers: {
            'Content-Type': 'application/json',
          },
        });
      });
    });

    describe('cancel', () => {
      it('should cancel an execution', async () => {
        globalThis.fetch = vi.fn().mockResolvedValueOnce({
          ok: true,
          json: () => Promise.resolve(undefined),
        }) as unknown as typeof fetch;

        await executionApi.cancel('1');

        expect(globalThis.fetch).toHaveBeenCalledWith('/api/executions/1/cancel', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
        });
      });
    });
  });
});
