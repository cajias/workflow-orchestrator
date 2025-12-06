import { Link } from 'react-router-dom';
import styled, { type DefaultTheme } from 'styled-components';

import { Badge } from '../../design-system';
import { formatRelativeTime } from '../../lib/date';
import type { WorkflowExecution } from '../../lib/types';

interface ExecutionCardProps {
  execution: WorkflowExecution;
}

const CardLink = styled(Link)`
  display: block;
  padding: ${({ theme }: { theme: DefaultTheme }) => theme.spacing.lg};
  background-color: ${({ theme }: { theme: DefaultTheme }) => theme.colors.surface};
  border: 1px solid ${({ theme }: { theme: DefaultTheme }) => theme.colors.border};
  border-radius: ${({ theme }: { theme: DefaultTheme }) => theme.radii.md};
  text-decoration: none;
  transition: all ${({ theme }: { theme: DefaultTheme }) => theme.transitions.fast};

  &:hover {
    border-color: ${({ theme }: { theme: DefaultTheme }) => theme.colors.primary};
    box-shadow: ${({ theme }: { theme: DefaultTheme }) => theme.shadows.md};
  }
`;

const CardHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
`;

const Title = styled.h3`
  font-size: ${({ theme }: { theme: DefaultTheme }) => theme.fontSizes.sm};
  font-weight: ${({ theme }: { theme: DefaultTheme }) => theme.fontWeights.semibold};
  color: ${({ theme }: { theme: DefaultTheme }) => theme.colors.textPrimary};
  margin: 0;
`;

const Metadata = styled.p`
  font-size: ${({ theme }: { theme: DefaultTheme }) => theme.fontSizes.xs};
  color: ${({ theme }: { theme: DefaultTheme }) => theme.colors.textMuted};
  margin: ${({ theme }: { theme: DefaultTheme }) => theme.spacing.xs} 0 0;
`;

type BadgeStatus = 'completed' | 'running' | 'failed' | 'pending' | 'cancelled';

function mapStatus(status: string): BadgeStatus {
  if (['completed', 'running', 'failed', 'pending', 'cancelled'].includes(status)) {
    return status as BadgeStatus;
  }
  return 'pending';
}

export function ExecutionCard({ execution }: ExecutionCardProps) {
  return (
    <CardLink to={`/executions/${execution.id}`}>
      <CardHeader>
        <div>
          <Title>{execution.workflowName}</Title>
          <Metadata>Started: {formatRelativeTime(execution.startedAt)}</Metadata>
        </div>
        <Badge status={mapStatus(execution.status)}>{execution.status}</Badge>
      </CardHeader>
    </CardLink>
  );
}
