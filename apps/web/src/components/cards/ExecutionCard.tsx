import { Link } from 'react-router-dom';

import type { WorkflowExecution } from '../../lib/types';
import { getStatusColor } from '../../lib/utils';

interface ExecutionCardProps {
  execution: WorkflowExecution;
}

export function ExecutionCard({ execution }: ExecutionCardProps) {
  return (
    <Link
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
  );
}
