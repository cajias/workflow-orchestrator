import styled, { type DefaultTheme } from 'styled-components';

import { Card, CardHeader, CardTitle, Label, Row, Spinner, Stack, Text } from '../../design-system';
import { formatDateTime } from '../../lib/date';
import type { WorkflowExecution } from '../../lib/types';

import { InfoField } from './InfoField';
import { StatusBadge } from './StatusBadge';

interface ExecutionDetailsProps {
  execution: WorkflowExecution;
}

const CardBody = styled.div`
  padding: ${({ theme }: { theme: DefaultTheme }) => theme.spacing.lg};
`;

const InfoGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: ${({ theme }: { theme: DefaultTheme }) => theme.spacing.lg};
`;

const ErrorPanel = styled.div`
  background-color: ${({ theme }: { theme: DefaultTheme }) => theme.colors.errorLight}22;
  border: 1px solid ${({ theme }: { theme: DefaultTheme }) => theme.colors.error};
  border-radius: ${({ theme }: { theme: DefaultTheme }) => theme.radii.md};
  padding: ${({ theme }: { theme: DefaultTheme }) => theme.spacing.lg};
`;

const ErrorTitle = styled(Label)`
  color: ${({ theme }: { theme: DefaultTheme }) => theme.colors.error};
  margin-bottom: ${({ theme }: { theme: DefaultTheme }) => theme.spacing.sm};
`;

const ErrorMessage = styled.pre`
  font-family: ${({ theme }: { theme: DefaultTheme }) => theme.fonts.mono};
  font-size: ${({ theme }: { theme: DefaultTheme }) => theme.fontSizes.sm};
  color: ${({ theme }: { theme: DefaultTheme }) => theme.colors.error};
  white-space: pre-wrap;
  margin: 0;
`;

const JsonBlock = styled.pre`
  background-color: ${({ theme }: { theme: DefaultTheme }) => theme.colors.surfaceHover};
  border: 1px solid ${({ theme }: { theme: DefaultTheme }) => theme.colors.border};
  border-radius: ${({ theme }: { theme: DefaultTheme }) => theme.radii.md};
  padding: ${({ theme }: { theme: DefaultTheme }) => theme.spacing.lg};
  font-family: ${({ theme }: { theme: DefaultTheme }) => theme.fonts.mono};
  font-size: ${({ theme }: { theme: DefaultTheme }) => theme.fontSizes.xs};
  color: ${({ theme }: { theme: DefaultTheme }) => theme.colors.textPrimary};
  overflow: auto;
  margin: 0;
`;

const RunningPanel = styled.div`
  background-color: ${({ theme }: { theme: DefaultTheme }) => theme.colors.primary}22;
  border: 1px solid ${({ theme }: { theme: DefaultTheme }) => theme.colors.primary};
  border-radius: ${({ theme }: { theme: DefaultTheme }) => theme.radii.md};
  padding: ${({ theme }: { theme: DefaultTheme }) => theme.spacing.lg};
  display: flex;
  align-items: center;
  gap: ${({ theme }: { theme: DefaultTheme }) => theme.spacing.sm};
`;

function JsonPreview({ label, data }: { label: string; data: Record<string, unknown> }) {
  return (
    <div>
      <Label as="h3">{label}</Label>
      <JsonBlock>{JSON.stringify(data, null, 2)}</JsonBlock>
    </div>
  );
}

export function ExecutionDetails({ execution }: ExecutionDetailsProps) {
  const isRunning = execution.status === 'running' || execution.status === 'pending';
  const hasInput = execution.input && Object.keys(execution.input).length > 0;
  const hasOutput = execution.output && Object.keys(execution.output).length > 0;

  return (
    <Card padding="none">
      <CardHeader>
        <Row justify="between">
          <CardTitle>Status</CardTitle>
          <StatusBadge status={execution.status} />
        </Row>
      </CardHeader>

      <CardBody>
        <Stack gap="lg">
          <InfoGrid>
            <InfoField label="Execution ID" value={execution.id} mono />
            <InfoField label="Workflow ID" value={execution.workflowId} mono />
          </InfoGrid>

          <InfoGrid>
            <InfoField label="Started At" value={formatDateTime(execution.startedAt)} />
            {execution.completedAt && (
              <InfoField label="Completed At" value={formatDateTime(execution.completedAt)} />
            )}
          </InfoGrid>

          {execution.error && (
            <ErrorPanel>
              <ErrorTitle as="h3">Error</ErrorTitle>
              <ErrorMessage>{execution.error}</ErrorMessage>
            </ErrorPanel>
          )}

          {hasInput && execution.input && <JsonPreview label="Input" data={execution.input} />}
          {hasOutput && execution.output && <JsonPreview label="Output" data={execution.output} />}

          {isRunning && (
            <RunningPanel>
              <Spinner size="sm" />
              <Text color="primary">Execution in progress...</Text>
            </RunningPanel>
          )}
        </Stack>
      </CardBody>
    </Card>
  );
}
