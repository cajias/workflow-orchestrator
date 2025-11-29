import { useNavigate } from 'react-router-dom';

interface ActionButtonsProps {
  showJson: boolean;
  onToggleJson: () => void;
  isNew: boolean;
  onSave: () => void;
  onRun: () => void;
  isSaving: boolean;
  isRunning: boolean;
}

export function ActionButtons({
  showJson,
  onToggleJson,
  isNew,
  onSave,
  onRun,
  isSaving,
  isRunning,
}: ActionButtonsProps) {
  const navigate = useNavigate();

  return (
    <div className="flex gap-2">
      <button
        onClick={onToggleJson}
        className="px-4 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50"
      >
        {showJson ? 'Hide JSON' : 'Show JSON'}
      </button>
      {!isNew && (
        <button
          onClick={onRun}
          disabled={isRunning}
          className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 disabled:opacity-50"
        >
          Run
        </button>
      )}
      <button
        onClick={onSave}
        disabled={isSaving}
        className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50"
      >
        Save
      </button>
      <button
        onClick={() => navigate('/')}
        className="px-4 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50"
      >
        Close
      </button>
    </div>
  );
}
