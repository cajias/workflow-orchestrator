import React, { useCallback } from 'react';
import { BaseEdge, EdgeLabelRenderer, EdgeProps, getBezierPath } from 'reactflow';
import styled from 'styled-components';

export interface ToolAgentEdgeData {
  requiresPermission: boolean;
  toolName?: string;
  serverName?: string;
}

const EdgeLabel = styled.div<{ $x: number; $y: number }>`
  position: absolute;
  transform: translate(-50%, -50%) translate(${(props) => props.$x}px, ${(props) => props.$y}px);
  font-size: 10px;
  padding: 4px 8px;
  border-radius: 4px;
  background-color: ${({ theme }) => theme.colors.surface};
  border: 1px solid ${({ theme }) => theme.colors.border};
  color: ${({ theme }) => theme.colors.textPrimary};
  font-weight: ${({ theme }) => theme.fontWeights.medium};
  pointer-events: all;
  cursor: pointer;
  white-space: nowrap;
  transition: all ${({ theme }) => theme.transitions.fast};

  &:hover {
    border-color: ${({ theme }) => theme.colors.primary};
    background-color: ${({ theme }) => theme.colors.surfaceHover};
  }
`;

const PermissionIndicator = styled.span<{ $requiresPermission: boolean }>`
  display: inline-block;
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background-color: ${({ $requiresPermission, theme }) =>
    $requiresPermission ? theme.colors.warning : theme.colors.success};
  margin-right: 6px;
`;

export function ToolAgentEdge({
  id,
  sourceX,
  sourceY,
  targetX,
  targetY,
  sourcePosition,
  targetPosition,
  style = {},
  markerEnd,
  data,
}: EdgeProps<ToolAgentEdgeData>) {
  const requiresPermission = data?.requiresPermission ?? false;

  const [edgePath, labelX, labelY] = getBezierPath({
    sourceX,
    sourceY,
    sourcePosition,
    targetX,
    targetY,
    targetPosition,
  });

  const handleLabelClick = useCallback((event: React.MouseEvent<HTMLDivElement>) => {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-call
    event.stopPropagation();
    // Prevent click from bubbling to canvas (which would deselect the edge)
    // Edge permission editing is handled via the permission modal in useWorkflowEditor
  }, []);

  // Color based on permission state
  const strokeColor = requiresPermission ? '#f59e0b' : '#10b981';

  return (
    <>
      <BaseEdge
        id={id}
        path={edgePath}
        markerEnd={markerEnd}
        style={{
          ...style,
          stroke: strokeColor,
          strokeWidth: 3,
        }}
      />
      <EdgeLabelRenderer>
        <EdgeLabel $x={labelX} $y={labelY} onClick={handleLabelClick}>
          <PermissionIndicator $requiresPermission={requiresPermission} />
          {requiresPermission ? 'Requires Permission' : 'Free to Use'}
        </EdgeLabel>
      </EdgeLabelRenderer>
    </>
  );
}
