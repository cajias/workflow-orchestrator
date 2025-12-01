import type { WorkflowExecution } from '../../lib/types';

import { InfoField } from './InfoField';
import { StatusBadge } from './StatusBadge';

interface ExecutionDetailsProps {
  execution: WorkflowExecution;
}

function JsonPreview({ label, data }: { label: string; data: Record<string, unknown> }) {
  return (
    <div>
      <h3 className="text-sm font-medium text-gray-500 mb-2">{label}</h3>
      <pre className="bg-gray-50 border border-gray-200 rounded-md p-4 text-sm overflow-auto">
        {JSON.stringify(data, null, 2)}
      </pre>
    </div>
  );
}

export function ExecutionDetails({ execution }: ExecutionDetailsProps) {
  const isRunning = execution.status === 'running' || execution.status === 'pending';
  const hasInput = execution.input && Object.keys(execution.input).length > 0;
  const hasOutput = execution.output && Object.keys(execution.output).length > 0;

  return (
    <div className="bg-white rounded-lg shadow">
      <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
        <h2 className="text-xl font-semibold text-gray-900">Status</h2>
        <StatusBadge status={execution.status} />
      </div>

      <div className="p-6 space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <InfoField label="Execution ID" value={execution.id} mono />
          <InfoField label="Workflow ID" value={execution.workflowId} mono />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <InfoField label="Started At" value={new Date(execution.startedAt).toLocaleString()} />
          {execution.completedAt && (
            <InfoField
              label="Completed At"
              value={new Date(execution.completedAt).toLocaleString()}
            />
          )}
        </div>

        {execution.error && (
          <div className="bg-red-50 border border-red-200 rounded-md p-4">
            <h3 className="text-sm font-medium text-red-800 mb-2">Error</h3>
            <pre className="text-sm text-red-700 whitespace-pre-wrap">{execution.error}</pre>
          </div>
        )}

        {hasInput && execution.input && <JsonPreview label="Input" data={execution.input} />}
        {hasOutput && execution.output && <JsonPreview label="Output" data={execution.output} />}

        {isRunning && (
          <div className="bg-blue-50 border border-blue-200 rounded-md p-4 flex items-center gap-2">
            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
            <span className="text-sm text-blue-800">Execution in progress...</span>
          </div>
        )}
      </div>
    </div>
  );
}
