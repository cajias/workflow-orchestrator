import { useCallback, useState } from 'react';
import type { Node } from 'reactflow';

import type { AgentTaskData } from '../components/editor/AgentTaskModal';
import type { NodeData } from '../components/editor';

export function useAgentTaskModal(
  setNodes: React.Dispatch<React.SetStateAction<Node<NodeData>[]>>
) {
  const [editingNodeId, setEditingNodeId] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const openModal = useCallback((nodeId: string) => {
    setEditingNodeId(nodeId);
    setIsModalOpen(true);
  }, []);

  const handleModalClose = useCallback(() => {
    setIsModalOpen(false);
    setEditingNodeId(null);
  }, []);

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

  return {
    editingNodeId,
    isModalOpen,
    openModal,
    handleModalClose,
    handleModalSave,
  };
}
