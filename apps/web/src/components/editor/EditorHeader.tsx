import { ActionButtons } from './ActionButtons';
import { WorkflowInputs } from './WorkflowInputs';

interface EditorHeaderProps {
  name: string;
  description: string;
  onNameChange: (name: string) => void;
  onDescriptionChange: (description: string) => void;
  showJson: boolean;
  onToggleJson: () => void;
  isNew: boolean;
  onSave: () => void;
  onRun: () => void;
  isSaving: boolean;
  isRunning: boolean;
}

export function EditorHeader({
  name,
  description,
  onNameChange,
  onDescriptionChange,
  showJson,
  onToggleJson,
  isNew,
  onSave,
  onRun,
  isSaving,
  isRunning,
}: EditorHeaderProps) {
  return (
    <div className="bg-white border-b border-gray-200 px-6 py-4">
      <div className="flex items-center justify-between">
        <WorkflowInputs
          name={name}
          description={description}
          onNameChange={onNameChange}
          onDescriptionChange={onDescriptionChange}
        />
        <ActionButtons
          showJson={showJson}
          onToggleJson={onToggleJson}
          isNew={isNew}
          onSave={onSave}
          onRun={onRun}
          isSaving={isSaving}
          isRunning={isRunning}
        />
      </div>
    </div>
  );
}
