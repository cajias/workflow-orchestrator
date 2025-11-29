import { Link } from 'react-router-dom';

import { useExecutions, useWorkflows } from '../lib/queries';

export function Dashboard() {
  const { data: workflows, isLoading: workflowsLoading } = useWorkflows();
  const { data: executions, isLoading: executionsLoading } = useExecutions();

  const recentExecutions = executions?.slice(0, 10) || [];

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

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Workflow Orchestrator</h1>
          <p className="mt-2 text-gray-600">Manage and monitor your agent workflows</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="bg-white rounded-lg shadow">
            <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
              <h2 className="text-xl font-semibold text-gray-900">Workflows</h2>
              <Link
                to="/workflows/new"
                className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 text-sm font-medium"
              >
                New Workflow
              </Link>
            </div>
            <div className="p-6">
              {workflowsLoading ? (
                <div className="text-center py-8 text-gray-500">Loading workflows...</div>
              ) : workflows && workflows.length > 0 ? (
                <div className="space-y-3">
                  {workflows.map((workflow) => (
                    <Link
                      key={workflow.id}
                      to={`/workflows/${workflow.id}`}
                      className="block p-4 border border-gray-200 rounded-lg hover:border-blue-500 hover:shadow-md transition-all"
                    >
                      <h3 className="font-semibold text-gray-900">{workflow.name}</h3>
                      {workflow.description && (
                        <p className="text-sm text-gray-600 mt-1">{workflow.description}</p>
                      )}
                      <p className="text-xs text-gray-500 mt-2">
                        Updated: {new Date(workflow.updatedAt).toLocaleDateString()}
                      </p>
                    </Link>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-gray-500">
                  No workflows yet. Create your first workflow to get started.
                </div>
              )}
            </div>
          </div>

          <div className="bg-white rounded-lg shadow">
            <div className="px-6 py-4 border-b border-gray-200">
              <h2 className="text-xl font-semibold text-gray-900">Recent Executions</h2>
            </div>
            <div className="p-6">
              {executionsLoading ? (
                <div className="text-center py-8 text-gray-500">Loading executions...</div>
              ) : recentExecutions.length > 0 ? (
                <div className="space-y-3">
                  {recentExecutions.map((execution) => (
                    <Link
                      key={execution.id}
                      to={`/executions/${execution.id}`}
                      className="block p-4 border border-gray-200 rounded-lg hover:border-blue-500 hover:shadow-md transition-all"
                    >
                      <div className="flex justify-between items-start">
                        <div>
                          <h3 className="font-semibold text-gray-900">{execution.workflowName}</h3>
                          <p className="text-xs text-gray-500 mt-1">
                            Started: {new Date(execution.startedAt).toLocaleString()}
                          </p>
                        </div>
                        <span
                          className={`px-2 py-1 text-xs font-medium rounded ${getStatusColor(execution.status)}`}
                        >
                          {execution.status}
                        </span>
                      </div>
                    </Link>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-gray-500">
                  No executions yet. Run a workflow to see results here.
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
