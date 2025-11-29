import { Link } from 'react-router-dom';

import type { WorkflowDefinition } from '../../lib/types';

interface WorkflowCardProps {
  workflow: WorkflowDefinition;
}

export function WorkflowCard({ workflow }: WorkflowCardProps) {
  return (
    <Link
      to={`/workflows/${workflow.id}`}
      className="block p-4 border border-gray-200 rounded-lg hover:border-blue-500 hover:shadow-md transition-all"
    >
      <h3 className="font-semibold text-gray-900">{workflow.name}</h3>
      {workflow.description && <p className="text-sm text-gray-600 mt-1">{workflow.description}</p>}
      <p className="text-xs text-gray-500 mt-2">
        Updated: {new Date(workflow.updatedAt).toLocaleDateString()}
      </p>
    </Link>
  );
}
