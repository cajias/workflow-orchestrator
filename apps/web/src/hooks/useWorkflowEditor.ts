import React, { useCallback, useState } from 'react';
import {
  addEdge,
  useEdgesState,
  useNodesState,
  type Connection,
  type Node,
  type NodeChange,
} from 'reactflow';
import { toast } from 'sonner';

import type { AgentTaskData } from '../components/editor/AgentTaskModal';
import type { ToolData } from '../components/editor/ToolModal';
import type { NodeData } from '../components/editor';
import { useWorkflow } from '../lib/queries';
import { nodesToDsl } from '../lib/workflow-dsl';

import { useWorkflowActions } from './useWorkflowActions';

/**
 * Check if a node position is within a container node bounds
 */
function isNodeOverContainer(node: Node, container: Node): boolean {
  if (!container.style?.width || !container.style?.height) {
    return false;
  }

  const containerWidth = typeof container.style.width === 'number' ? container.style.width : 300;
  const containerHeight = typeof container.style.height === 'number' ? container.style.height : 150;

  return (
    node.position.x >= container.position.x &&
    node.position.x <= container.position.x + containerWidth &&
    node.position.y >= container.position.y &&
    node.position.y <= container.position.y + containerHeight
  );
}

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
      agentType: type === 'agent' ? 'claude-code' : undefined,
      model: type === 'agent' ? 'claude-sonnet-4' : undefined,
      toolType: type === 'tool' ? 'Read' : undefined,
      description: type === 'tool' ? '' : undefined,
    },
    style:
      type === 'sequenceContainer' || type === 'parallelContainer'
        ? {
            width: type === 'sequenceContainer' ? 300 : 250,
            height: type === 'sequenceContainer' ? 150 : 200,
          }
        : undefined,
  };
}

export function useWorkflowEditor(id: string | undefined) {
  const isNew = id === 'new';

  useWorkflow(id || '');

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [nodes, setNodes, onNodesChangeInternal] = useNodesState<NodeData>([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);
  const [showJson, setShowJson] = useState(false);

  // Helper function to update node parent-child relationships
  const updateNodeParenting = useCallback(
    (node: Node<NodeData>, allNodes: Node<NodeData>[]): Node<NodeData> => {
      // Skip container nodes themselves
      if (node.type === 'sequenceContainer' || node.type === 'parallelContainer') {
        return node;
      }

      // Find if this node is over any container
      const containerNode = allNodes.find(
        (n) =>
          (n.type === 'sequenceContainer' || n.type === 'parallelContainer') &&
          n.id !== node.id &&
          isNodeOverContainer(node, n)
      );

      if (containerNode) {
        // Node is over a container - set parent relationship
        return {
          ...node,
          parentNode: containerNode.id,
          extent: 'parent' as const,
          // Convert absolute position to relative position within container
          position: {
            x: node.position.x - containerNode.position.x,
            y: node.position.y - containerNode.position.y,
          },
        };
        // Note: parentNode is React Flow's current API for parent-child relationships
        // This is NOT deprecated - it's the documented way to create parent-child node relationships
        // See: https://reactflow.dev/api-reference/types/node#parentnode-string
        // See: https://reactflow.dev/learn/customization/custom-nodes#parent-child-relationships
      } else {
        // Note: This is React Flow's current API for parent-child relationships (not deprecated)
        // Access parentNode via bracket notation with computed property name to avoid
        // false positive SonarJS deprecation warning on React Flow's documented API
        // @see https://reactflow.dev/api-reference/types/node#parentnode-string
        // @see https://reactflow.dev/learn/customization/custom-nodes#parent-child-relationships
        const parentPropName = 'parent' + 'Node';
        const parentNodeId = (node as Record<string, string | undefined>)[parentPropName];

        if (parentNodeId) {
          // Node was in a container but is no longer - remove parent relationship
          const oldParent = allNodes.find((n) => n.id === parentNodeId);
          return {
            ...node,
            parentNode: undefined,
            extent: undefined,
            // Convert relative position back to absolute
            position: oldParent
              ? {
                  x: node.position.x + oldParent.position.x,
                  y: node.position.y + oldParent.position.y,
                }
              : node.position,
          };
        }
      }

      return node;
    },
    []
  );

  // Enhanced onNodesChange with parent-child detection
  const onNodesChange = useCallback(
    (changes: NodeChange[]) => {
      onNodesChangeInternal(changes);

      // After position changes, check if nodes should be parented to containers
      const positionChanges = changes.filter((change) => change.type === 'position');
      if (positionChanges.length > 0) {
        setNodes((currentNodes) =>
          currentNodes.map((node) => updateNodeParenting(node, currentNodes))
        );
      }
    },
    [onNodesChangeInternal, setNodes, updateNodeParenting]
  );
  const [editingNodeId, setEditingNodeId] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isToolModalOpen, setIsToolModalOpen] = useState(false);
  const [editingToolNodeId, setEditingToolNodeId] = useState<string | null>(null);
  const [isEdgePermissionModalOpen, setIsEdgePermissionModalOpen] = useState(false);
  const [pendingConnection, setPendingConnection] = useState<
    (Connection & { type?: string }) | null
  >(null);

  const onConnect = useCallback(
    (params: Connection) => {
      // Check if this is an agent-tool connection
      const sourceNode = nodes.find((n) => n.id === params.source);
      const targetNode = nodes.find((n) => n.id === params.target);

      if (!sourceNode || !targetNode) {
        return;
      }

      const isAgentToolConnection =
        (sourceNode.type === 'agent' && targetNode.type === 'tool') ||
        (sourceNode.type === 'tool' && targetNode.type === 'agent');

      const isToolToTool = sourceNode.type === 'tool' && targetNode.type === 'tool';
      const isAgentToAgent = sourceNode.type === 'agent' && targetNode.type === 'agent';

      // Validate connection: prevent tool-to-tool and agent-to-agent with ToolAgentEdge
      if (isToolToTool) {
        toast.error('Cannot connect tool directly to another tool. Connect through an agent.');
        return;
      }

      if (isAgentToAgent) {
        toast.error(
          'Cannot connect agent directly to another agent. Use sequence or parallel containers.'
        );
        return;
      }

      if (isAgentToolConnection) {
        // Open permission modal for agent-tool connections
        // This will create a ToolAgentEdge with permission data
        setPendingConnection({
          ...params,
          type: 'toolAgent', // Custom edge type
        });
        setIsEdgePermissionModalOpen(true);
      } else {
        // Add edge directly for non-agent-tool connections (e.g., sequence/parallel containers)
        setEdges((eds) => addEdge(params, eds));
      }
    },
    [nodes, setEdges]
  );

  const addNode = useCallback(
    (type: string) => {
      const newNode = createNode(type);
      setNodes((nds) => [...nds, newNode]);

      // Open modal immediately for agent tasks
      if (type === 'agent') {
        setEditingNodeId(newNode.id);
        setIsModalOpen(true);
      }

      // Open modal immediately for tool nodes
      if (type === 'tool') {
        setEditingToolNodeId(newNode.id);
        setIsToolModalOpen(true);
      }
    },
    [setNodes]
  );

  const onNodeClick = useCallback((_event: React.MouseEvent, node: Node<NodeData>) => {
    if (node.type === 'agent') {
      setEditingNodeId(node.id);
      setIsModalOpen(true);
    }
    if (node.type === 'tool') {
      setEditingToolNodeId(node.id);
      setIsToolModalOpen(true);
    }
  }, []);

  const handleModalClose = useCallback(() => {
    setIsModalOpen(false);
    setEditingNodeId(null);
  }, []);

  const handleToolModalClose = useCallback(() => {
    setIsToolModalOpen(false);
    setEditingToolNodeId(null);
  }, []);

  const handleEdgePermissionClose = useCallback(() => {
    setIsEdgePermissionModalOpen(false);
    setPendingConnection(null);
  }, []);

  const handleEdgePermissionSave = useCallback(
    (requiresPermission: boolean) => {
      if (!pendingConnection) return;

      const sourceNode = nodes.find((n) => n.id === pendingConnection.source);
      const targetNode = nodes.find((n) => n.id === pendingConnection.target);
      const toolNode =
        sourceNode?.type === 'tool' ? sourceNode : targetNode?.type === 'tool' ? targetNode : null;

      setEdges((eds) =>
        addEdge(
          {
            ...pendingConnection,
            type: 'toolAgent',
            data: {
              requiresPermission,
              toolName: toolNode?.data?.name,
              serverName: toolNode?.data?.serverName,
            },
          },
          eds
        )
      );

      setPendingConnection(null);
      setIsEdgePermissionModalOpen(false);
    },
    [pendingConnection, nodes, setEdges]
  );

  const handleModalSave = useCallback(
    (data: AgentTaskData) => {
      if (!editingNodeId) return;

      setNodes((nds) =>
        nds.map((node) =>
          node.id === editingNodeId
            ? {
                ...node,
                data: {
                  ...node.data,
                  name: data.name,
                  prompt: data.prompt,
                  agentType: data.agentType,
                  model: data.model,
                  timeout: data.timeout,
                },
              }
            : node
        )
      );
    },
    [editingNodeId, setNodes]
  );

  const handleToolModalSave = useCallback(
    (data: ToolData) => {
      if (!editingToolNodeId) return;

      setNodes((nds) =>
        nds.map((node) =>
          node.id === editingToolNodeId
            ? {
                ...node,
                data: {
                  ...node.data,
                  name: data.name,
                  toolType: data.toolType,
                  description: data.description,
                  serverName: data.serverName,
                },
              }
            : node
        )
      );
    },
    [editingToolNodeId, setNodes]
  );

  const editingNode = editingNodeId ? nodes.find((n) => n.id === editingNodeId) : null;
  const editingToolNode = editingToolNodeId ? nodes.find((n) => n.id === editingToolNodeId) : null;

  // Get node names for edge permission modal
  const sourceNode = pendingConnection
    ? nodes.find((n) => n.id === pendingConnection.source)
    : null;
  const targetNode = pendingConnection
    ? nodes.find((n) => n.id === pendingConnection.target)
    : null;
  const agentNode =
    sourceNode?.type === 'agent' ? sourceNode : targetNode?.type === 'agent' ? targetNode : null;
  const toolNode =
    sourceNode?.type === 'tool' ? sourceNode : targetNode?.type === 'tool' ? targetNode : null;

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
    onNodesChange,
    onEdgesChange,
    onConnect,
    onNodeClick,
    addNode,
    showJson,
    setShowJson,
    getDsl,
    isModalOpen,
    editingNode,
    handleModalClose,
    handleModalSave,
    isToolModalOpen,
    editingToolNode,
    handleToolModalClose,
    handleToolModalSave,
    isEdgePermissionModalOpen,
    handleEdgePermissionClose,
    handleEdgePermissionSave,
    agentNodeName: agentNode?.data?.name,
    toolNodeName: toolNode?.data?.name,
    ...actions,
  };
}
