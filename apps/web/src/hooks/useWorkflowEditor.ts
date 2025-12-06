import { useCallback, useState } from 'react';
import { useEdgesState, useNodesState, type Node } from 'reactflow';

import type { NodeData } from '../components/editor';
import { useWorkflow } from '../lib/queries';
import { nodesToDsl } from '../lib/workflow-dsl';

import { useAgentTaskModal } from './useAgentTaskModal';
import { useEdgePermissionModal } from './useEdgePermissionModal';
import { useNodeOperations } from './useNodeOperations';
import { useNodeParenting } from './useNodeParenting';
import { useToolModal } from './useToolModal';
import { useWorkflowActions } from './useWorkflowActions';

function findEditingNode(nodes: Node<NodeData>[], nodeId: string | null) {
  return nodeId ? (nodes.find((n) => n.id === nodeId) ?? null) : null;
}

// eslint-disable-next-line max-lines-per-function -- Coordinating hook with large return object
export function useWorkflowEditor(id: string | undefined) {
  const isNew = id === 'new';
  useWorkflow(id || '');
  const [name, setName] = useState(''),
    [description, setDescription] = useState(''),
    [showJson, setShowJson] = useState(false);
  const [nodes, setNodes, onNodesChangeInternal] = useNodesState<NodeData>([]),
    [edges, setEdges, onEdgesChange] = useEdgesState([]);
  const parenting = useNodeParenting(setNodes, onNodesChangeInternal),
    agent = useAgentTaskModal(setNodes),
    tool = useToolModal(setNodes),
    edgePerm = useEdgePermissionModal(nodes, setEdges);
  const nodeOps = useNodeOperations({
    nodes,
    setNodes,
    setEdges,
    openAgentModal: agent.openModal,
    openToolModal: tool.openToolModal,
    openEdgePermissionModal: edgePerm.openEdgePermissionModal,
  });
  const getDsl = useCallback(
    () => nodesToDsl(nodes, edges, name, description),
    [nodes, edges, name, description]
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
    showJson,
    setShowJson,
    onNodesChange: parenting.onNodesChange,
    onEdgesChange,
    addNode: nodeOps.addNode,
    onConnect: nodeOps.onConnect,
    onNodeClick: nodeOps.onNodeClick,
    getDsl,
    isModalOpen: agent.isModalOpen,
    editingNode: findEditingNode(nodes, agent.editingNodeId),
    handleModalClose: agent.handleModalClose,
    handleModalSave: agent.handleModalSave,
    isToolModalOpen: tool.isToolModalOpen,
    editingToolNode: findEditingNode(nodes, tool.editingToolNodeId),
    handleToolModalClose: tool.handleToolModalClose,
    handleToolModalSave: tool.handleToolModalSave,
    isEdgePermissionModalOpen: edgePerm.isEdgePermissionModalOpen,
    handleEdgePermissionClose: edgePerm.handleEdgePermissionClose,
    handleEdgePermissionSave: edgePerm.handleEdgePermissionSave,
    agentNodeName: edgePerm.agentNodeName,
    toolNodeName: edgePerm.toolNodeName,
    ...actions,
  };
}
