/**
 * React Query hooks for API calls
 */
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { executionApi, workflowApi } from './api';
import type { CreateWorkflowRequest, RunWorkflowRequest } from './types';

// Query keys
export const queryKeys = {
  workflows: ['workflows'] as const,
  workflow: (id: string) => ['workflows', id] as const,
  executions: ['executions'] as const,
  execution: (id: string) => ['executions', id] as const,
};

// Workflow hooks
export function useWorkflows() {
  return useQuery({
    queryKey: queryKeys.workflows,
    queryFn: workflowApi.list,
  });
}

export function useWorkflow(id: string) {
  return useQuery({
    queryKey: queryKeys.workflow(id),
    queryFn: () => workflowApi.get(id),
    enabled: !!id,
  });
}

export function useCreateWorkflow() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateWorkflowRequest) => workflowApi.create(data),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.workflows });
    },
  });
}

export function useUpdateWorkflow() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: CreateWorkflowRequest }) =>
      workflowApi.update(id, data),
    onSuccess: (_, { id }) => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.workflow(id) });
      void queryClient.invalidateQueries({ queryKey: queryKeys.workflows });
    },
  });
}

export function useDeleteWorkflow() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => workflowApi.delete(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.workflows });
    },
  });
}

// Execution hooks
export function useExecutions() {
  return useQuery({
    queryKey: queryKeys.executions,
    queryFn: executionApi.list,
    refetchInterval: 2000, // Poll every 2 seconds for live updates
  });
}

export function useExecution(id: string) {
  return useQuery({
    queryKey: queryKeys.execution(id),
    queryFn: () => executionApi.get(id),
    enabled: !!id,
    refetchInterval: (query) => {
      const status = query.state.data?.status;
      // Stop polling when execution is complete
      if (status === 'completed' || status === 'failed' || status === 'cancelled') {
        return false;
      }
      return 2000; // Poll every 2 seconds
    },
  });
}

export function useRunWorkflow() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ workflowId, data }: { workflowId: string; data: RunWorkflowRequest }) =>
      executionApi.run(workflowId, data),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.executions });
    },
  });
}

export function useCancelExecution() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => executionApi.cancel(id),
    onSuccess: (_, id) => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.execution(id) });
      void queryClient.invalidateQueries({ queryKey: queryKeys.executions });
    },
  });
}
