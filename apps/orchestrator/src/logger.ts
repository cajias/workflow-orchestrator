/**
 * Application Logger
 *
 * Configured pino logger for structured JSON logging.
 */
import pino, { type Logger } from 'pino';

import { env } from './config/env';

export const logger: Logger = pino({
  level: env.LOG_LEVEL,
  formatters: {
    level: (label: string) => ({ level: label }),
  },
  timestamp: pino.stdTimeFunctions.isoTime,
});

export function createChildLogger(name: string): Logger {
  return logger.child({ component: name });
}
