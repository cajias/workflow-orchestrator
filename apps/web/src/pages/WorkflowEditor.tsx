import { useCallback, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import ReactFlow, {
  addEdge,
  Background,
  BackgroundVariant,
  Connection,
  Controls,
  MiniMap,
  useEdgesState,
  useNodesState,
  type Node,
} from 'reactflow';

import 'reactflow/dist/style.css';
import {
  AgentTaskNode,
  ConditionalTaskNode,
  ParallelTaskNode,
  SequenceTaskNode,
} from '../components/nodes';
import { useCreateWorkflow, useRunWorkflow, useUpdateWorkflow, useWorkflow } from '../lib/queries';
import type { WorkflowDSL } from '../lib/types';

interface NodeData {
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

export function WorkflowEditor() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const isNew = id === 'new';

  useWorkflow(id || '');
  const createWorkflow = useCreateWorkflow();
  const updateWorkflow = useUpdateWorkflow();
  const runWorkflow = useRunWorkflow();

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [nodes, setNodes, onNodesChange] = useNodesState<NodeData>([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);
  const [showJson, setShowJson] = useState(false);

  const onConnect = useCallback(
    (params: Connection) => setEdges((eds) => addEdge(params, eds)),
    [setEdges]
  );

  const addNode = (type: string) => {
    const id = `${type}-${Date.now()}`;
    const newNode: Node<NodeData> = {
      id,
      type,
      position: { x: Math.random() * 400, y: Math.random() * 400 },
      data: {
        name: `${type}-task`,
        prompt: type === 'agent' ? 'Enter your prompt here' : '',
        condition: type === 'conditional' ? 'true' : '',
        taskCount: type === 'sequence' || type === 'parallel' ? 0 : undefined,
      },
    };
    setNodes((nds) => [...nds, newNode]);
  };

  const exportToJson = (): WorkflowDSL => {
    return {
      version: '1.0',
      name: name || 'Untitled Workflow',
      description,
      tasks: nodes.map((node) => {
        if (node.type === 'agent') {
          return {
            name: node.data.name || node.id,
            type: 'agent' as const,
            prompt: node.data.prompt || '',
          };
        } else if (node.type === 'sequence') {
          return {
            name: node.data.name || node.id,
            type: 'sequence' as const,
            tasks: [],
          };
        } else if (node.type === 'parallel') {
          return {
            name: node.data.name || node.id,
            type: 'parallel' as const,
            tasks: [],
          };
        } else {
          return {
            name: node.data.name || node.id,
            type: 'conditional' as const,
            condition: node.data.condition || 'true',
            then: [],
          };
        }
      }),
    };
  };

  const handleSave = async () => {
    const dsl = exportToJson();
    const yaml = JSON.stringify(dsl, null, 2);

    try {
      if (isNew) {
        const result = await createWorkflow.mutateAsync({
          name: name || 'Untitled Workflow',
          description,
          yaml,
        });
        navigate(`/workflows/${result.id}`);
      } else if (id) {
        await updateWorkflow.mutateAsync({
          id,
          data: { name: name || 'Untitled Workflow', description, yaml },
        });
      }
    } catch (error) {
      console.error('Failed to save workflow:', error);
    }
  };

  const handleRun = async () => {
    if (!isNew && id) {
      try {
        const execution = await runWorkflow.mutateAsync({
          workflowId: id,
          data: {},
        });
        navigate(`/executions/${execution.id}`);
      } catch (error) {
        console.error('Failed to run workflow:', error);
      }
    }
  };

  return (
    <div className="h-screen flex flex-col bg-gray-50">
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex-1 max-w-xl">
            <input
              type="text"
              placeholder="Workflow Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="text-2xl font-bold text-gray-900 border-none outline-none w-full"
            />
            <input
              type="text"
              placeholder="Description (optional)"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="text-sm text-gray-600 border-none outline-none w-full mt-1"
            />
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => setShowJson(!showJson)}
              className="px-4 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50"
            >
              {showJson ? 'Hide JSON' : 'Show JSON'}
            </button>
            {!isNew && (
              <button
                onClick={handleRun}
                disabled={runWorkflow.isPending}
                className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 disabled:opacity-50"
              >
                Run
              </button>
            )}
            <button
              onClick={handleSave}
              disabled={createWorkflow.isPending || updateWorkflow.isPending}
              className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50"
            >
              Save
            </button>
            <button
              onClick={() => navigate('/')}
              className="px-4 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50"
            >
              Close
            </button>
          </div>
        </div>
      </div>

      <div className="flex-1 flex">
        <div className="w-64 bg-white border-r border-gray-200 p-4">
          <h3 className="text-sm font-semibold text-gray-900 mb-3">Add Nodes</h3>
          <div className="space-y-2">
            <button
              onClick={() => addNode('agent')}
              className="w-full px-3 py-2 bg-blue-100 text-blue-800 rounded-md hover:bg-blue-200 text-sm font-medium text-left"
            >
              + Agent Task
            </button>
            <button
              onClick={() => addNode('sequence')}
              className="w-full px-3 py-2 bg-green-100 text-green-800 rounded-md hover:bg-green-200 text-sm font-medium text-left"
            >
              + Sequence
            </button>
            <button
              onClick={() => addNode('parallel')}
              className="w-full px-3 py-2 bg-purple-100 text-purple-800 rounded-md hover:bg-purple-200 text-sm font-medium text-left"
            >
              + Parallel
            </button>
            <button
              onClick={() => addNode('conditional')}
              className="w-full px-3 py-2 bg-yellow-100 text-yellow-800 rounded-md hover:bg-yellow-200 text-sm font-medium text-left"
            >
              + Conditional
            </button>
          </div>
        </div>

        <div className="flex-1 relative">
          {showJson ? (
            <div className="absolute inset-0 bg-gray-900 text-white p-4 overflow-auto">
              <pre className="text-sm">{JSON.stringify(exportToJson(), null, 2)}</pre>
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
      </div>
    </div>
  );
}
