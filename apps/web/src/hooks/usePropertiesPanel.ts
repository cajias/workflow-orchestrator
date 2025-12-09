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
  const selectedNode = nodes.find((n) => n.id === selectedNodeId) || null;
  const selectedEdge = edges.find((e) => e.id === selectedEdgeId) || null;
  const handleNodeSelect = useCallback((nodeId: string | null) => {
    setSelectedNodeId(nodeId);
    setSelectedEdgeId(null);
    setIsPanelOpen(!!nodeId);
  }, []);
  const handleEdgeSelect = useCallback((edgeId: string | null) => {
    setSelectedEdgeId(edgeId);
    setSelectedNodeId(null);
    setIsPanelOpen(!!edgeId);
  }, []);
  const clearSelection = useCallback(() => {
    setSelectedNodeId(null);
    setSelectedEdgeId(null);
    setIsPanelOpen(false);
  }, []);
  const updateNodeData = useCallback(
    (nodeId: string, data: Partial<NodeData>) => {
      setNodes((prevNodes) =>
        prevNodes.map((node) =>
          node.id === nodeId ? { ...node, data: { ...node.data, ...data } } : node
        )
      );
    },
    [setNodes]
  );
  const updateEdgeData = useCallback(
    (edgeId: string, data: Record<string, unknown>) => {
      setEdges((prevEdges) =>
        prevEdges.map((edge) =>
          edge.id === edgeId ? { ...edge, data: { ...edge.data, ...data } } : edge
        )
      );
    },
    [setEdges]
  );
  const closePanel = useCallback(() => {
    setIsPanelOpen(false);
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
