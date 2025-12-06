import styled from 'styled-components';

import { Card, CardHeader, CardTitle, Stack, Text } from '../../design-system';
import type { WorkflowExecution } from '../../lib/types';
import { ExecutionCard } from '../cards';

interface ExecutionListProps {
  executions: WorkflowExecution[] | undefined;
  isLoading: boolean;
  limit?: number;
}

const EmptyState = styled.div`
  text-align: center;
  padding: ${({ theme }) => theme.spacing['2xl']} 0;
`;

const CardBody = styled.div`
  padding: ${({ theme }) => theme.spacing.lg};
`;

export function ExecutionList({ executions, isLoading, limit }: ExecutionListProps) {
  const displayExecutions = limit ? executions?.slice(0, limit) : executions;

  return (
    <Card padding="none">
      <CardHeader>
        <CardTitle>Recent Executions</CardTitle>
      </CardHeader>
      <CardBody>
        {isLoading ? (
          <EmptyState>
            <Text color="muted">Loading executions...</Text>
          </EmptyState>
        ) : displayExecutions && displayExecutions.length > 0 ? (
          <Stack gap="sm">
            {displayExecutions.map((execution) => (
              <ExecutionCard key={execution.id} execution={execution} />
            ))}
          </Stack>
        ) : (
          <EmptyState>
            <Text color="muted">No executions yet. Run a workflow to see results here.</Text>
          </EmptyState>
        )}
      </CardBody>
    </Card>
  );
}
