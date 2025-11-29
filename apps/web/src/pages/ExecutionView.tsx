import { useNavigate, useParams } from 'react-router-dom';

import { useCancelExecution, useExecution } from '../lib/queries';

export function ExecutionView() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data: execution, isLoading } = useExecution(id || '');
  const cancelExecution = useCancelExecution();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-gray-500">Loading execution...</div>
      </div>
    );
  }

  if (!execution) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-gray-500">Execution not found</div>
      </div>
    );
  }

  const handleCancel = async () => {
    if (id && confirm('Are you sure you want to cancel this execution?')) {
      try {
        await cancelExecution.mutateAsync(id);
      } catch (error) {
        console.error('Failed to cancel execution:', error);
      }
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'bg-green-100 text-green-800';
      case 'failed':
        return 'bg-red-100 text-red-800';
      case 'running':
        return 'bg-blue-100 text-blue-800';
      case 'cancelled':
        return 'bg-gray-100 text-gray-800';
      default:
        return 'bg-yellow-100 text-yellow-800';
    }
  };

  const isRunning = execution.status === 'running' || execution.status === 'pending';

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6 flex justify-between items-start">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">{execution.workflowName}</h1>
            <p className="mt-2 text-gray-600">Execution Details</p>
          </div>
          <div className="flex gap-2">
            {isRunning && (
              <button
                onClick={handleCancel}
                disabled={cancelExecution.isPending}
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

        <div className="bg-white rounded-lg shadow">
          <div className="px-6 py-4 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold text-gray-900">Status</h2>
              <span
                className={`px-3 py-1 text-sm font-medium rounded ${getStatusColor(execution.status)}`}
              >
                {execution.status}
              </span>
            </div>
          </div>

          <div className="p-6 space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <h3 className="text-sm font-medium text-gray-500">Execution ID</h3>
                <p className="mt-1 text-sm text-gray-900 font-mono">{execution.id}</p>
              </div>
              <div>
                <h3 className="text-sm font-medium text-gray-500">Workflow ID</h3>
                <p className="mt-1 text-sm text-gray-900 font-mono">{execution.workflowId}</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <h3 className="text-sm font-medium text-gray-500">Started At</h3>
                <p className="mt-1 text-sm text-gray-900">
                  {new Date(execution.startedAt).toLocaleString()}
                </p>
              </div>
              {execution.completedAt && (
                <div>
                  <h3 className="text-sm font-medium text-gray-500">Completed At</h3>
                  <p className="mt-1 text-sm text-gray-900">
                    {new Date(execution.completedAt).toLocaleString()}
                  </p>
                </div>
              )}
            </div>

            {execution.error && (
              <div className="bg-red-50 border border-red-200 rounded-md p-4">
                <h3 className="text-sm font-medium text-red-800 mb-2">Error</h3>
                <pre className="text-sm text-red-700 whitespace-pre-wrap">{execution.error}</pre>
              </div>
            )}

            {execution.input && Object.keys(execution.input).length > 0 && (
              <div>
                <h3 className="text-sm font-medium text-gray-500 mb-2">Input</h3>
                <pre className="bg-gray-50 border border-gray-200 rounded-md p-4 text-sm overflow-auto">
                  {JSON.stringify(execution.input, null, 2)}
                </pre>
              </div>
            )}

            {execution.output && Object.keys(execution.output).length > 0 && (
              <div>
                <h3 className="text-sm font-medium text-gray-500 mb-2">Output</h3>
                <pre className="bg-gray-50 border border-gray-200 rounded-md p-4 text-sm overflow-auto">
                  {JSON.stringify(execution.output, null, 2)}
                </pre>
              </div>
            )}

            {isRunning && (
              <div className="bg-blue-50 border border-blue-200 rounded-md p-4">
                <div className="flex items-center gap-2">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
                  <span className="text-sm text-blue-800">Execution in progress...</span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
