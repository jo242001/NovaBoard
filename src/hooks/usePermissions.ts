import { useCallback } from 'react';
import { useAppSelector } from '@/hooks/redux';
import { selectCurrentUser } from '@/store/slices/authSlice';
import type { Permission } from '@/types';
import { hasPermission } from '@/utils/permissions';

/** Role-based UI gating. The mock API enforces the same rules server-side. */
export const usePermissions = () => {
  const role = useAppSelector(selectCurrentUser)?.role;
  const can = useCallback((permission: Permission) => hasPermission(role, permission), [role]);
  return { can, role };
};
