import React, { useCallback } from 'react';
import type { Edge, Node } from 'reactflow';
import { useParams } from 'react-router-dom';
import styled from 'styled-components';

import { EditorHeader, FlowCanvas, NodeToolbar } from '../components/editor';
import type { NodeData } from '../components/editor/FlowCanvas';
import { PropertiesPanel } from '../components/editor/PropertiesPanel';
import { AgentTaskModal } from '../components/editor/AgentTaskModal';
import { EdgePermissionModal } from '../components/editor/EdgePermissionModal';
import { ToolModal } from '../components/editor/ToolModal';
import { usePropertiesPanel } from '../hooks/usePropertiesPanel';
import { useWorkflowEditor } from '../hooks/useWorkflowEditor';

const PageWrapper = styled.div`
  height: 100vh;
  display: flex;
  flex-direction: column;
  background-color: ${({ theme }) => theme.colors.background};
`;

const EditorContent = styled.div`
  flex: 1;
  display: flex;
  overflow: hidden;
  position: relative;
`;

function getAgentModalData(editingNode: ReturnType<typeof useWorkflowEditor>['editingNode']) {
  if (!editingNode?.data) return undefined;
  return {
    name: editingNode.data.name || '',
    prompt: editingNode.data.prompt || '',
    agentType: editingNode.data.agentType || 'claude',
    model: editingNode.data.model || 'claude-sonnet-4',
    timeout: editingNode.data.timeout,
  };
}

function getToolModalData(
  editingToolNode: ReturnType<typeof useWorkflowEditor>['editingToolNode']
) {
  if (!editingToolNode?.data) return undefined;
  return {
    name: editingToolNode.data.name || '',
    toolType: editingToolNode.data.toolType || 'Read',
    description: editingToolNode.data.description,
    serverName: editingToolNode.data.serverName,
  };
}

type EditorType = ReturnType<typeof useWorkflowEditor>;

function WorkflowModals({ editor }: { editor: EditorType }) {
  return (
    <>
      <AgentTaskModal
        isOpen={editor.isModalOpen}
        onClose={editor.handleModalClose}
        onSave={editor.handleModalSave}
        initialData={getAgentModalData(editor.editingNode)}
      />
      <ToolModal
        isOpen={editor.isToolModalOpen}
        onClose={editor.handleToolModalClose}
        onSave={editor.handleToolModalSave}
        initialData={getToolModalData(editor.editingToolNode)}
      />
      <EdgePermissionModal
        isOpen={editor.isEdgePermissionModalOpen}
        onClose={editor.handleEdgePermissionClose}
        onSave={editor.handleEdgePermissionSave}
        agentName={editor.agentNodeName}
        toolName={editor.toolNodeName}
      />
    </>
  );
}

function EditorCanvas({
  editor,
  propertiesPanel,
  handleMcpDragStart,
  handleNodeClick,
  handleEdgeClick,
  handlePaneClick,
}: {
  editor: EditorType;
  propertiesPanel: ReturnType<typeof usePropertiesPanel>;
  handleMcpDragStart: (event: React.DragEvent) => void;
  handleNodeClick: (event: React.MouseEvent, node: Node<NodeData>) => void;
  handleEdgeClick: (event: React.MouseEvent, edge: Edge) => void;
  handlePaneClick: () => void;
}) {
  return (
    <EditorContent>
      <NodeToolbar onAddNode={editor.addNode} onMcpDragStart={handleMcpDragStart} />
      <FlowCanvas
        nodes={editor.nodes}
        edges={editor.edges}
        onNodesChange={editor.onNodesChange}
        onEdgesChange={editor.onEdgesChange}
        onConnect={editor.onConnect}
        onNodeClick={handleNodeClick}
        onNodeDrag={(event, node) => editor.onNodeDrag(event, node, editor.nodes)}
        onNodeDragStart={(event, node) => editor.onNodeDragStart(event, node, editor.nodes)}
        onNodeDragStop={(event, node) => editor.onNodeDragStop(event, node, editor.nodes)}
        onEdgeClick={handleEdgeClick}
        onPaneClick={handlePaneClick}
        onMcpDrop={editor.addMcpNode}
        showJson={editor.showJson}
        dsl={editor.getDsl()}
      />
      <PropertiesPanel
        selectedNode={propertiesPanel.selectedNode}
        selectedEdge={propertiesPanel.selectedEdge}
        onNodeUpdate={propertiesPanel.updateNodeData}
        onEdgeUpdate={propertiesPanel.updateEdgeData}
        onClose={propertiesPanel.closePanel}
        isOpen={propertiesPanel.isPanelOpen}
      />
    </EditorContent>
  );
}

function useEditorHandlers(
  editor: EditorType,
  propertiesPanel: ReturnType<typeof usePropertiesPanel>
) {
  const handleMcpDragStart = useCallback((event: React.DragEvent) => {
    event.dataTransfer.effectAllowed = 'copy';
  }, []);
  const handleNodeClick = useCallback(
    (event: React.MouseEvent, node: Node<NodeData>) => {
      if (node.type !== 'agent' && node.type !== 'tool') {
        propertiesPanel.handleNodeSelect(node.id);
      }
      editor.onNodeClick?.(event, node);
    },
    [propertiesPanel, editor]
  );
  const handleEdgeClick = useCallback(
    (_event: React.MouseEvent, edge: Edge) => {
      propertiesPanel.handleEdgeSelect(edge.id);
    },
    [propertiesPanel]
  );
  const handlePaneClick = useCallback(() => {
    propertiesPanel.clearSelection();
  }, [propertiesPanel]);
  return { handleMcpDragStart, handleNodeClick, handleEdgeClick, handlePaneClick };
}

export function WorkflowEditor() {
  const { id } = useParams<{ id: string }>();
  const editor = useWorkflowEditor(id);
  const propertiesPanel = usePropertiesPanel({
    nodes: editor.nodes,
    edges: editor.edges,
    setNodes: editor.setNodes,
    setEdges: editor.setEdges,
  });
  const { handleMcpDragStart, handleNodeClick, handleEdgeClick, handlePaneClick } =
    useEditorHandlers(editor, propertiesPanel);
  return (
    <PageWrapper>
      <EditorHeader
        name={editor.name}
        description={editor.description}
        onNameChange={editor.setName}
        onDescriptionChange={editor.setDescription}
        showJson={editor.showJson}
        onToggleJson={() => editor.setShowJson(!editor.showJson)}
        isNew={editor.isNew}
        onSave={editor.handleSave}
        onRun={editor.handleRun}
        isSaving={editor.isSaving}
        isRunning={editor.isRunning}
      />
      <EditorCanvas
        editor={editor}
        propertiesPanel={propertiesPanel}
        handleMcpDragStart={handleMcpDragStart}
        handleNodeClick={handleNodeClick}
        handleEdgeClick={handleEdgeClick}
        handlePaneClick={handlePaneClick}
      />
      <WorkflowModals editor={editor} />
    </PageWrapper>
  );
}
