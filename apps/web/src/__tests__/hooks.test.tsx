/**
 * React Query Hooks Tests
 */
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ReactNode } from 'react';

import {
  useWorkflows,
  useWorkflow,
  useCreateWorkflow,
  useUpdateWorkflow,
  useDeleteWorkflow,
  useExecutions,
  useExecution,
  useRunWorkflow,
  useCancelExecution,
} from '../lib/queries';
import { workflowApi, executionApi } from '../lib/api';
import type { WorkflowDefinition, WorkflowExecution } from '../lib/types';

// Mock the API modules
vi.mock('../lib/api', () => ({
  workflowApi: {
    list: vi.fn(),
    get: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    delete: vi.fn(),
  },
  executionApi: {
    list: vi.fn(),
    get: vi.fn(),
    run: vi.fn(),
    cancel: vi.fn(),
  },
}));

function createWrapper() {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
      },
      mutations: {
        retry: false,
      },
    },
  });

  const Wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
  Wrapper.displayName = 'QueryClientWrapper';

  return Wrapper;
}

describe('Query Hooks', () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  describe('useWorkflows', () => {
    it('should fetch workflows list', async () => {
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

      vi.mocked(workflowApi.list).mockResolvedValue(mockWorkflows);

      const { result } = renderHook(() => useWorkflows(), {
        wrapper: createWrapper(),
      });

      await waitFor(() => expect(result.current.isSuccess).toBe(true));

      expect(result.current.data).toEqual(mockWorkflows);
      expect(workflowApi.list).toHaveBeenCalledOnce();
    });

    it('should handle errors', async () => {
      vi.mocked(workflowApi.list).mockRejectedValue(new Error('API Error'));

      const { result } = renderHook(() => useWorkflows(), {
        wrapper: createWrapper(),
      });

      await waitFor(() => expect(result.current.isError).toBe(true));

      expect(result.current.error).toBeInstanceOf(Error);
    });
  });

  describe('useWorkflow', () => {
    it('should fetch a single workflow', async () => {
      const mockWorkflow: WorkflowDefinition = {
        id: '1',
        name: 'Test Workflow',
        description: 'A test workflow',
        yaml: 'version: "1.0"',
        createdAt: '2024-01-01T00:00:00Z',
        updatedAt: '2024-01-01T00:00:00Z',
      };

      vi.mocked(workflowApi.get).mockResolvedValue(mockWorkflow);

      const { result } = renderHook(() => useWorkflow('1'), {
        wrapper: createWrapper(),
      });

      await waitFor(() => expect(result.current.isSuccess).toBe(true));

      expect(result.current.data).toEqual(mockWorkflow);
      expect(workflowApi.get).toHaveBeenCalledWith('1');
    });

    it('should not fetch when id is empty', () => {
      const { result } = renderHook(() => useWorkflow(''), {
        wrapper: createWrapper(),
      });

      expect(result.current.isPending).toBe(true);
      expect(workflowApi.get).not.toHaveBeenCalled();
    });
  });

  describe('useCreateWorkflow', () => {
    it('should create a workflow', async () => {
      const mockRequest = {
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

      vi.mocked(workflowApi.create).mockResolvedValue(mockResponse);

      const { result } = renderHook(() => useCreateWorkflow(), {
        wrapper: createWrapper(),
      });

      result.current.mutate(mockRequest);

      await waitFor(() => expect(result.current.isSuccess).toBe(true));

      expect(result.current.data).toEqual(mockResponse);
      expect(workflowApi.create).toHaveBeenCalledWith(mockRequest);
    });
  });

  describe('useUpdateWorkflow', () => {
    it('should update a workflow', async () => {
      const mockRequest = {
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

      vi.mocked(workflowApi.update).mockResolvedValue(mockResponse);

      const { result } = renderHook(() => useUpdateWorkflow(), {
        wrapper: createWrapper(),
      });

      result.current.mutate({ id: '1', data: mockRequest });

      await waitFor(() => expect(result.current.isSuccess).toBe(true));

      expect(result.current.data).toEqual(mockResponse);
      expect(workflowApi.update).toHaveBeenCalledWith('1', mockRequest);
    });
  });

  describe('useDeleteWorkflow', () => {
    it('should delete a workflow', async () => {
      vi.mocked(workflowApi.delete).mockResolvedValue(undefined);

      const { result } = renderHook(() => useDeleteWorkflow(), {
        wrapper: createWrapper(),
      });

      result.current.mutate('1');

      await waitFor(() => expect(result.current.isSuccess).toBe(true));

      expect(workflowApi.delete).toHaveBeenCalledWith('1');
    });
  });

  describe('useExecutions', () => {
    it('should fetch executions list', async () => {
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

      vi.mocked(executionApi.list).mockResolvedValue(mockExecutions);

      const { result } = renderHook(() => useExecutions(), {
        wrapper: createWrapper(),
      });

      await waitFor(() => expect(result.current.isSuccess).toBe(true));

      expect(result.current.data).toEqual(mockExecutions);
      expect(executionApi.list).toHaveBeenCalledOnce();
    });
  });

  describe('useExecution', () => {
    it('should fetch a single execution', async () => {
      const mockExecution: WorkflowExecution = {
        id: '1',
        workflowId: 'wf-1',
        workflowName: 'Test Workflow',
        status: 'running',
        startedAt: '2024-01-01T00:00:00Z',
      };

      vi.mocked(executionApi.get).mockResolvedValue(mockExecution);

      const { result } = renderHook(() => useExecution('1'), {
        wrapper: createWrapper(),
      });

      await waitFor(() => expect(result.current.isSuccess).toBe(true));

      expect(result.current.data).toEqual(mockExecution);
      expect(executionApi.get).toHaveBeenCalledWith('1');
    });

    it('should not fetch when id is empty', () => {
      const { result } = renderHook(() => useExecution(''), {
        wrapper: createWrapper(),
      });

      expect(result.current.isPending).toBe(true);
      expect(executionApi.get).not.toHaveBeenCalled();
    });
  });

  describe('useRunWorkflow', () => {
    it('should run a workflow', async () => {
      const mockInput = { key: 'value' };
      const mockExecution: WorkflowExecution = {
        id: '2',
        workflowId: 'wf-1',
        workflowName: 'Test Workflow',
        status: 'pending',
        startedAt: '2024-01-01T00:00:00Z',
        input: mockInput,
      };

      vi.mocked(executionApi.run).mockResolvedValue(mockExecution);

      const { result } = renderHook(() => useRunWorkflow(), {
        wrapper: createWrapper(),
      });

      result.current.mutate({ workflowId: 'wf-1', data: { input: mockInput } });

      await waitFor(() => expect(result.current.isSuccess).toBe(true));

      expect(result.current.data).toEqual(mockExecution);
      expect(executionApi.run).toHaveBeenCalledWith('wf-1', { input: mockInput });
    });
  });

  describe('useCancelExecution', () => {
    it('should cancel an execution', async () => {
      vi.mocked(executionApi.cancel).mockResolvedValue(undefined);

      const { result } = renderHook(() => useCancelExecution(), {
        wrapper: createWrapper(),
      });

      result.current.mutate('1');

      await waitFor(() => expect(result.current.isSuccess).toBe(true));

      expect(executionApi.cancel).toHaveBeenCalledWith('1');
    });
  });
});
