import { Handle, Position } from 'reactflow';
import type { NodeProps } from 'reactflow';
import styled from 'styled-components';

interface SequenceContainerNodeData {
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
  background-color: #d1fae5;
  border: ${({ $isHovering }) => ($isHovering ? '3px solid #059669' : '2px solid #10b981')};
  min-width: 300px;
  min-height: 150px;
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
  border-bottom: 1px solid #10b981;
`;

const NodeIcon = styled.div`
  width: 12px;
  height: 12px;
  background-color: #10b981;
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
  border: ${({ $isActive }) => ($isActive ? '3px dashed #059669' : '2px dashed #10b981')};
  border-radius: ${({ theme }) => theme.radii.md};
  background-color: ${({ $isActive }) => ($isActive ? '#a7f3d0' : '#ecfdf5')};
  color: #059669;
  font-size: ${({ theme }) => theme.fontSizes.sm};
  font-weight: ${({ theme }) => theme.fontWeights.medium};
  min-height: 80px;
  transition: all ${({ theme }) => theme.transitions.fast};
`;

const ChildrenContainer = styled.div`
  flex: 1;
  display: flex;
  flex-direction: row;
  gap: ${({ theme }) => theme.spacing.md};
  align-items: center;
  padding: ${({ theme }) => theme.spacing.sm};
  position: relative;
`;

interface DropIndicatorProps {
  $position: 'start' | 'end';
}

const DropIndicator = styled.div<DropIndicatorProps>`
  position: absolute;
  top: 0;
  bottom: 0;
  ${({ $position }) => ($position === 'start' ? 'left: 0;' : 'right: 0;')}
  width: 3px;
  background-color: #059669;
  border-radius: 2px;
  animation: pulse 1s ease-in-out infinite;

  @keyframes pulse {
    0%,
    100% {
      opacity: 1;
      transform: scaleY(1);
    }
    50% {
      opacity: 0.6;
      transform: scaleY(0.95);
    }
  }
`;

const StyledHandle = styled(Handle)`
  width: 12px;
  height: 12px;
  background-color: #10b981;
  border: 2px solid white;
`;

export function SequenceContainerNode({ data }: NodeProps<SequenceContainerNodeData>) {
  const hasChildren = false; // This will be determined by parent logic
  const showDropIndicator = data.isHovering && data.dropZonePosition !== 'middle';

  return (
    <ContainerWrapper $isHovering={data.isHovering}>
      <StyledHandle type="target" position={Position.Top} />

      <TitleBar>
        <NodeIcon />
        <NodeLabel>Sequence Container</NodeLabel>
        <NodeTitle>{data.name}</NodeTitle>
      </TitleBar>

      <ChildrenContainer>
        {showDropIndicator && data.dropZonePosition === 'start' && (
          <DropIndicator $position="start" />
        )}
        {!hasChildren && <DropZone $isActive={data.isHovering}>Drop tasks here →</DropZone>}
        {showDropIndicator && data.dropZonePosition === 'end' && <DropIndicator $position="end" />}
      </ChildrenContainer>

      <StyledHandle type="source" position={Position.Bottom} />
    </ContainerWrapper>
  );
}
