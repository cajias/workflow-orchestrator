import { useCallback } from 'react';
import type { Node } from 'reactflow';

import type { NodeData } from '../components/editor';

interface UseContainerReorderOptions {
  nodes: Node<NodeData>[];
  setNodes: React.Dispatch<React.SetStateAction<Node<NodeData>[]>>;
  reorderChildren: (containerId: string) => void;
}

/**
 * Hook for handling reordering of nodes within containers
 * Supports dragging nodes to new positions with smooth transitions
 */
export function useContainerReorder({
  nodes,
  setNodes,
  reorderChildren,
}: UseContainerReorderOptions) {
  /**
   * Move a node to a new position within its container
   */
  const moveNodeInContainer = useCallback(
    (nodeId: string, newIndex: number) => {
      const node = nodes.find((n) => n.id === nodeId);
      // eslint-disable-next-line sonarjs/deprecation -- parentNode is React Flow API for parent-child
      if (!node || !node.parentNode) {
        return;
      }

      // eslint-disable-next-line sonarjs/deprecation -- parentNode is React Flow API for parent-child
      const containerId = node.parentNode;
      const container = nodes.find((n) => n.id === containerId);
      if (!container) {
        return;
      }

      const isSequence = container.type === 'sequenceContainer';
      const siblings = nodes
        // eslint-disable-next-line sonarjs/deprecation -- parentNode is React Flow API for parent-child
        .filter((n) => n.parentNode === containerId && n.id !== nodeId)
        .sort((a, b) => (isSequence ? a.position.x - b.position.x : a.position.y - b.position.y));

      // Clamp index
      const clampedIndex = Math.max(0, Math.min(newIndex, siblings.length));

      // Insert node at new position
      const reorderedChildren = [...siblings];
      reorderedChildren.splice(clampedIndex, 0, node);

      // Update z-index to maintain visual hierarchy
      setNodes((currentNodes) =>
        currentNodes.map((n) => {
          // eslint-disable-next-line sonarjs/no-nested-functions -- Necessary for state update with findIndex
          const newChildIndex = reorderedChildren.findIndex((child) => child.id === n.id);
          if (newChildIndex >= 0) {
            return {
              ...n,
              data: {
                ...n.data,
                zIndex: newChildIndex,
              },
              zIndex: newChildIndex,
            };
          }
          return n;
        })
      );

      // Reposition all children with animation
      reorderChildren(containerId);
    },
    [nodes, setNodes, reorderChildren]
  );

  /**
   * Detect if dragging should reorder within the same container
   */
  const detectReorder = useCallback(
    (
      nodeId: string,
      position: { x: number; y: number }
    ): { shouldReorder: boolean; newIndex: number | null } => {
      const node = nodes.find((n) => n.id === nodeId);
      // eslint-disable-next-line sonarjs/deprecation -- parentNode is React Flow API for parent-child
      if (!node || !node.parentNode) {
        return { shouldReorder: false, newIndex: null };
      }

      // eslint-disable-next-line sonarjs/deprecation -- parentNode is React Flow API for parent-child
      const containerId = node.parentNode;
      const container = nodes.find((n) => n.id === containerId);
      if (!container) {
        return { shouldReorder: false, newIndex: null };
      }

      const isSequence = container.type === 'sequenceContainer';
      const siblings = nodes
        // eslint-disable-next-line sonarjs/deprecation -- parentNode is React Flow API for parent-child
        .filter((n) => n.parentNode === containerId && n.id !== nodeId)
        .sort((a, b) => (isSequence ? a.position.x - b.position.x : a.position.y - b.position.y));

      if (siblings.length === 0) {
        return { shouldReorder: false, newIndex: null };
      }

      // Find insertion point based on position

      for (let i = 0; i < siblings.length; i++) {
        const sibling = siblings[i];
        const compareValue = isSequence ? position.x : position.y;
        const siblingValue = isSequence ? sibling.position.x : sibling.position.y;

        if (compareValue < siblingValue) {
          // Get current index
          const currentChildren = nodes
            // eslint-disable-next-line sonarjs/deprecation -- parentNode is React Flow API for parent-child
            .filter((n) => n.parentNode === containerId)
            .sort((a, b) =>
              isSequence ? a.position.x - b.position.x : a.position.y - b.position.y
            );
          const currentIndex = currentChildren.findIndex((c) => c.id === nodeId);

          // Only reorder if index changed
          if (currentIndex !== i) {
            return { shouldReorder: true, newIndex: i };
          }
          return { shouldReorder: false, newIndex: null };
        }
      }

      // Check if should move to end
      const currentChildren = nodes
        // eslint-disable-next-line sonarjs/deprecation -- parentNode is React Flow API for parent-child
        .filter((n) => n.parentNode === containerId)
        .sort((a, b) => (isSequence ? a.position.x - b.position.x : a.position.y - b.position.y));
      const currentIndex = currentChildren.findIndex((c) => c.id === nodeId);
      const lastIndex = siblings.length;

      if (currentIndex !== lastIndex) {
        return { shouldReorder: true, newIndex: lastIndex };
      }

      return { shouldReorder: false, newIndex: null };
    },
    [nodes]
  );

  /**
   * Handle reorder on drag stop
   */
  const handleReorderOnDragStop = useCallback(
    (nodeId: string, position: { x: number; y: number }) => {
      const { shouldReorder, newIndex } = detectReorder(nodeId, position);

      if (shouldReorder && newIndex !== null) {
        moveNodeInContainer(nodeId, newIndex);
      }
    },
    [detectReorder, moveNodeInContainer]
  );

  /**
   * Get visual feedback for reordering
   */
  const getReorderFeedback = useCallback(
    (nodeId: string, position: { x: number; y: number }) => {
      const { shouldReorder, newIndex } = detectReorder(nodeId, position);

      return {
        isReordering: shouldReorder,
        targetIndex: newIndex,
      };
    },
    [detectReorder]
  );

  return {
    moveNodeInContainer,
    handleReorderOnDragStop,
    getReorderFeedback,
  };
}
