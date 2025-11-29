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

import 'reactflow/dist/style.css';
import { AgentTaskNode, ConditionalTaskNode, ParallelTaskNode, SequenceTaskNode } from '../nodes';
import type { WorkflowDSL } from '../../lib/types';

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
    <div className="flex-1 relative">
      {showJson ? (
        <div className="absolute inset-0 bg-gray-900 text-white p-4 overflow-auto">
          <pre className="text-sm">{JSON.stringify(dsl, null, 2)}</pre>
        </div>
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
    </div>
  );
}
