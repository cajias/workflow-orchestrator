import { useCallback, useState } from 'react';
import type { Node, NodeDragHandler } from 'reactflow';

import type { NodeData } from '../components/editor';

export interface DragOverState {
  containerId: string | null;
  isHovering: boolean;
  dropZonePosition: 'start' | 'middle' | 'end' | null;
  insertIndex: number | null;
}

interface UseContainerDragDropOptions {
  nodes: Node<NodeData>[];
  onDrop?: (nodeId: string, containerId: string, position: { x: number; y: number }) => void;
}

/**
 * Hook for managing drag-and-drop behavior for container nodes
 * Provides visual feedback and drop zone detection
 */
export function useContainerDragDrop({ nodes, onDrop }: UseContainerDragDropOptions) {
  const [dragOverState, setDragOverState] = useState<DragOverState>({
    containerId: null,
    isHovering: false,
    dropZonePosition: null,
    insertIndex: null,
  });

  const [draggingNodeId, setDraggingNodeId] = useState<string | null>(null);

  /**
   * Check if a point is within a node's bounds
   */
  const isPointInNode = useCallback((point: { x: number; y: number }, node: Node): boolean => {
    const width = typeof node.style?.width === 'number' ? node.style.width : node.width || 300;
    const height = typeof node.style?.height === 'number' ? node.style.height : node.height || 150;

    return (
      point.x >= node.position.x &&
      point.x <= node.position.x + width &&
      point.y >= node.position.y &&
      point.y <= node.position.y + height
    );
  }, []);

  /**
   * Find which container (if any) the dragged node is over
   */
  const findContainerUnderNode = useCallback(
    (nodeId: string, position: { x: number; y: number }): Node<NodeData> | null => {
      const containers = nodes.filter(
        (n) => (n.type === 'sequenceContainer' || n.type === 'parallelContainer') && n.id !== nodeId
      );

      // Find the deepest container (for nested support)
      let deepestContainer: Node<NodeData> | null = null;
      let maxDepth = -1;

      for (const container of containers) {
        if (isPointInNode(position, container)) {
          // Calculate nesting depth
          let depth = 0;
          // eslint-disable-next-line sonarjs/deprecation -- parentNode is React Flow API for parent-child
          let parent = container.parentNode;
          while (parent) {
            depth++;
            // eslint-disable-next-line sonarjs/deprecation -- parentNode is React Flow API for parent-child
            parent = nodes.find((n) => n.id === parent)?.parentNode;
          }

          if (depth > maxDepth) {
            maxDepth = depth;
            deepestContainer = container;
          }
        }
      }

      return deepestContainer;
    },
    [nodes, isPointInNode]
  );

  /**
   * Calculate where in the container the node should be dropped
   */
  const calculateDropPosition = useCallback(
    (
      container: Node<NodeData>,
      dragPosition: { x: number; y: number }
      // eslint-disable-next-line sonarjs/cognitive-complexity -- Complexity from position calculation logic, acceptable
    ): { position: 'start' | 'middle' | 'end'; insertIndex: number } => {
      // eslint-disable-next-line sonarjs/deprecation -- parentNode is React Flow API for parent-child
      const children = nodes.filter((n) => n.parentNode === container.id);

      if (children.length === 0) {
        return { position: 'middle', insertIndex: 0 };
      }

      const isSequence = container.type === 'sequenceContainer';

      // Sort children by position
      const sortedChildren = [...children].sort((a, b) => {
        if (isSequence) {
          return a.position.x - b.position.x;
        }
        return a.position.y - b.position.y;
      });

      // Calculate relative position within container
      const relativeX = dragPosition.x - container.position.x;
      const relativeY = dragPosition.y - container.position.y;

      // Find insertion point
      for (let i = 0; i < sortedChildren.length; i++) {
        const child = sortedChildren[i];
        if (isSequence) {
          if (relativeX < child.position.x) {
            return { position: i === 0 ? 'start' : 'middle', insertIndex: i };
          }
        } else {
          if (relativeY < child.position.y) {
            return { position: i === 0 ? 'start' : 'middle', insertIndex: i };
          }
        }
      }

      return { position: 'end', insertIndex: sortedChildren.length };
    },
    [nodes]
  );

  /**
   * Handle node drag start
   */
  const onNodeDragStart: NodeDragHandler = useCallback((_event, node) => {
    setDraggingNodeId(node.id);
  }, []);

  /**
   * Handle node drag
   */
  const onNodeDrag: NodeDragHandler = useCallback(
    (_event, node) => {
      // Don't allow dragging containers themselves in this phase
      if (node.type === 'sequenceContainer' || node.type === 'parallelContainer') {
        return;
      }

      const container = findContainerUnderNode(node.id, node.position);

      if (container) {
        const { position, insertIndex } = calculateDropPosition(container, node.position);

        setDragOverState({
          containerId: container.id,
          isHovering: true,
          dropZonePosition: position,
          insertIndex,
        });
      } else {
        setDragOverState({
          containerId: null,
          isHovering: false,
          dropZonePosition: null,
          insertIndex: null,
        });
      }
    },
    [findContainerUnderNode, calculateDropPosition]
  );

  /**
   * Handle node drag stop
   */
  const onNodeDragStop: NodeDragHandler = useCallback(
    (_event, node) => {
      const { containerId } = dragOverState;

      if (containerId && onDrop) {
        onDrop(node.id, containerId, node.position);
      }

      // Reset state
      setDragOverState({
        containerId: null,
        isHovering: false,
        dropZonePosition: null,
        insertIndex: null,
      });
      setDraggingNodeId(null);
    },
    [dragOverState, onDrop]
  );

  /**
   * Get drag state for a specific container
   */
  const getContainerDragState = useCallback(
    (containerId: string) => ({
      isHovering: dragOverState.containerId === containerId && dragOverState.isHovering,
      dropZonePosition:
        dragOverState.containerId === containerId ? dragOverState.dropZonePosition : null,
      insertIndex: dragOverState.containerId === containerId ? dragOverState.insertIndex : null,
    }),
    [dragOverState]
  );

  return {
    onNodeDragStart,
    onNodeDrag,
    onNodeDragStop,
    draggingNodeId,
    getContainerDragState,
  };
}
