import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { ROUTES } from '@/constants';
import { useAppSelector } from '@/hooks/redux';
import { selectCurrentUser } from '@/store/slices/authSlice';
import type { UserRole } from '@/types';

interface LocationState {
  from?: { pathname: string; search?: string };
}

/** Requires a session; optionally restricts to specific roles. */
export const ProtectedRoute = ({ roles }: { roles?: readonly UserRole[] }) => {
  const user = useAppSelector(selectCurrentUser);
  const location = useLocation();

  if (!user) {
    return (
      <Navigate to={ROUTES.LOGIN} replace state={{ from: location } satisfies LocationState} />
    );
  }
  if (roles && !roles.includes(user.role)) {
    return <Navigate to={ROUTES.DASHBOARD} replace />;
  }
  return <Outlet />;
};

/** Login / register screens: signed-in users are sent to where they were headed. */
export const PublicOnlyRoute = () => {
  const user = useAppSelector(selectCurrentUser);
  const location = useLocation();

  if (user) {
    const from = (location.state as LocationState | null)?.from;
    return (
      <Navigate to={from ? `${from.pathname}${from.search ?? ''}` : ROUTES.DASHBOARD} replace />
    );
  }
  return <Outlet />;
};
