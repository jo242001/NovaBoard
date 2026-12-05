import { logger } from './logger';

const hasStorage = (): boolean => {
  try {
    return typeof window !== 'undefined' && window.localStorage !== undefined;
  } catch {
    return false;
  }
};

/** JSON-safe localStorage wrapper that never throws (private mode, quota, SSR). */
export const storage = {
  get<T>(key: string): T | null {
    if (!hasStorage()) return null;
    try {
      const raw = window.localStorage.getItem(key);
      return raw === null ? null : (JSON.parse(raw) as T);
    } catch (error) {
      logger.warn(`Failed to read "${key}" from storage`, error);
      return null;
    }
  },

  set<T>(key: string, value: T): void {
    if (!hasStorage()) return;
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
      logger.warn(`Failed to write "${key}" to storage`, error);
    }
  },

  remove(key: string): void {
    if (!hasStorage()) return;
    try {
      window.localStorage.removeItem(key);
    } catch (error) {
      logger.warn(`Failed to remove "${key}" from storage`, error);
    }
  },
};
