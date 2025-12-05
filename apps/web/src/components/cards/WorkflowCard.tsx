import { Link } from 'react-router-dom';
import styled from 'styled-components';

import { formatDate } from '../../lib/date';
import type { WorkflowDefinition } from '../../lib/types';

interface WorkflowCardProps {
  workflow: WorkflowDefinition;
}

const CardLink = styled(Link)`
  display: block;
  padding: ${({ theme }) => theme.spacing.lg};
  background-color: ${({ theme }) => theme.colors.surface};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.radii.md};
  text-decoration: none;
  transition: all ${({ theme }) => theme.transitions.fast};

  &:hover {
    border-color: ${({ theme }) => theme.colors.primary};
    box-shadow: ${({ theme }) => theme.shadows.md};
  }
`;

const Title = styled.h3`
  font-size: ${({ theme }) => theme.fontSizes.sm};
  font-weight: ${({ theme }) => theme.fontWeights.semibold};
  color: ${({ theme }) => theme.colors.textPrimary};
  margin: 0;
`;

const Description = styled.p`
  font-size: ${({ theme }) => theme.fontSizes.sm};
  color: ${({ theme }) => theme.colors.textSecondary};
  margin: ${({ theme }) => theme.spacing.xs} 0 0;
`;

const Metadata = styled.p`
  font-size: ${({ theme }) => theme.fontSizes.xs};
  color: ${({ theme }) => theme.colors.textMuted};
  margin: ${({ theme }) => theme.spacing.sm} 0 0;
`;

export function WorkflowCard({ workflow }: WorkflowCardProps) {
  return (
    <CardLink to={`/workflows/${workflow.id}`}>
      <Title>{workflow.name}</Title>
      {workflow.description && <Description>{workflow.description}</Description>}
      <Metadata>Updated: {formatDate(workflow.updatedAt)}</Metadata>
    </CardLink>
  );
}
