import { useCallback, useState, useEffect } from 'react';
import { useEdgesState, useNodesState, type Node } from 'reactflow';

import type { NodeData } from '../components/editor';
import { useWorkflow } from '../lib/queries';
import { nodesToDsl } from '../lib/workflow-dsl';

import { useAgentTaskModal } from './useAgentTaskModal';
import { useAutoPosition } from './useAutoPosition';
import { useContainerDragDrop } from './useContainerDragDrop';
import { useContainerReorder } from './useContainerReorder';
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

  // Initialize hooks
  const parenting = useNodeParenting(setNodes, onNodesChangeInternal);
  const autoPosition = useAutoPosition({ nodes, setNodes });
  const containerReorder = useContainerReorder({
    nodes,
    setNodes,
    reorderChildren: autoPosition.reorderChildren,
  });

  const dragDrop = useContainerDragDrop({
    nodes,
    onDrop: (nodeId: string, containerId: string, _position: { x: number; y: number }) => {
      const dragState = dragDrop.getContainerDragState(containerId);
      const insertIndex = dragState.insertIndex ?? -1;
      autoPosition.autoPositionNode(nodeId, containerId, insertIndex);
    },
  });

  const agent = useAgentTaskModal(setNodes);
  const tool = useToolModal(setNodes);
  const edgePerm = useEdgePermissionModal(nodes, setEdges);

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

  // Update container node data with drag state
  useEffect(() => {
    setNodes((currentNodes) =>
      currentNodes.map((node) => {
        if (node.type === 'sequenceContainer' || node.type === 'parallelContainer') {
          const dragState = dragDrop.getContainerDragState(node.id);
          return {
            ...node,
            data: {
              ...node.data,
              isHovering: dragState.isHovering,
              dropZonePosition: dragState.dropZonePosition,
              insertIndex: dragState.insertIndex,
            },
          };
        }
        return node;
      })
    );
  }, [dragDrop, setNodes]);

  return {
    isNew,
    name,
    setName,
    description,
    setDescription,
    nodes,
    setNodes,
    edges,
    setEdges,
    showJson,
    setShowJson,
    onNodesChange: parenting.onNodesChange,
    onEdgesChange,
    onNodeDrag: dragDrop.onNodeDrag,
    onNodeDragStart: dragDrop.onNodeDragStart,
    onNodeDragStop: (event: React.MouseEvent, node: Node<NodeData>, nodes: Node<NodeData>[]) => {
      // Handle reordering first
      containerReorder.handleReorderOnDragStop(node.id, node.position);
      // Then handle drop
      dragDrop.onNodeDragStop(event, node, nodes);
    },
    addNode: nodeOps.addNode,
    addMcpNode: nodeOps.addMcpNode,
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
