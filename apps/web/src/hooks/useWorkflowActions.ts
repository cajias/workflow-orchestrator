import { useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';

import { useCreateWorkflow, useRunWorkflow, useUpdateWorkflow } from '../lib/queries';

interface UseWorkflowActionsParams {
  id: string | undefined;
  isNew: boolean;
  getDsl: () => object;
  name: string;
  description: string;
}

export function useWorkflowActions({
  id,
  isNew,
  getDsl,
  name,
  description,
}: UseWorkflowActionsParams) {
  const navigate = useNavigate();
  const createWorkflow = useCreateWorkflow();
  const updateWorkflow = useUpdateWorkflow();
  const runWorkflow = useRunWorkflow();

  const handleSave = useCallback(async () => {
    const yaml = JSON.stringify(getDsl(), null, 2);
    const workflowName = name || 'Untitled Workflow';
    try {
      if (isNew) {
        const result = await createWorkflow.mutateAsync({ name: workflowName, description, yaml });
        navigate(`/workflows/${result.id}`);
        toast.success('Workflow created successfully');
      } else if (id) {
        await updateWorkflow.mutateAsync({ id, data: { name: workflowName, description, yaml } });
        toast.success('Workflow saved successfully');
      }
    } catch {
      toast.error('Failed to save workflow');
    }
  }, [getDsl, isNew, id, name, description, createWorkflow, updateWorkflow, navigate]);

  const handleRun = useCallback(async () => {
    if (!isNew && id) {
      try {
        const execution = await runWorkflow.mutateAsync({ workflowId: id, data: {} });
        navigate(`/executions/${execution.id}`);
        toast.success('Workflow started successfully');
      } catch {
        toast.error('Failed to run workflow');
      }
    }
  }, [isNew, id, runWorkflow, navigate]);

  return {
    handleSave,
    handleRun,
    isSaving: createWorkflow.isPending || updateWorkflow.isPending,
    isRunning: runWorkflow.isPending,
  };
}
