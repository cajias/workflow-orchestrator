/**
 * Temporal Worker
 *
 * Starts a Temporal worker that polls for workflow and activity tasks.
 */
import { Worker, NativeConnection } from '@temporalio/worker';

import * as activities from './activities';
import { getTemporalConfig } from './config';

async function run(): Promise<void> {
  const config = getTemporalConfig();

  console.log('Starting Temporal worker...');
  console.log(`  Address: ${config.address}`);
  console.log(`  Namespace: ${config.namespace}`);
  console.log(`  Task Queue: ${config.taskQueue}`);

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

  console.log('Worker started. Listening for tasks...');

  // Start the worker (blocks until shutdown signal)
  await worker.run();
}

run().catch((err) => {
  console.error('Worker failed:', err);
  process.exit(1);
});
