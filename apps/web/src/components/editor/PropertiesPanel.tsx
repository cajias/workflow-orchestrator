import React, { useState } from 'react';
import type { Edge, Node } from 'reactflow';
import styled from 'styled-components';

import { Button, Text } from '../../design-system';

import type { NodeData } from './FlowCanvas';
import { EdgeProperties } from './properties/EdgeProperties';
import { NodeProperties } from './properties/NodeProperties';

interface PropertiesPanelProps {
  selectedNode: Node<NodeData> | null;
  selectedEdge: Edge | null;
  onNodeUpdate: (nodeId: string, data: Partial<NodeData>) => void;
  onEdgeUpdate: (edgeId: string, data: Record<string, unknown>) => void;
  onClose: () => void;
  isOpen: boolean;
}

const PanelContainer = styled.div<{ $isOpen: boolean }>`
  position: absolute;
  right: 0;
  top: 0;
  bottom: 0;
  width: 350px;
  background-color: ${({ theme }) => theme.colors.background};
  border-left: 1px solid ${({ theme }) => theme.colors.border};
  box-shadow: ${({ theme }) => theme.shadows.lg};
  transform: ${({ $isOpen }) => ($isOpen ? 'translateX(0)' : 'translateX(100%)')};
  transition: transform ${({ theme }) => theme.transitions.normal};
  display: flex;
  flex-direction: column;
  z-index: 10;
`;

const PanelHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: ${({ theme }) => theme.spacing.md} ${({ theme }) => theme.spacing.lg};
  border-bottom: 1px solid ${({ theme }) => theme.colors.border};
  background-color: ${({ theme }) => theme.colors.surface};
`;

const PanelTitle = styled(Text)`
  font-weight: ${({ theme }) => theme.fontWeights.semibold};
`;

const CloseButton = styled(Button)`
  padding: ${({ theme }) => theme.spacing.xs};
  min-width: auto;
`;

const PanelContent = styled.div`
  flex: 1;
  overflow-y: auto;
  padding: ${({ theme }) => theme.spacing.lg};
`;

const EmptyState = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
  gap: ${({ theme }) => theme.spacing.md};
  color: ${({ theme }) => theme.colors.textSecondary};
`;

const EmptyIcon = styled.div`
  font-size: 48px;
  opacity: 0.3;
`;

const Section = styled.div`
  margin-bottom: ${({ theme }) => theme.spacing.lg};
`;

const SectionHeader = styled.button<{ $isCollapsed: boolean }>`
  width: 100%;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: ${({ theme }) => theme.spacing.sm} 0;
  background: none;
  border: none;
  border-bottom: 1px solid ${({ theme }) => theme.colors.border};
  cursor: pointer;
  margin-bottom: ${({ theme }) => theme.spacing.md};
  color: ${({ theme }) => theme.colors.textPrimary};

  &:hover {
    color: ${({ theme }) => theme.colors.primary};
  }
`;

const SectionTitle = styled(Text)`
  font-weight: ${({ theme }) => theme.fontWeights.semibold};
  font-size: ${({ theme }) => theme.fontSizes.sm};
`;

const CollapseIcon = styled.span<{ $isCollapsed: boolean }>`
  transform: ${({ $isCollapsed }) => ($isCollapsed ? 'rotate(-90deg)' : 'rotate(0)')};
  transition: transform ${({ theme }) => theme.transitions.fast};
`;

const SectionContent = styled.div<{ $isCollapsed: boolean }>`
  display: ${({ $isCollapsed }) => ($isCollapsed ? 'none' : 'block')};
`;

interface CollapsibleSectionProps {
  title: string;
  children: React.ReactNode;
  defaultCollapsed?: boolean;
}

function CollapsibleSection({
  title,
  children,
  defaultCollapsed = false,
}: CollapsibleSectionProps) {
  const [isCollapsed, setIsCollapsed] = useState(defaultCollapsed);

  return (
    <Section>
      <SectionHeader $isCollapsed={isCollapsed} onClick={() => setIsCollapsed(!isCollapsed)}>
        <SectionTitle>{title}</SectionTitle>
        <CollapseIcon $isCollapsed={isCollapsed}>▼</CollapseIcon>
      </SectionHeader>
      <SectionContent $isCollapsed={isCollapsed}>{children}</SectionContent>
    </Section>
  );
}

function EmptyStateContent() {
  return (
    <EmptyState>
      <EmptyIcon>📋</EmptyIcon>
      <Text color="muted" style={{ textAlign: 'center' }}>
        Select a node or edge
        <br />
        to view its properties
      </Text>
    </EmptyState>
  );
}

export function PropertiesPanel({
  selectedNode,
  selectedEdge,
  onNodeUpdate,
  onEdgeUpdate,
  onClose,
  isOpen,
}: PropertiesPanelProps) {
  const hasSelection = selectedNode || selectedEdge;

  const getTitle = () => {
    if (selectedNode) {
      return `${selectedNode.type || 'Node'} Properties`;
    }
    if (selectedEdge) {
      return 'Edge Properties';
    }
    return 'Properties';
  };

  return (
    <PanelContainer $isOpen={isOpen && !!hasSelection}>
      <PanelHeader>
        <PanelTitle>{getTitle()}</PanelTitle>
        <CloseButton variant="ghost" onClick={onClose}>
          ✕
        </CloseButton>
      </PanelHeader>

      <PanelContent>
        {!hasSelection ? (
          <EmptyStateContent />
        ) : selectedNode ? (
          <CollapsibleSection title="Node Configuration">
            <NodeProperties node={selectedNode} onUpdate={onNodeUpdate} />
          </CollapsibleSection>
        ) : selectedEdge ? (
          <CollapsibleSection title="Edge Configuration">
            <EdgeProperties edge={selectedEdge} onUpdate={onEdgeUpdate} />
          </CollapsibleSection>
        ) : null}
      </PanelContent>
    </PanelContainer>
  );
}
