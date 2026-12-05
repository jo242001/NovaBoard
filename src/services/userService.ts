import type { PublicUser } from '@/types';
import { mockRequest } from './api/mockClient';
import { db } from './mock/db';

export const userService = {
  list: (): Promise<PublicUser[]> =>
    mockRequest(
      () =>
        db.users
          .map(({ password: _password, ...user }) => user)
          .sort((a, b) => a.name.localeCompare(b.name)),
      { latency: 250 },
    ),
};
