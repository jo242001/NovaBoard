import { STORAGE_KEYS } from '@/constants';
import { storage } from '@/utils/storage';
import { createSeedDatabase, MOCK_DB_VERSION, type MockDatabase } from './seed';

const loadDatabase = (): MockDatabase => {
  const stored = storage.get<MockDatabase>(STORAGE_KEYS.DATABASE);
  if (stored?.version === MOCK_DB_VERSION && Array.isArray(stored.tasks)) return stored;
  return createSeedDatabase();
};

/**
 * In-browser "server" state. Only the service layer may touch this module;
 * UI code talks to services, never to the database directly.
 */
export const db: MockDatabase = loadDatabase();

export const persistDatabase = (): void => {
  storage.set(STORAGE_KEYS.DATABASE, db);
};

export const resetDatabase = (): void => {
  Object.assign(db, createSeedDatabase());
  persistDatabase();
};
