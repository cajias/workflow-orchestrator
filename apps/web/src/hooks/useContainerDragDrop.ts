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

function checkPointInNode(point: { x: number; y: number }, node: Node): boolean {
  const width = typeof node.style?.width === 'number' ? node.style.width : node.width || 300;
  const height = typeof node.style?.height === 'number' ? node.style.height : node.height || 150;
  return (
    point.x >= node.position.x &&
    point.x <= node.position.x + width &&
    point.y >= node.position.y &&
    point.y <= node.position.y + height
  );
}

function calculateNestingDepth(containerId: string, nodes: Node<NodeData>[]): number {
  let depth = 0;
  let parent = nodes.find((n) => n.id === containerId)?.parentNode;
  while (parent) {
    depth++;
    parent = nodes.find((n) => n.id === parent)?.parentNode;
  }
  return depth;
}

function getDropPositionInContainer(
  container: Node<NodeData>,
  dragPosition: { x: number; y: number },
  nodes: Node<NodeData>[]
): { position: 'start' | 'middle' | 'end'; insertIndex: number } {
  const children = nodes.filter((n) => n.parentNode === container.id);
  if (children.length === 0) return { position: 'middle', insertIndex: 0 };
  const isSequence = container.type === 'sequenceContainer';
  const sortedChildren = [...children].sort((a, b) =>
    isSequence ? a.position.x - b.position.x : a.position.y - b.position.y
  );
  const relativeX = dragPosition.x - container.position.x;
  const relativeY = dragPosition.y - container.position.y;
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
}

export function useContainerDragDrop({ nodes, onDrop }: UseContainerDragDropOptions) {
  const [dragOverState, setDragOverState] = useState<DragOverState>({
    containerId: null,
    isHovering: false,
    dropZonePosition: null,
    insertIndex: null,
  });
  const [draggingNodeId, setDraggingNodeId] = useState<string | null>(null);
  const isPointInNode = useCallback(
    (point: { x: number; y: number }, node: Node) => checkPointInNode(point, node),
    []
  );

  const findContainerUnderNode = useCallback(
    (nodeId: string, position: { x: number; y: number }): Node<NodeData> | null => {
      const containers = nodes.filter(
        (n) => (n.type === 'sequenceContainer' || n.type === 'parallelContainer') && n.id !== nodeId
      );
      let deepestContainer: Node<NodeData> | null = null;
      let maxDepth = -1;
      for (const container of containers) {
        if (isPointInNode(position, container)) {
          const depth = calculateNestingDepth(container.id, nodes);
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

  const calculateDropPosition = useCallback(
    (container: Node<NodeData>, dragPosition: { x: number; y: number }) =>
      getDropPositionInContainer(container, dragPosition, nodes),
    [nodes]
  );

  const onNodeDragStart: NodeDragHandler = useCallback((_event, node) => {
    setDraggingNodeId(node.id);
  }, []);
  const onNodeDrag: NodeDragHandler = useCallback(
    (_event, node) => {
      if (node.type === 'sequenceContainer' || node.type === 'parallelContainer') return;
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
  const onNodeDragStop: NodeDragHandler = useCallback(
    (_event, node) => {
      const { containerId } = dragOverState;
      if (containerId && onDrop) onDrop(node.id, containerId, node.position);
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
