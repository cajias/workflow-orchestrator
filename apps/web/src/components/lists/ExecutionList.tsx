import type { WorkflowExecution } from '../../lib/types';
import { ExecutionCard } from '../cards';

interface ExecutionListProps {
  executions: WorkflowExecution[] | undefined;
  isLoading: boolean;
  limit?: number;
}

export function ExecutionList({ executions, isLoading, limit }: ExecutionListProps) {
  const displayExecutions = limit ? executions?.slice(0, limit) : executions;

  return (
    <div className="bg-white rounded-lg shadow">
      <div className="px-6 py-4 border-b border-gray-200">
        <h2 className="text-xl font-semibold text-gray-900">Recent Executions</h2>
      </div>
      <div className="p-6">
        {isLoading ? (
          <div className="text-center py-8 text-gray-500">Loading executions...</div>
        ) : displayExecutions && displayExecutions.length > 0 ? (
          <div className="space-y-3">
            {displayExecutions.map((execution) => (
              <ExecutionCard key={execution.id} execution={execution} />
            ))}
          </div>
        ) : (
          <div className="text-center py-8 text-gray-500">
            No executions yet. Run a workflow to see results here.
          </div>
        )}
      </div>
    </div>
  );
}
