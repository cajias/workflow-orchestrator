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
import { AgentTaskNode, ConditionalTaskNode, ParallelTaskNode, SequenceTaskNode } from '../nodes';

export interface NodeData {
  name?: string;
  prompt?: string;
  condition?: string;
  taskCount?: number;
}

const nodeTypes = {
  agent: AgentTaskNode,
  sequence: SequenceTaskNode,
  parallel: ParallelTaskNode,
  conditional: ConditionalTaskNode,
};

interface FlowCanvasProps {
  nodes: Node<NodeData>[];
  edges: Edge[];
  onNodesChange: (changes: NodeChange[]) => void;
  onEdgesChange: (changes: EdgeChange[]) => void;
  onConnect: (connection: Connection) => void;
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
          nodeTypes={nodeTypes}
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
