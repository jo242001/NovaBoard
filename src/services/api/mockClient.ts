import { env } from '@/config/env';
import { persistDatabase } from '@/services/mock/db';
import { ApiError } from './ApiError';

interface MockRequestOptions {
  /** Base latency in ms; the actual delay is jittered ±40%. */
  latency?: number;
  /** Persist the mock database after the handler succeeds. */
  mutates?: boolean;
}

const sleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

const jitter = (ms: number) => Math.round(ms * (0.6 + Math.random() * 0.8));

/**
 * Simulates a network round-trip to a REST backend: latency, optional random
 * 503s (see `VITE_MOCK_FAILURE_RATE`), and structured cloning so callers can
 * never mutate the "server" state by reference.
 */
export async function mockRequest<T>(
  handler: () => T,
  { latency = env.mockLatencyMs, mutates = false }: MockRequestOptions = {},
): Promise<T> {
  await sleep(jitter(latency));

  if (env.mockFailureRate > 0 && Math.random() < env.mockFailureRate) {
    throw new ApiError(
      'SERVICE_UNAVAILABLE',
      'The server is temporarily unavailable. Please try again.',
    );
  }

  const result = handler();
  if (mutates) persistDatabase();
  return structuredClone(result);
}
