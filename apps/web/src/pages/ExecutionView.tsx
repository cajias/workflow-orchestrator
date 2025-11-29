import { useParams } from 'react-router-dom';

import { ExecutionDetails, ExecutionHeader, LoadingState } from '../components/execution';
import { useCancelExecution, useExecution } from '../lib/queries';

export function ExecutionView() {
  const { id } = useParams<{ id: string }>();
  const { data: execution, isLoading } = useExecution(id || '');
  const cancelExecution = useCancelExecution();

  if (isLoading) {
    return <LoadingState message="Loading execution..." />;
  }

  if (!execution) {
    return <LoadingState message="Execution not found" />;
  }

  const handleCancel = async () => {
    if (id && confirm('Are you sure you want to cancel this execution?')) {
      try {
        await cancelExecution.mutateAsync(id);
      } catch (error) {
        console.error('Failed to cancel execution:', error);
      }
    }
  };

  const isRunning = execution.status === 'running' || execution.status === 'pending';

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <ExecutionHeader
          workflowName={execution.workflowName}
          isRunning={isRunning}
          onCancel={handleCancel}
          isCancelling={cancelExecution.isPending}
        />
        <ExecutionDetails execution={execution} />
      </div>
    </div>
  );
}
