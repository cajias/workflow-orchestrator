import { Handle, Position } from 'reactflow';
import type { NodeProps } from 'reactflow';
import styled from 'styled-components';

interface ParallelContainerNodeData {
  name: string;
}

const ContainerWrapper = styled.div`
  padding: ${({ theme }) => theme.spacing.md};
  box-shadow: ${({ theme }) => theme.shadows.md};
  border-radius: ${({ theme }) => theme.radii.lg};
  background-color: #e9d5ff;
  border: 2px solid #8b5cf6;
  min-width: 250px;
  min-height: 200px;
  display: flex;
  flex-direction: column;
  transition: all ${({ theme }) => theme.transitions.fast};

  &:hover {
    box-shadow: ${({ theme }) => theme.shadows.lg};
  }
`;

const TitleBar = styled.div`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.sm};
  margin-bottom: ${({ theme }) => theme.spacing.md};
  padding-bottom: ${({ theme }) => theme.spacing.sm};
  border-bottom: 1px solid #8b5cf6;
`;

const NodeIcon = styled.div`
  width: 12px;
  height: 12px;
  background-color: #8b5cf6;
  border-radius: 50%;
`;

const NodeLabel = styled.div`
  font-weight: ${({ theme }) => theme.fontWeights.bold};
  font-size: ${({ theme }) => theme.fontSizes.sm};
  color: #1f2937;
`;

const NodeTitle = styled.div`
  font-size: ${({ theme }) => theme.fontSizes.xs};
  font-weight: ${({ theme }) => theme.fontWeights.semibold};
  color: #111827;
  margin-left: auto;
`;

const DropZone = styled.div`
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 2px dashed #8b5cf6;
  border-radius: ${({ theme }) => theme.radii.md};
  background-color: #f5f3ff;
  color: #7c3aed;
  font-size: ${({ theme }) => theme.fontSizes.sm};
  font-weight: ${({ theme }) => theme.fontWeights.medium};
  min-height: 120px;
`;

const ChildrenContainer = styled.div`
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.md};
  padding: ${({ theme }) => theme.spacing.sm};
  position: relative;
`;

const StyledHandle = styled(Handle)`
  width: 12px;
  height: 12px;
  background-color: #8b5cf6;
  border: 2px solid white;
`;

export function ParallelContainerNode({ data }: NodeProps<ParallelContainerNodeData>) {
  return (
    <ContainerWrapper>
      <StyledHandle type="target" position={Position.Top} />

      <TitleBar>
        <NodeIcon />
        <NodeLabel>Parallel Container</NodeLabel>
        <NodeTitle>{data.name}</NodeTitle>
      </TitleBar>

      <ChildrenContainer>
        <DropZone>Drop tasks here ↓</DropZone>
      </ChildrenContainer>

      <StyledHandle type="source" position={Position.Bottom} />
    </ContainerWrapper>
  );
}
