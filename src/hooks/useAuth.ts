import { useCallback } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useAppDispatch, useAppSelector } from '@/hooks/redux';
import { loggedOut, selectCurrentUser } from '@/store/slices/authSlice';
import { notify } from '@/utils/toast';

export const useAuth = () => {
  const user = useAppSelector(selectCurrentUser);
  const dispatch = useAppDispatch();
  const queryClient = useQueryClient();

  const logout = useCallback(() => {
    dispatch(loggedOut());
    // Never let one user's cached data leak into the next session.
    queryClient.clear();
    notify.info('You have been signed out');
  }, [dispatch, queryClient]);

  return { user, isAuthenticated: user !== null, logout };
};
