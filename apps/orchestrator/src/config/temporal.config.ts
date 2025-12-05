/**
 * Temporal configuration
 */
import { env } from './env';

export interface TemporalConfig {
  address: string;
  namespace: string;
  taskQueue: string;
}

export function getTemporalConfig(): TemporalConfig {
  return {
    address: env.TEMPORAL_ADDRESS,
    namespace: env.TEMPORAL_NAMESPACE,
    taskQueue: env.TEMPORAL_TASK_QUEUE,
  };
}
