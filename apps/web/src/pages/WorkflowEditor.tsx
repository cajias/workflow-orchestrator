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

      <AgentTaskModal
        isOpen={editor.isModalOpen}
        onClose={editor.handleModalClose}
        onSave={editor.handleModalSave}
        initialData={
          editor.editingNode?.data
            ? {
                name: editor.editingNode.data.name || '',
                prompt: editor.editingNode.data.prompt || '',
                agentType: editor.editingNode.data.agentType || 'claude',
                model: editor.editingNode.data.model || 'claude-sonnet-4',
                timeout: editor.editingNode.data.timeout,
              }
            : undefined
        }
      />

      <ToolModal
        isOpen={editor.isToolModalOpen}
        onClose={editor.handleToolModalClose}
        onSave={editor.handleToolModalSave}
        initialData={
          editor.editingToolNode?.data
            ? {
                name: editor.editingToolNode.data.name || '',
                toolType: editor.editingToolNode.data.toolType || 'Read',
                description: editor.editingToolNode.data.description,
              }
            : undefined
        }
      />

      <EdgePermissionModal
        isOpen={editor.isEdgePermissionModalOpen}
        onClose={editor.handleEdgePermissionClose}
        onSave={editor.handleEdgePermissionSave}
        agentName={editor.agentNodeName}
        toolName={editor.toolNodeName}
      />
    </PageWrapper>
  );
}
