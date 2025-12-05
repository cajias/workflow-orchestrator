import React from 'react';
import ReactFlow, {
  Background,
  BackgroundVariant,
  Connection,
  Controls,
  Edge,
  MiniMap,
  NodeChange,
  EdgeChange,
  type Node,
} from 'reactflow';
import styled from 'styled-components';

import 'reactflow/dist/style.css';
import type { WorkflowDSL } from '../../lib/types';
import {
  AgentTaskNode,
  ConditionalTaskNode,
  ParallelContainerNode,
  ParallelTaskNode,
  SequenceContainerNode,
  SequenceTaskNode,
  ToolNode,
} from '../nodes';
import { ToolAgentEdge } from '../edges';

export interface NodeData {
  name?: string;
  prompt?: string;
  condition?: string;
  taskCount?: number;
  agentType?: string;
  model?: string;
  allowedTools?: string;
  timeout?: string;
  toolType?: string;
  description?: string;
  serverName?: string;
}

const nodeTypes = {
  agent: AgentTaskNode,
  sequence: SequenceTaskNode,
  parallel: ParallelTaskNode,
  conditional: ConditionalTaskNode,
  tool: ToolNode,
  sequenceContainer: SequenceContainerNode,
  parallelContainer: ParallelContainerNode,
};

const edgeTypes = {
  toolAgent: ToolAgentEdge,
};

interface FlowCanvasProps {
  nodes: Node<NodeData>[];
  edges: Edge[];
  onNodesChange: (changes: NodeChange[]) => void;
  onEdgesChange: (changes: EdgeChange[]) => void;
  onConnect: (connection: Connection) => void;
  onNodeClick?: (event: React.MouseEvent, node: Node<NodeData>) => void;
  showJson: boolean;
  dsl: WorkflowDSL;
}

const CanvasWrapper = styled.div`
  flex: 1;
  position: relative;
`;

const JsonOverlay = styled.div`
  position: absolute;
  inset: 0;
  background-color: ${({ theme }) => theme.colors.background};
  padding: ${({ theme }) => theme.spacing.lg};
  overflow: auto;
`;

const JsonContent = styled.pre`
  font-family: ${({ theme }) => theme.fonts.mono};
  font-size: ${({ theme }) => theme.fontSizes.sm};
  color: ${({ theme }) => theme.colors.textPrimary};
  margin: 0;
`;

export function FlowCanvas({
  nodes,
  edges,
  onNodesChange,
  onEdgesChange,
  onConnect,
  onNodeClick,
  showJson,
  dsl,
}: FlowCanvasProps) {
  return (
    <CanvasWrapper>
      {showJson ? (
        <JsonOverlay>
          <JsonContent>{JSON.stringify(dsl, null, 2)}</JsonContent>
        </JsonOverlay>
      ) : (
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={onConnect}
          onNodeClick={onNodeClick}
          nodeTypes={nodeTypes}
          edgeTypes={edgeTypes}
          fitView
        >
          <Background variant={BackgroundVariant.Dots} />
          <Controls />
          <MiniMap />
        </ReactFlow>
      )}
    </CanvasWrapper>
  );
}
