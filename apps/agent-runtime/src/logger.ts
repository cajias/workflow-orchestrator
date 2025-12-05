/**
 * Structured logging with Pino
 *
 * Provides centralized logging configuration for the agent runtime.
 * Uses pino-pretty in development for human-readable output.
 */
import pino from 'pino';

export const logger = pino({
  level: process.env['LOG_LEVEL'] || 'info',
  transport:
    process.env['NODE_ENV'] !== 'production'
      ? { target: 'pino-pretty', options: { colorize: true } }
      : undefined,
});

/**
 * Create a child logger with additional context
 */
export function createChildLogger(context: Record<string, unknown>) {
  return logger.child(context);
}
