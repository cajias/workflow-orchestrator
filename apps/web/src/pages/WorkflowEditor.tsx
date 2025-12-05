import { useParams } from 'react-router-dom';
import styled from 'styled-components';

import { EditorHeader, FlowCanvas, NodeToolbar } from '../components/editor';
import { AgentTaskModal } from '../components/editor/AgentTaskModal';
import { EdgePermissionModal } from '../components/editor/EdgePermissionModal';
import { ToolModal } from '../components/editor/ToolModal';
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

export function WorkflowEditor() {
  const { id } = useParams<{ id: string }>();
  const editor = useWorkflowEditor(id);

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
      <EditorContent>
        <NodeToolbar onAddNode={editor.addNode} />
        <FlowCanvas
          nodes={editor.nodes}
          edges={editor.edges}
          onNodesChange={editor.onNodesChange}
          onEdgesChange={editor.onEdgesChange}
          onConnect={editor.onConnect}
          onNodeClick={editor.onNodeClick}
          showJson={editor.showJson}
          dsl={editor.getDsl()}
        />
      </EditorContent>
      <WorkflowModals editor={editor} />
    </PageWrapper>
  );
}
