import type { Activity } from '@/types';
import { mockRequest } from './api/mockClient';
import { db } from './mock/db';

export const activityService = {
  list: (): Promise<Activity[]> =>
    mockRequest(() => [...db.activities].sort((a, b) => b.createdAt.localeCompare(a.createdAt)), {
      latency: 350,
    }),
};
