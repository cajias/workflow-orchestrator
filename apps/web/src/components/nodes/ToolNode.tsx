import { Handle, Position } from 'reactflow';
import type { NodeProps } from 'reactflow';
import styled from 'styled-components';

interface ToolNodeData {
  name: string;
  toolType: string;
  description?: string;
}

const NodeContainer = styled.div`
  padding: ${({ theme }) => theme.spacing.md} ${({ theme }) => theme.spacing.lg};
  box-shadow: ${({ theme }) => theme.shadows.md};
  border-radius: ${({ theme }) => theme.radii.lg};
  background-color: #fef3c7;
  border: 2px solid #f59e0b;
  min-width: 180px;
  cursor: pointer;
  transition: all ${({ theme }) => theme.transitions.fast};

  &:hover {
    box-shadow: ${({ theme }) => theme.shadows.lg};
    transform: translateY(-2px);
  }
`;

const Header = styled.div`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.xs};
  margin-bottom: ${({ theme }) => theme.spacing.xs};
`;

const IconDot = styled.div`
  width: 12px;
  height: 12px;
  background-color: #f59e0b;
  border-radius: 50%;
`;

const Label = styled.div`
  font-weight: ${({ theme }) => theme.fontWeights.bold};
  font-size: ${({ theme }) => theme.fontSizes.sm};
  color: ${({ theme }) => theme.colors.textPrimary};
`;

const Name = styled.div`
  font-size: ${({ theme }) => theme.fontSizes.xs};
  font-weight: ${({ theme }) => theme.fontWeights.semibold};
  color: ${({ theme }) => theme.colors.textPrimary};
  margin-bottom: ${({ theme }) => theme.spacing.xs};
`;

const Description = styled.div`
  font-size: ${({ theme }) => theme.fontSizes.xs};
  color: ${({ theme }) => theme.colors.textSecondary};
`;

const StyledHandle = styled(Handle)`
  width: 12px;
  height: 12px;
`;

export function ToolNode({ data }: NodeProps<ToolNodeData>) {
  return (
    <NodeContainer>
      <StyledHandle type="target" position={Position.Top} />

      <Header>
        <IconDot />
        <Label>Tool</Label>
      </Header>

      <Name>{data.name}</Name>

      {data.description && <Description>{data.description}</Description>}

      <StyledHandle type="source" position={Position.Bottom} />
    </NodeContainer>
  );
}
