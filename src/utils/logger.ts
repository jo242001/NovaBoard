import { env } from '@/config/env';

type LogContext = Record<string, unknown> | unknown;

/**
 * Thin logging facade. Swap the implementation for Sentry, Datadog, etc.
 * without touching call sites.
 */
export const logger = {
  debug(message: string, context?: LogContext) {
    if (env.isDev) console.warn(`[debug] ${message}`, context ?? '');
  },
  warn(message: string, context?: LogContext) {
    console.warn(`[warn] ${message}`, context ?? '');
  },
  error(message: string, context?: LogContext) {
    console.error(`[error] ${message}`, context ?? '');
  },
};
