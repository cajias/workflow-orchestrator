import { Handle, Position } from 'reactflow';
import type { NodeProps } from 'reactflow';
import styled from 'styled-components';

interface ParallelContainerNodeData {
  name: string;
  isHovering?: boolean;
  dropZonePosition?: 'start' | 'middle' | 'end' | null;
  insertIndex?: number | null;
}

interface ContainerWrapperProps {
  $isHovering?: boolean;
}

const ContainerWrapper = styled.div<ContainerWrapperProps>`
  padding: ${({ theme }) => theme.spacing.md};
  box-shadow: ${({ theme }) => theme.shadows.md};
  border-radius: ${({ theme }) => theme.radii.lg};
  background-color: #e9d5ff;
  border: ${({ $isHovering }) => ($isHovering ? '3px solid #7c3aed' : '2px solid #8b5cf6')};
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

interface DropZoneProps {
  $isActive?: boolean;
}

const DropZone = styled.div<DropZoneProps>`
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  border: ${({ $isActive }) => ($isActive ? '3px dashed #7c3aed' : '2px dashed #8b5cf6')};
  border-radius: ${({ theme }) => theme.radii.md};
  background-color: ${({ $isActive }) => ($isActive ? '#ddd6fe' : '#f5f3ff')};
  color: #7c3aed;
  font-size: ${({ theme }) => theme.fontSizes.sm};
  font-weight: ${({ theme }) => theme.fontWeights.medium};
  min-height: 120px;
  transition: all ${({ theme }) => theme.transitions.fast};
`;

const ChildrenContainer = styled.div`
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.md};
  padding: ${({ theme }) => theme.spacing.sm};
  position: relative;
`;

interface DropIndicatorProps {
  $position: 'start' | 'end';
}

const DropIndicator = styled.div<DropIndicatorProps>`
  position: absolute;
  left: 0;
  right: 0;
  ${({ $position }) => ($position === 'start' ? 'top: 0;' : 'bottom: 0;')}
  height: 3px;
  background-color: #7c3aed;
  border-radius: 2px;
  animation: pulse 1s ease-in-out infinite;

  @keyframes pulse {
    0%,
    100% {
      opacity: 1;
      transform: scaleX(1);
    }
    50% {
      opacity: 0.6;
      transform: scaleX(0.95);
    }
  }
`;

const StyledHandle = styled(Handle)`
  width: 12px;
  height: 12px;
  background-color: #8b5cf6;
  border: 2px solid white;
`;

export function ParallelContainerNode({ data }: NodeProps<ParallelContainerNodeData>) {
  const hasChildren = false; // This will be determined by parent logic
  const showDropIndicator = data.isHovering && data.dropZonePosition !== 'middle';

  return (
    <ContainerWrapper $isHovering={data.isHovering}>
      <StyledHandle type="target" position={Position.Top} />

      <TitleBar>
        <NodeIcon />
        <NodeLabel>Parallel Container</NodeLabel>
        <NodeTitle>{data.name}</NodeTitle>
      </TitleBar>

      <ChildrenContainer>
        {showDropIndicator && data.dropZonePosition === 'start' && (
          <DropIndicator $position="start" />
        )}
        {!hasChildren && <DropZone $isActive={data.isHovering}>Drop tasks here ↓</DropZone>}
        {showDropIndicator && data.dropZonePosition === 'end' && <DropIndicator $position="end" />}
      </ChildrenContainer>

      <StyledHandle type="source" position={Position.Bottom} />
    </ContainerWrapper>
  );
}
