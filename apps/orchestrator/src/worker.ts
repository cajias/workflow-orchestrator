/**
 * Temporal Worker
 *
 * Starts a Temporal worker that polls for workflow and activity tasks.
 */
import { Worker, NativeConnection } from '@temporalio/worker';

import * as activities from './activities';
import { getTemporalConfig } from './config';
import { createChildLogger } from './logger';

const log = createChildLogger('worker');

async function run(): Promise<void> {
  const config = getTemporalConfig();

  log.info({ config }, 'Starting Temporal worker');

  // Create connection to Temporal server
  const connection = await NativeConnection.connect({
    address: config.address,
  });

  // Create and run the worker
  const worker = await Worker.create({
    connection,
    namespace: config.namespace,
    taskQueue: config.taskQueue,
    workflowsPath: require.resolve('./workflows'),
    activities,
  });

  log.info('Worker started, listening for tasks');

  // Start the worker (blocks until shutdown signal)
  await worker.run();
}

run().catch((err: unknown) => {
  log.fatal({ err }, 'Worker failed');
  process.exit(1);
});
