import type { AuthUser } from '@/types';
import { hasPermission } from '@/utils/permissions';
import { ApiError } from './api/ApiError';
import { mockRequest } from './api/mockClient';
import { resetDatabase } from './mock/db';

export const workspaceService = {
  resetDemoData: (actor: AuthUser): Promise<void> =>
    mockRequest(() => {
      if (!hasPermission(actor.role, 'workspace:reset')) {
        throw new ApiError('FORBIDDEN', 'Only admins can reset workspace data.');
      }
      resetDatabase();
    }),
};
