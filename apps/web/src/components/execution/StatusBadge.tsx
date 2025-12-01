import { Badge } from '../../design-system';
import type { ExecutionStatus } from '../../lib/utils';

interface StatusBadgeProps {
  status: ExecutionStatus;
}

type BadgeStatus = 'completed' | 'running' | 'failed' | 'pending' | 'cancelled';

function mapStatus(status: ExecutionStatus): BadgeStatus {
  const validStatuses: BadgeStatus[] = ['completed', 'running', 'failed', 'pending', 'cancelled'];
  if (validStatuses.includes(status as BadgeStatus)) {
    return status as BadgeStatus;
  }
  return 'pending';
}

export function StatusBadge({ status }: StatusBadgeProps) {
  return <Badge status={mapStatus(status)}>{status}</Badge>;
}
