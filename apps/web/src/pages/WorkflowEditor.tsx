import { useParams } from 'react-router-dom';

import { EditorHeader, FlowCanvas, NodeToolbar } from '../components/editor';
import { useWorkflowEditor } from '../hooks/useWorkflowEditor';

export function WorkflowEditor() {
  const { id } = useParams<{ id: string }>();
  const editor = useWorkflowEditor(id);

  return (
    <div className="h-screen flex flex-col bg-gray-50">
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
      <div className="flex-1 flex">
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
      </div>
    </div>
  );
}
