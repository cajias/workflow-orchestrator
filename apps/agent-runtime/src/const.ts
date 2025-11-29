/**
 * Application constants
 */

// Server configuration
export const SERVER_PORT = process.env['PORT'] ? parseInt(process.env['PORT'], 10) : 3000;

// Workspace configuration
export const WORKSPACE_DIR_NAME = process.env['WORKSPACE_DIR'] || 'agent-workspace';
