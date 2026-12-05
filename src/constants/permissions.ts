import type { Permission, UserRole } from '@/types';

export const ROLE_PERMISSIONS: Record<UserRole, readonly Permission[]> = {
  admin: ['task:create', 'task:update', 'task:delete', 'workspace:reset'],
  user: ['task:create', 'task:update'],
};

export const ROLE_LABELS: Record<UserRole, string> = {
  admin: 'Admin',
  user: 'Member',
};
