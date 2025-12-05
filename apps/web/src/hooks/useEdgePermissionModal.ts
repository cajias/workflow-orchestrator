import { useCallback, useState } from 'react';
import { addEdge, type Connection, type Node } from 'reactflow';
import type { Edge } from 'reactflow';

import type { NodeData } from '../components/editor';

interface PendingConnection extends Connection {
  type?: string;
}

function getNodesByType(nodes: Node<NodeData>[], connection: PendingConnection | null) {
  if (!connection) return { sourceNode: null, targetNode: null, agentNode: null, toolNode: null };

  const sourceNode = nodes.find((n) => n.id === connection.source) ?? null;
  const targetNode = nodes.find((n) => n.id === connection.target) ?? null;
  const agentNode =
    sourceNode?.type === 'agent' ? sourceNode : targetNode?.type === 'agent' ? targetNode : null;
  const toolNode =
    sourceNode?.type === 'tool' ? sourceNode : targetNode?.type === 'tool' ? targetNode : null;

  return { sourceNode, targetNode, agentNode, toolNode };
}

export function useEdgePermissionModal(
  nodes: Node<NodeData>[],
  setEdges: React.Dispatch<React.SetStateAction<Edge[]>>
) {
  const [isEdgePermissionModalOpen, setIsEdgePermissionModalOpen] = useState(false);
  const [pendingConnection, setPendingConnection] = useState<PendingConnection | null>(null);

  const openEdgePermissionModal = useCallback((connection: PendingConnection) => {
    setPendingConnection(connection);
    setIsEdgePermissionModalOpen(true);
  }, []);

  const handleEdgePermissionClose = useCallback(() => {
    setIsEdgePermissionModalOpen(false);
    setPendingConnection(null);
  }, []);

  const handleEdgePermissionSave = useCallback(
    (requiresPermission: boolean) => {
      if (!pendingConnection) return;

      const { toolNode } = getNodesByType(nodes, pendingConnection);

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

  const { agentNode, toolNode } = getNodesByType(nodes, pendingConnection);

  return {
    isEdgePermissionModalOpen,
    openEdgePermissionModal,
    handleEdgePermissionClose,
    handleEdgePermissionSave,
    agentNodeName: agentNode?.data?.name,
    toolNodeName: toolNode?.data?.name,
  };
}
