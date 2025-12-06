import { useParams } from 'react-router-dom';
import { toast } from 'sonner';
import styled from 'styled-components';

import { ExecutionDetails, ExecutionHeader, LoadingState } from '../components/execution';
import { Container } from '../design-system';
import { useCancelExecution, useExecution } from '../lib/queries';

const PageWrapper = styled.div`
  min-height: 100vh;
  background-color: ${({ theme }) => theme.colors.background};
  padding: ${({ theme }) => theme.spacing.xl} 0;
`;

export function ExecutionView() {
  const { id } = useParams<{ id: string }>();
  const { data: execution, isLoading } = useExecution(id ?? '');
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
        toast.success('Execution cancelled successfully');
      } catch {
        toast.error('Failed to cancel execution');
      }
    }
  };

  const isRunning = execution.status === 'running' || execution.status === 'pending';

  return (
    <PageWrapper>
      <Container>
        <ExecutionHeader
          workflowName={execution.workflowName}
          isRunning={isRunning}
          onCancel={handleCancel}
          isCancelling={cancelExecution.isPending}
        />
        <ExecutionDetails execution={execution} />
      </Container>
    </PageWrapper>
  );
}
