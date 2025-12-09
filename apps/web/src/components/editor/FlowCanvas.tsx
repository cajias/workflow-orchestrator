import React, { useCallback, useRef } from 'react';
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
  useReactFlow,
  ReactFlowProvider,
} from 'reactflow';
import styled from 'styled-components';

import 'reactflow/dist/style.css';
import type { WorkflowDSL, McpServer, McpTool } from '../../lib/types';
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
  onNodeDrag?: (event: React.MouseEvent, node: Node<NodeData>) => void;
  onNodeDragStart?: (event: React.MouseEvent, node: Node<NodeData>) => void;
  onNodeDragStop?: (event: React.MouseEvent, node: Node<NodeData>) => void;
  onEdgeClick?: (event: React.MouseEvent, edge: Edge) => void;
  onPaneClick?: () => void;
  onMcpDrop?: (
    itemType: 'server' | 'tool',
    data: McpServer | McpTool,
    position: { x: number; y: number }
  ) => void;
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

function handleMcpDropEvent(
  event: React.DragEvent,
  screenToFlowPosition: ReturnType<typeof useReactFlow>['screenToFlowPosition'],
  onMcpDrop?: (
    itemType: 'server' | 'tool',
    data: McpServer | McpTool,
    position: { x: number; y: number }
  ) => void
) {
  event.preventDefault();
  if (!onMcpDrop) return;
  try {
    const data = event.dataTransfer.getData('application/json');
    if (!data) return;
    const { itemType, data: itemData } = JSON.parse(data) as {
      itemType: 'server' | 'tool';
      data: McpServer | McpTool;
    };
    const position = screenToFlowPosition({
      x: event.clientX,
      y: event.clientY,
    });
    onMcpDrop(itemType, itemData, position);
  } catch (error) {
    console.error('Failed to handle drop:', error);
  }
}

function FlowContent({
  nodes,
  edges,
  onNodesChange,
  onEdgesChange,
  onConnect,
  onNodeClick,
  onNodeDrag,
  onNodeDragStart,
  onNodeDragStop,
  onEdgeClick,
  onPaneClick,
  showJson,
  dsl,
}: Omit<FlowCanvasProps, 'onMcpDrop'>) {
  if (showJson) {
    return (
      <JsonOverlay>
        <JsonContent>{JSON.stringify(dsl, null, 2)}</JsonContent>
      </JsonOverlay>
    );
  }
  return (
    <ReactFlow
      nodes={nodes}
      edges={edges}
      onNodesChange={onNodesChange}
      onEdgesChange={onEdgesChange}
      onConnect={onConnect}
      onNodeClick={onNodeClick}
      onNodeDrag={onNodeDrag}
      onNodeDragStart={onNodeDragStart}
      onNodeDragStop={onNodeDragStop}
      onEdgeClick={onEdgeClick}
      onPaneClick={onPaneClick}
      nodeTypes={nodeTypes}
      edgeTypes={edgeTypes}
      fitView
    >
      <Background variant={BackgroundVariant.Dots} />
      <Controls />
      <MiniMap />
    </ReactFlow>
  );
}

function FlowCanvasInner(props: FlowCanvasProps) {
  const reactFlowWrapper = useRef<HTMLDivElement>(null);
  const { screenToFlowPosition } = useReactFlow();
  const onDragOver = useCallback((event: React.DragEvent) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'copy';
  }, []);
  const onDrop = useCallback(
    (event: React.DragEvent) => {
      handleMcpDropEvent(event, screenToFlowPosition, props.onMcpDrop);
    },
    [screenToFlowPosition, props.onMcpDrop]
  );
  return (
    <CanvasWrapper ref={reactFlowWrapper} onDragOver={onDragOver} onDrop={onDrop}>
      <FlowContent {...props} />
    </CanvasWrapper>
  );
}

export function FlowCanvas(props: FlowCanvasProps) {
  return (
    <ReactFlowProvider>
      <FlowCanvasInner {...props} />
    </ReactFlowProvider>
  );
}
