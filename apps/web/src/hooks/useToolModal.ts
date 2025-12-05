import { useCallback, useState } from 'react';
import type { Node } from 'reactflow';

import type { ToolData } from '../components/editor/ToolModal';
import type { NodeData } from '../components/editor';

export function useToolModal(setNodes: React.Dispatch<React.SetStateAction<Node<NodeData>[]>>) {
  const [editingToolNodeId, setEditingToolNodeId] = useState<string | null>(null);
  const [isToolModalOpen, setIsToolModalOpen] = useState(false);

  const openToolModal = useCallback((nodeId: string) => {
    setEditingToolNodeId(nodeId);
    setIsToolModalOpen(true);
  }, []);

  const handleToolModalClose = useCallback(() => {
    setIsToolModalOpen(false);
    setEditingToolNodeId(null);
  }, []);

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

  return {
    editingToolNodeId,
    isToolModalOpen,
    openToolModal,
    handleToolModalClose,
    handleToolModalSave,
  };
}
