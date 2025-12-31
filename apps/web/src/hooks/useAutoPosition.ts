import { useCallback } from 'react';
import type { Node } from 'reactflow';

import type { NodeData } from '../components/editor';

const SEQUENCE_HORIZONTAL_SPACING = 150;
const PARALLEL_VERTICAL_SPACING = 100;
const CONTAINER_PADDING = 16;
const NODE_DEFAULT_WIDTH = 200;
const NODE_DEFAULT_HEIGHT = 100;

interface AutoPositionOptions {
  nodes: Node<NodeData>[];
  setNodes: React.Dispatch<React.SetStateAction<Node<NodeData>[]>>;
}

/**
 * Hook for auto-positioning children within containers
 */
export function useAutoPosition({ nodes, setNodes }: AutoPositionOptions) {
  /**
   * Get the dimensions of a node
   */
  const getNodeDimensions = useCallback(
    (node: Node): { width: number; height: number } => ({
      width:
        (typeof node.style?.width === 'number' ? node.style.width : node.width) ||
        NODE_DEFAULT_WIDTH,
      height:
        (typeof node.style?.height === 'number' ? node.style.height : node.height) ||
        NODE_DEFAULT_HEIGHT,
    }),
    []
  );

  /**
   * Calculate position for a child in a sequence container (horizontal layout)
   */
  const calculateSequencePosition = useCallback(
    (containerId: string, insertIndex: number): { x: number; y: number } => {
      const children = nodes
        .filter((n) => n.parentNode === containerId)
        .sort((a, b) => a.position.x - b.position.x);

      if (insertIndex === 0 || children.length === 0) {
        // First position
        return { x: CONTAINER_PADDING, y: CONTAINER_PADDING + 40 };
      }

      if (insertIndex >= children.length) {
        // Append to end
        const lastChild = children[children.length - 1];
        const { width } = getNodeDimensions(lastChild);
        return {
          x: lastChild.position.x + width + SEQUENCE_HORIZONTAL_SPACING,
          y: CONTAINER_PADDING + 40,
        };
      }

      // Insert in middle - calculate position after previous child
      const prevChild = children[insertIndex - 1];
      const { width: prevWidth } = getNodeDimensions(prevChild);

      return {
        x: prevChild.position.x + prevWidth + SEQUENCE_HORIZONTAL_SPACING,
        y: CONTAINER_PADDING + 40,
      };
    },
    [nodes, getNodeDimensions]
  );

  /**
   * Calculate position for a child in a parallel container (vertical layout)
   */
  const calculateParallelPosition = useCallback(
    (containerId: string, insertIndex: number): { x: number; y: number } => {
      const children = nodes
        .filter((n) => n.parentNode === containerId)
        .sort((a, b) => a.position.y - b.position.y);

      if (insertIndex === 0 || children.length === 0) {
        // First position
        return { x: CONTAINER_PADDING, y: CONTAINER_PADDING + 40 };
      }

      if (insertIndex >= children.length) {
        // Append to end
        const lastChild = children[children.length - 1];
        const { height } = getNodeDimensions(lastChild);
        return {
          x: CONTAINER_PADDING,
          y: lastChild.position.y + height + PARALLEL_VERTICAL_SPACING,
        };
      }

      // Insert in middle
      const prevChild = children[insertIndex - 1];
      const { height: prevHeight } = getNodeDimensions(prevChild);

      return {
        x: CONTAINER_PADDING,
        y: prevChild.position.y + prevHeight + PARALLEL_VERTICAL_SPACING,
      };
    },
    [nodes, getNodeDimensions]
  );

  /**
   * Calculate new container dimensions based on children
   */
  const calculateContainerDimensions = useCallback(
    (container: Node, children: Node<NodeData>[]): { width: number; height: number } => {
      const isSequence = container.type === 'sequenceContainer';

      let maxWidth = 0;
      let maxHeight = 0;

      children.forEach((child) => {
        const { width, height } = getNodeDimensions(child);
        const rightEdge = child.position.x + width;
        const bottomEdge = child.position.y + height;

        if (rightEdge > maxWidth) {
          maxWidth = rightEdge;
        }
        if (bottomEdge > maxHeight) {
          maxHeight = bottomEdge;
        }
      });

      const newWidth = maxWidth + CONTAINER_PADDING * 2;
      const newHeight = maxHeight + CONTAINER_PADDING * 2;

      // Apply minimum sizes
      const minWidth = isSequence ? 300 : 250;
      const minHeight = isSequence ? 150 : 200;

      return {
        width: Math.max(newWidth, minWidth),
        height: Math.max(newHeight, minHeight),
      };
    },
    [getNodeDimensions]
  );

  /**
   * Update container dimensions to fit all children
   */
  const updateContainerSize = useCallback(
    (containerId: string) => {
      const container = nodes.find((n) => n.id === containerId);
      if (!container) {
        return;
      }

      const children = nodes.filter((n) => n.parentNode === containerId);
      if (children.length === 0) {
        return;
      }

      const newDimensions = calculateContainerDimensions(container, children);

      setNodes((currentNodes) =>
        currentNodes.map((node) => {
          if (node.id === containerId) {
            return {
              ...node,
              style: {
                ...node.style,
                width: newDimensions.width,
                height: newDimensions.height,
              },
            };
          }
          return node;
        })
      );
    },
    [nodes, setNodes, calculateContainerDimensions]
  );

  /**
   * Auto-position a node within a container
   */
  const autoPositionNode = useCallback(
    (nodeId: string, containerId: string, insertIndex: number = -1) => {
      const container = nodes.find((n) => n.id === containerId);
      if (!container) {
        return;
      }

      const isSequence = container.type === 'sequenceContainer';
      const children = nodes.filter((n) => n.parentNode === containerId);

      // If insertIndex is -1, append to end
      const effectiveIndex = insertIndex === -1 ? children.length : insertIndex;

      const newPosition = isSequence
        ? calculateSequencePosition(containerId, effectiveIndex)
        : calculateParallelPosition(containerId, effectiveIndex);

      setNodes((currentNodes) =>
        currentNodes.map((node) => {
          if (node.id === nodeId) {
            return {
              ...node,
              position: newPosition,
            };
          }
          return node;
        })
      );

      // Update container size if needed
      updateContainerSize(containerId);
    },
    [nodes, setNodes, calculateSequencePosition, calculateParallelPosition, updateContainerSize]
  );

  /**
   * Calculate new positions for all children to eliminate gaps
   */
  const calculateChildPositions = useCallback(
    (children: Node<NodeData>[], isSequence: boolean): Map<string, { x: number; y: number }> => {
      const updates = new Map<string, { x: number; y: number }>();

      let currentX = CONTAINER_PADDING;
      let currentY = CONTAINER_PADDING + 40;

      children.forEach((child) => {
        updates.set(child.id, { x: currentX, y: currentY });

        if (isSequence) {
          const { width } = getNodeDimensions(child);
          currentX += width + SEQUENCE_HORIZONTAL_SPACING;
        } else {
          const { height } = getNodeDimensions(child);
          currentY += height + PARALLEL_VERTICAL_SPACING;
        }
      });

      return updates;
    },
    [getNodeDimensions]
  );

  /**
   * Reposition all children in a container to eliminate gaps
   */
  const reorderChildren = useCallback(
    (containerId: string) => {
      const container = nodes.find((n) => n.id === containerId);
      if (!container) {
        return;
      }

      const isSequence = container.type === 'sequenceContainer';

      const children = nodes
        .filter((n) => n.parentNode === containerId)
        .sort((a, b) => (isSequence ? a.position.x - b.position.x : a.position.y - b.position.y));

      if (children.length === 0) {
        return;
      }

      const updates = calculateChildPositions(children, isSequence);

      setNodes((currentNodes) =>
        currentNodes.map((node) => {
          const newPos = updates.get(node.id);
          if (newPos) {
            return { ...node, position: newPos };
          }
          return node;
        })
      );

      // Update container size
      updateContainerSize(containerId);
    },
    [nodes, setNodes, calculateChildPositions, updateContainerSize]
  );

  return {
    autoPositionNode,
    reorderChildren,
    updateContainerSize,
  };
}
