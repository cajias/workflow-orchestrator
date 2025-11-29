import { ExecutionList, WorkflowList } from '../components/lists';
import { useExecutions, useWorkflows } from '../lib/queries';

export function Dashboard() {
  const { data: workflows, isLoading: workflowsLoading } = useWorkflows();
  const { data: executions, isLoading: executionsLoading } = useExecutions();

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Workflow Orchestrator</h1>
          <p className="mt-2 text-gray-600">Manage and monitor your agent workflows</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <WorkflowList workflows={workflows} isLoading={workflowsLoading} />
          <ExecutionList executions={executions} isLoading={executionsLoading} limit={10} />
        </div>
      </div>
    </div>
  );
}
