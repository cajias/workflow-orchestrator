import { Link } from 'react-router-dom';
import styled from 'styled-components';

import { Button, Card, CardHeader, CardTitle, Stack, Text } from '../../design-system';
import type { WorkflowDefinition } from '../../lib/types';
import { WorkflowCard } from '../cards';

interface WorkflowListProps {
  workflows: WorkflowDefinition[] | undefined;
  isLoading: boolean;
}

const HeaderRow = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
`;

const EmptyState = styled.div`
  text-align: center;
  padding: ${({ theme }) => theme.spacing['2xl']} 0;
`;

const CardBody = styled.div`
  padding: ${({ theme }) => theme.spacing.lg};
`;

export function WorkflowList({ workflows, isLoading }: WorkflowListProps) {
  return (
    <Card padding="none">
      <CardHeader>
        <HeaderRow>
          <CardTitle>Workflows</CardTitle>
          <Button as={Link} to="/workflows/new" size="sm">
            New Workflow
          </Button>
        </HeaderRow>
      </CardHeader>
      <CardBody>
        {isLoading ? (
          <EmptyState>
            <Text color="muted">Loading workflows...</Text>
          </EmptyState>
        ) : workflows && workflows.length > 0 ? (
          <Stack gap="sm">
            {workflows.map((workflow) => (
              <WorkflowCard key={workflow.id} workflow={workflow} />
            ))}
          </Stack>
        ) : (
          <EmptyState>
            <Text color="muted">No workflows yet. Create your first workflow to get started.</Text>
          </EmptyState>
        )}
      </CardBody>
    </Card>
  );
}
