/**
 * Agent Runtime
 *
 * WebSocket server for running Claude Code agents in isolated containers.
 */
export * from './message-types';
export * from './const';

// Start server when run directly
import './server';
