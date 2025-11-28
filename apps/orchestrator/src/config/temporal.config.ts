/**
 * Temporal configuration
 */
export interface TemporalConfig {
  address: string;
  namespace: string;
  taskQueue: string;
}

export function getTemporalConfig(): TemporalConfig {
  return {
    address: process.env['TEMPORAL_ADDRESS'] || 'localhost:7233',
    namespace: process.env['TEMPORAL_NAMESPACE'] || 'default',
    taskQueue: process.env['TEMPORAL_TASK_QUEUE'] || 'workflow-orchestrator-queue',
  };
}
