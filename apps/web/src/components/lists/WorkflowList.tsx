import { Link } from 'react-router-dom';

import type { WorkflowDefinition } from '../../lib/types';
import { WorkflowCard } from '../cards';

interface WorkflowListProps {
  workflows: WorkflowDefinition[] | undefined;
  isLoading: boolean;
}

export function WorkflowList({ workflows, isLoading }: WorkflowListProps) {
  return (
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
        {isLoading ? (
          <div className="text-center py-8 text-gray-500">Loading workflows...</div>
        ) : workflows && workflows.length > 0 ? (
          <div className="space-y-3">
            {workflows.map((workflow) => (
              <WorkflowCard key={workflow.id} workflow={workflow} />
            ))}
          </div>
        ) : (
          <div className="text-center py-8 text-gray-500">
            No workflows yet. Create your first workflow to get started.
          </div>
        )}
      </div>
    </div>
  );
}
