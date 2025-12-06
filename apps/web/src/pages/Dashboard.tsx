import styled, { type DefaultTheme } from 'styled-components';

import { ExecutionList, WorkflowList } from '../components/lists';
import { Container, Heading, Text, TwoColumnGrid } from '../design-system';
import { useExecutions, useWorkflows } from '../lib/queries';

const PageWrapper = styled.div`
  min-height: 100vh;
  background-color: ${({ theme }: { theme: DefaultTheme }) => theme.colors.background};
  padding: ${({ theme }: { theme: DefaultTheme }) => theme.spacing.xl} 0;
`;

const Header = styled.header`
  margin-bottom: ${({ theme }: { theme: DefaultTheme }) => theme.spacing.xl};
`;

const Subtitle = styled(Text)`
  margin-top: ${({ theme }: { theme: DefaultTheme }) => theme.spacing.sm};
`;

export function Dashboard() {
  const { data: workflows, isLoading: workflowsLoading } = useWorkflows();
  const { data: executions, isLoading: executionsLoading } = useExecutions();

  return (
    <PageWrapper>
      <Container>
        <Header>
          <Heading level={1}>Workflow Orchestrator</Heading>
          <Subtitle color="secondary">Manage and monitor your agent workflows</Subtitle>
        </Header>

        <TwoColumnGrid gap="xl">
          <WorkflowList workflows={workflows} isLoading={workflowsLoading} />
          <ExecutionList executions={executions} isLoading={executionsLoading} limit={10} />
        </TwoColumnGrid>
      </Container>
    </PageWrapper>
  );
}
