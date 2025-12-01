import { useParams } from 'react-router-dom';
import styled from 'styled-components';

import { EditorHeader, FlowCanvas, NodeToolbar } from '../components/editor';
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
          showJson={editor.showJson}
          dsl={editor.getDsl()}
        />
      </EditorContent>
    </PageWrapper>
  );
}
