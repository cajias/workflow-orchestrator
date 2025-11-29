import { useNavigate } from 'react-router-dom';

interface ExecutionHeaderProps {
  workflowName: string;
  isRunning: boolean;
  onCancel: () => void;
  isCancelling: boolean;
}

export function ExecutionHeader({
  workflowName,
  isRunning,
  onCancel,
  isCancelling,
}: ExecutionHeaderProps) {
  const navigate = useNavigate();

  return (
    <div className="mb-6 flex justify-between items-start">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">{workflowName}</h1>
        <p className="mt-2 text-gray-600">Execution Details</p>
      </div>
      <div className="flex gap-2">
        {isRunning && (
          <button
            onClick={onCancel}
            disabled={isCancelling}
            className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 disabled:opacity-50"
          >
            Cancel
          </button>
        )}
        <button
          onClick={() => navigate('/')}
          className="px-4 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50"
        >
          Back to Dashboard
        </button>
      </div>
    </div>
  );
}
