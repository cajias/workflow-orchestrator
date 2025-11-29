import type { ExecutionStatus } from '../../lib/utils';
import { getStatusColor } from '../../lib/utils';

interface StatusBadgeProps {
  status: ExecutionStatus;
}

export function StatusBadge({ status }: StatusBadgeProps) {
  return (
    <span className={`px-3 py-1 text-sm font-medium rounded ${getStatusColor(status)}`}>
      {status}
    </span>
  );
}
