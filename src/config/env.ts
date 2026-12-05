const toNumber = (value: string | undefined, fallback: number): number => {
  if (value === undefined || value.trim() === '') return fallback;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
};

const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max);

export const env = {
  isDev: import.meta.env.DEV,
  mockLatencyMs: Math.max(0, toNumber(import.meta.env.VITE_MOCK_LATENCY_MS, 450)),
  mockFailureRate: clamp(toNumber(import.meta.env.VITE_MOCK_FAILURE_RATE, 0), 0, 1),
} as const;
