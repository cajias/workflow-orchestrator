import React, { useCallback } from 'react';
import { addEdge, type Connection, type Node } from 'reactflow';
import type { Edge } from 'reactflow';
import { toast } from 'sonner';

import type { NodeData } from '../components/editor';
import type { McpServer, McpTool } from '../lib/types';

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

interface PendingConnection extends Connection {
  type?: string;
}

interface UseNodeOperationsParams {
  nodes: Node<NodeData>[];
  setNodes: React.Dispatch<React.SetStateAction<Node<NodeData>[]>>;
  setEdges: React.Dispatch<React.SetStateAction<Edge[]>>;
  openAgentModal: (nodeId: string) => void;
  openToolModal: (nodeId: string) => void;
  openEdgePermissionModal: (connection: PendingConnection) => void;
}

function validateConnection(sourceNode: Node<NodeData>, targetNode: Node<NodeData>): boolean {
  const isToolToTool = sourceNode.type === 'tool' && targetNode.type === 'tool';
  const isAgentToAgent = sourceNode.type === 'agent' && targetNode.type === 'agent';

  if (isToolToTool) {
    toast.error('Cannot connect tool directly to another tool. Connect through an agent.');
    return false;
  }

  if (isAgentToAgent) {
    toast.error(
      'Cannot connect agent directly to another agent. Use sequence or parallel containers.'
    );
    return false;
  }

  return true;
}

function isAgentToolConnection(sourceNode: Node<NodeData>, targetNode: Node<NodeData>): boolean {
  return (
    (sourceNode.type === 'agent' && targetNode.type === 'tool') ||
    (sourceNode.type === 'tool' && targetNode.type === 'agent')
  );
}

export function useNodeOperations({
  nodes,
  setNodes,
  setEdges,
  openAgentModal,
  openToolModal,
  openEdgePermissionModal,
}: UseNodeOperationsParams) {
  const onConnect = useCallback(
    (params: Connection) => {
      const sourceNode = nodes.find((n) => n.id === params.source);
      const targetNode = nodes.find((n) => n.id === params.target);

      if (!sourceNode || !targetNode) {
        return;
      }

      if (!validateConnection(sourceNode, targetNode)) {
        return;
      }

      if (isAgentToolConnection(sourceNode, targetNode)) {
        openEdgePermissionModal({ ...params, type: 'toolAgent' });
      } else {
        setEdges((eds) => addEdge(params, eds));
      }
    },
    [nodes, setEdges, openEdgePermissionModal]
  );

  const addNode = useCallback(
    (type: string) => {
      const newNode = createNode(type);
      setNodes((nds) => [...nds, newNode]);
      if (type === 'agent') openAgentModal(newNode.id);
      if (type === 'tool') openToolModal(newNode.id);
    },
    [setNodes, openAgentModal, openToolModal]
  );

  const onNodeClick = useCallback(
    (_event: React.MouseEvent, node: Node<NodeData>) => {
      if (node.type === 'agent') openAgentModal(node.id);
      if (node.type === 'tool') openToolModal(node.id);
    },
    [openAgentModal, openToolModal]
  );

  const addMcpNode = useCallback(
    (
      itemType: 'server' | 'tool',
      data: McpServer | McpTool,
      position: { x: number; y: number }
    ) => {
      if (itemType === 'tool') {
        const tool = data as McpTool;
        const newNode: Node<NodeData> = {
          id: `tool-${Date.now()}`,
          type: 'tool',
          position,
          data: {
            name: tool.name,
            toolType: tool.name,
            description: tool.description,
            serverName: tool.server,
          },
        };
        setNodes((nds) => [...nds, newNode]);
        openToolModal(newNode.id);
      } else {
        // For server drops, create an agent node with access to that server's tools
        const server = data as McpServer;
        const newNode: Node<NodeData> = {
          id: `agent-${Date.now()}`,
          type: 'agent',
          position,
          data: {
            name: `${server.name}-agent`,
            prompt: `Agent with access to ${server.name} tools`,
            agentType: 'claude-code',
            model: 'claude-sonnet-4',
            allowedTools: server.name,
          },
        };
        setNodes((nds) => [...nds, newNode]);
        openAgentModal(newNode.id);
      }
    },
    [setNodes, openAgentModal, openToolModal]
  );

  return {
    onConnect,
    addNode,
    addMcpNode,
    onNodeClick,
  };
}
