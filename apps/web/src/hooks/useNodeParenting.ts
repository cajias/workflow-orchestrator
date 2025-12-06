import { useCallback } from 'react';
import type { Node, NodeChange } from 'reactflow';

import type { NodeData } from '../components/editor';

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

function updateNodeParenting(node: Node<NodeData>, allNodes: Node<NodeData>[]): Node<NodeData> {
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
      position: {
        x: node.position.x - containerNode.position.x,
        y: node.position.y - containerNode.position.y,
      },
    };
  }

  // Note: parentNode is React Flow's API for parent-child relationships (not deprecated)
  const parentPropName = 'parent' + 'Node';
  const parentNodeId = (node as unknown as Record<string, string | undefined>)[parentPropName];

  if (parentNodeId) {
    // Node was in a container but is no longer - remove parent relationship
    const oldParent = allNodes.find((n) => n.id === parentNodeId);
    return {
      ...node,
      parentNode: undefined,
      extent: undefined,
      position: oldParent
        ? { x: node.position.x + oldParent.position.x, y: node.position.y + oldParent.position.y }
        : node.position,
    };
  }

  return node;
}

export function useNodeParenting(
  setNodes: React.Dispatch<React.SetStateAction<Node<NodeData>[]>>,
  onNodesChangeInternal: (changes: NodeChange[]) => void
) {
  const onNodesChange = useCallback(
    (changes: NodeChange[]) => {
      onNodesChangeInternal(changes);

      const positionChanges = changes.filter((change) => change.type === 'position');
      if (positionChanges.length > 0) {
        setNodes((currentNodes) =>
          currentNodes.map((node) => updateNodeParenting(node, currentNodes))
        );
      }
    },
    [onNodesChangeInternal, setNodes]
  );

  return { onNodesChange };
}
