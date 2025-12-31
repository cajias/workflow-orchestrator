import React, { useState } from 'react';
import styled, { css } from 'styled-components';

import { Label, Stack } from '../../design-system';

import { McpTreeView } from './McpTreeView';
import { McpToolsModal } from './McpToolsModal';

interface NodeToolbarProps {
  onAddNode: (type: string) => void;
  onMcpDragStart?: (event: React.DragEvent, itemType: 'server' | 'tool', data: unknown) => void;
}

type NodeType =
  | 'agent'
  | 'sequence'
  | 'parallel'
  | 'conditional'
  | 'tool'
  | 'sequenceContainer'
  | 'parallelContainer';

const NODE_TYPES: { type: NodeType; label: string }[] = [
  { type: 'agent', label: '+ Agent Task' },
  { type: 'tool', label: '+ Tool' },
  { type: 'sequence', label: '+ Sequence' },
  { type: 'parallel', label: '+ Parallel' },
  { type: 'conditional', label: '+ Conditional' },
  { type: 'sequenceContainer', label: '+ Sequence Container' },
  { type: 'parallelContainer', label: '+ Parallel Container' },
];

const Sidebar = styled.aside`
  width: 240px;
  background-color: ${({ theme }) => theme.colors.surface};
  border-right: 1px solid ${({ theme }) => theme.colors.border};
  padding: ${({ theme }) => theme.spacing.lg};
  display: flex;
  flex-direction: column;
  overflow-y: auto;
`;

const SidebarSection = styled.div`
  padding: ${({ theme }) => theme.spacing.sm} 0;
`;

const SectionDivider = styled.hr`
  border: none;
  border-top: 1px solid ${({ theme }) => theme.colors.border};
  margin: ${({ theme }) => theme.spacing.md} 0;
`;

const nodeColors = {
  agent: css`
    background-color: #3b82f633;
    color: #60a5fa;
    &:hover {
      background-color: #3b82f655;
    }
  `,
  tool: css`
    background-color: #f59e0b33;
    color: #f59e0b;
    &:hover {
      background-color: #f59e0b55;
    }
  `,
  sequence: css`
    background-color: #10b98133;
    color: #34d399;
    &:hover {
      background-color: #10b98155;
    }
  `,
  parallel: css`
    background-color: #8b5cf633;
    color: #a78bfa;
    &:hover {
      background-color: #8b5cf655;
    }
  `,
  conditional: css`
    background-color: #fbbf2433;
    color: #fbbf24;
    &:hover {
      background-color: #fbbf2455;
    }
  `,
  sequenceContainer: css`
    background-color: #10b98133;
    color: #10b981;
    &:hover {
      background-color: #10b98155;
    }
  `,
  parallelContainer: css`
    background-color: #8b5cf633;
    color: #8b5cf6;
    &:hover {
      background-color: #8b5cf655;
    }
  `,
};

const NodeButton = styled.button<{ $nodeType: NodeType }>`
  width: 100%;
  padding: ${({ theme }) => theme.spacing.sm} ${({ theme }) => theme.spacing.md};
  border-radius: ${({ theme }) => theme.radii.md};
  font-size: ${({ theme }) => theme.fontSizes.sm};
  font-weight: ${({ theme }) => theme.fontWeights.medium};
  text-align: left;
  border: none;
  cursor: pointer;
  transition: all ${({ theme }) => theme.transitions.fast};

  ${({ $nodeType }) => nodeColors[$nodeType]}
`;

export function NodeToolbar({ onAddNode, onMcpDragStart }: NodeToolbarProps) {
  const [isMcpModalOpen, setIsMcpModalOpen] = useState(false);

  return (
    <Sidebar>
      <SidebarSection>
        <Label>Add Nodes</Label>
        <Stack gap="sm">
          {NODE_TYPES.map(({ type, label }) => (
            <NodeButton key={type} $nodeType={type} onClick={() => onAddNode(type)}>
              {label}
            </NodeButton>
          ))}
        </Stack>
      </SidebarSection>

      <SectionDivider />

      <SidebarSection>
        <McpTreeView
          mode="collapsed"
          onBrowseClick={() => setIsMcpModalOpen(true)}
          onDragStart={onMcpDragStart}
        />
      </SidebarSection>

      <McpToolsModal
        isOpen={isMcpModalOpen}
        onClose={() => setIsMcpModalOpen(false)}
        onDragStart={onMcpDragStart}
      />
    </Sidebar>
  );
}
