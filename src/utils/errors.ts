const FALLBACK_MESSAGE = 'Something went wrong. Please try again.';

export const getErrorMessage = (error: unknown, fallback = FALLBACK_MESSAGE): string => {
  if (error instanceof Error && error.message) return error.message;
  if (typeof error === 'string' && error.trim()) return error;
  return fallback;
};

export const toError = (value: unknown): Error =>
  value instanceof Error ? value : new Error(getErrorMessage(value));
