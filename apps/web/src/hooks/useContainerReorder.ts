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
function updateNodeZIndices(
  setNodes: React.Dispatch<React.SetStateAction<Node<NodeData>[]>>,
  reorderedChildren: Node<NodeData>[]
) {
  setNodes((currentNodes) =>
    currentNodes.map((n) => {
      const newChildIndex = reorderedChildren.findIndex((child) => child.id === n.id);
      if (newChildIndex >= 0) {
        return {
          ...n,
          data: { ...n.data, zIndex: newChildIndex },
          zIndex: newChildIndex,
        };
      }
      return n;
    })
  );
}

function getContainerSiblings(
  nodes: Node<NodeData>[],
  nodeId: string,
  containerId: string,
  isSequence: boolean
): Node<NodeData>[] {
  return nodes
    .filter((n) => n.parentNode === containerId && n.id !== nodeId)
    .sort((a, b) => (isSequence ? a.position.x - b.position.x : a.position.y - b.position.y));
}

function findCurrentIndex(
  nodes: Node<NodeData>[],
  nodeId: string,
  containerId: string,
  isSequence: boolean
): number {
  const currentChildren = nodes
    .filter((n) => n.parentNode === containerId)
    .sort((a, b) => (isSequence ? a.position.x - b.position.x : a.position.y - b.position.y));
  return currentChildren.findIndex((c) => c.id === nodeId);
}

function detectNodeReorder(
  nodes: Node<NodeData>[],
  nodeId: string,
  position: { x: number; y: number },
  getCurrentIndex: (nodeId: string, containerId: string, isSequence: boolean) => number
): { shouldReorder: boolean; newIndex: number | null } {
  const node = nodes.find((n) => n.id === nodeId);
  if (!node || !node.parentNode) return { shouldReorder: false, newIndex: null };
  const containerId = node.parentNode;
  const container = nodes.find((n) => n.id === containerId);
  if (!container) return { shouldReorder: false, newIndex: null };
  const isSequence = container.type === 'sequenceContainer';
  const siblings = getContainerSiblings(nodes, nodeId, containerId, isSequence);
  if (siblings.length === 0) return { shouldReorder: false, newIndex: null };
  for (let i = 0; i < siblings.length; i++) {
    const sibling = siblings[i];
    const compareValue = isSequence ? position.x : position.y;
    const siblingValue = isSequence ? sibling.position.x : sibling.position.y;
    if (compareValue < siblingValue) {
      const currentIndex = getCurrentIndex(nodeId, containerId, isSequence);
      if (currentIndex !== i) return { shouldReorder: true, newIndex: i };
      return { shouldReorder: false, newIndex: null };
    }
  }
  const currentIndex = getCurrentIndex(nodeId, containerId, isSequence);
  const lastIndex = siblings.length;
  if (currentIndex !== lastIndex) return { shouldReorder: true, newIndex: lastIndex };
  return { shouldReorder: false, newIndex: null };
}

function moveNode(
  nodes: Node<NodeData>[],
  nodeId: string,
  newIndex: number,
  updateZIndices: (children: Node<NodeData>[]) => void,
  reorderChildren: (containerId: string) => void
) {
  const node = nodes.find((n) => n.id === nodeId);
  if (!node || !node.parentNode) return;
  const containerId = node.parentNode;
  const container = nodes.find((n) => n.id === containerId);
  if (!container) return;
  const isSequence = container.type === 'sequenceContainer';
  const siblings = getContainerSiblings(nodes, nodeId, containerId, isSequence);
  const clampedIndex = Math.max(0, Math.min(newIndex, siblings.length));
  const reorderedChildren = [...siblings];
  reorderedChildren.splice(clampedIndex, 0, node);
  updateZIndices(reorderedChildren);
  reorderChildren(containerId);
}

export function useContainerReorder({
  nodes,
  setNodes,
  reorderChildren,
}: UseContainerReorderOptions) {
  const updateZIndices = useCallback(
    (reorderedChildren: Node<NodeData>[]) => updateNodeZIndices(setNodes, reorderedChildren),
    [setNodes]
  );
  const getCurrentIndex = useCallback(
    (nodeId: string, containerId: string, isSequence: boolean) =>
      findCurrentIndex(nodes, nodeId, containerId, isSequence),
    [nodes]
  );
  const moveNodeInContainer = useCallback(
    (nodeId: string, newIndex: number) =>
      moveNode(nodes, nodeId, newIndex, updateZIndices, reorderChildren),
    [nodes, updateZIndices, reorderChildren]
  );
  const detectReorder = useCallback(
    (nodeId: string, position: { x: number; y: number }) =>
      detectNodeReorder(nodes, nodeId, position, getCurrentIndex),
    [nodes, getCurrentIndex]
  );
  const handleReorderOnDragStop = useCallback(
    (nodeId: string, position: { x: number; y: number }) => {
      const { shouldReorder, newIndex } = detectReorder(nodeId, position);
      if (shouldReorder && newIndex !== null) moveNodeInContainer(nodeId, newIndex);
    },
    [detectReorder, moveNodeInContainer]
  );
  const getReorderFeedback = useCallback(
    (nodeId: string, position: { x: number; y: number }) => ({
      isReordering: detectReorder(nodeId, position).shouldReorder,
      targetIndex: detectReorder(nodeId, position).newIndex,
    }),
    [detectReorder]
  );

  return {
    moveNodeInContainer,
    handleReorderOnDragStop,
    getReorderFeedback,
  };
}
