/**
 * Structured logging with Pino
 *
 * Provides centralized logging configuration for the API server.
 * Uses pino-pretty in development for human-readable output.
 */
import pino from 'pino';

import { env } from './config/env';

export const logger = pino({
  level: env.LOG_LEVEL,
  transport:
    env.NODE_ENV !== 'production'
      ? {
          target: 'pino-pretty',
          options: {
            colorize: true,
          },
        }
      : undefined,
});

/**
 * Create a child logger with additional context
 */
export function createChildLogger(name: string) {
  return logger.child({ component: name });
}
