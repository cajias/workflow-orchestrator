import { useCallback, useState } from 'react';
import type { Edge, Node } from 'reactflow';

import type { NodeData } from '../components/editor/FlowCanvas';

interface UsePropertiesPanelProps {
  nodes: Node<NodeData>[];
  edges: Edge[];
  setNodes: React.Dispatch<React.SetStateAction<Node<NodeData>[]>>;
  setEdges: React.Dispatch<React.SetStateAction<Edge[]>>;
}

export function usePropertiesPanel({ nodes, edges, setNodes, setEdges }: UsePropertiesPanelProps) {
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [selectedEdgeId, setSelectedEdgeId] = useState<string | null>(null);
  const [isPanelOpen, setIsPanelOpen] = useState(false);

  // Get the currently selected node
  const selectedNode = nodes.find((n) => n.id === selectedNodeId) || null;

  // Get the currently selected edge
  const selectedEdge = edges.find((e) => e.id === selectedEdgeId) || null;

  // Handle node selection
  const handleNodeSelect = useCallback((nodeId: string | null) => {
    setSelectedNodeId(nodeId);
    setSelectedEdgeId(null); // Clear edge selection
    setIsPanelOpen(!!nodeId);
  }, []);

  // Handle edge selection
  const handleEdgeSelect = useCallback((edgeId: string | null) => {
    setSelectedEdgeId(edgeId);
    setSelectedNodeId(null); // Clear node selection
    setIsPanelOpen(!!edgeId);
  }, []);

  // Clear selection
  const clearSelection = useCallback(() => {
    setSelectedNodeId(null);
    setSelectedEdgeId(null);
    setIsPanelOpen(false);
  }, []);

  // Update node data
  const updateNodeData = useCallback(
    (nodeId: string, data: Partial<NodeData>) => {
      setNodes((prevNodes) =>
        prevNodes.map((node) => {
          if (node.id === nodeId) {
            return {
              ...node,
              data: {
                ...node.data,
                ...data,
              },
            };
          }
          return node;
        })
      );
    },
    [setNodes]
  );

  // Update edge data
  const updateEdgeData = useCallback(
    (edgeId: string, data: Record<string, unknown>) => {
      setEdges((prevEdges) =>
        prevEdges.map((edge) => {
          if (edge.id === edgeId) {
            return {
              ...edge,
              data: {
                ...edge.data,
                ...data,
              },
            };
          }
          return edge;
        })
      );
    },
    [setEdges]
  );

  // Close panel
  const closePanel = useCallback(() => {
    setIsPanelOpen(false);
    // Don't clear selection immediately to allow reopening
  }, []);

  return {
    selectedNode,
    selectedEdge,
    isPanelOpen,
    handleNodeSelect,
    handleEdgeSelect,
    clearSelection,
    updateNodeData,
    updateEdgeData,
    closePanel,
  };
}
