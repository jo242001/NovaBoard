import { ROLE_PERMISSIONS } from '@/constants';
import type { Permission, UserRole } from '@/types';

export const hasPermission = (role: UserRole | undefined, permission: Permission): boolean =>
  role !== undefined && ROLE_PERMISSIONS[role].includes(permission);
