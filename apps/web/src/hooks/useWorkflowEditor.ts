import { useCallback, useState } from 'react';
import { addEdge, useEdgesState, useNodesState, type Connection, type Node } from 'reactflow';

import type { NodeData } from '../components/editor';
import { useWorkflow } from '../lib/queries';
import { nodesToDsl } from '../lib/workflow-dsl';

import { useWorkflowActions } from './useWorkflowActions';

function createNode(type: string): Node<NodeData> {
  return {
    id: `${type}-${Date.now()}`,
    type,
    position: { x: Math.random() * 400, y: Math.random() * 400 },
    data: {
      name: `${type}-task`,
      prompt: type === 'agent' ? 'Enter your prompt here' : '',
      condition: type === 'conditional' ? 'true' : '',
      taskCount: type === 'sequence' || type === 'parallel' ? 0 : undefined,
    },
  };
}

export function useWorkflowEditor(id: string | undefined) {
  const isNew = id === 'new';

  useWorkflow(id || '');

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [nodes, setNodes, onNodesChange] = useNodesState<NodeData>([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);
  const [showJson, setShowJson] = useState(false);

  const onConnect = useCallback(
    (params: Connection) => setEdges((eds) => addEdge(params, eds)),
    [setEdges]
  );

  const addNode = useCallback(
    (type: string) => setNodes((nds) => [...nds, createNode(type)]),
    [setNodes]
  );

  const getDsl = useCallback(
    () => nodesToDsl(nodes, name, description),
    [nodes, name, description]
  );

  const actions = useWorkflowActions({ id, isNew, getDsl, name, description });

  return {
    isNew,
    name,
    setName,
    description,
    setDescription,
    nodes,
    edges,
    onNodesChange,
    onEdgesChange,
    onConnect,
    addNode,
    showJson,
    setShowJson,
    getDsl,
    ...actions,
  };
}
