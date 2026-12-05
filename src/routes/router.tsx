import { lazy } from 'react';
import { createBrowserRouter, Navigate } from 'react-router-dom';
import { ROUTES } from '@/constants';
import { RouteErrorFallback } from '@/components/feedback/RouteErrorFallback';
import { AppLayout } from '@/layouts/AppLayout';
import { AuthLayout } from '@/layouts/AuthLayout';
import { ProtectedRoute, PublicOnlyRoute } from './guards';

// Every page is code-split; layouts show skeletons while a chunk loads.
const page = <T extends string>(loader: () => Promise<Record<T, React.ComponentType>>, name: T) =>
  lazy(() => loader().then((module) => ({ default: module[name] })));

const LoginPage = page(() => import('@/pages/LoginPage'), 'LoginPage');
const RegisterPage = page(() => import('@/pages/RegisterPage'), 'RegisterPage');
const ForgotPasswordPage = page(() => import('@/pages/ForgotPasswordPage'), 'ForgotPasswordPage');
const DashboardPage = page(() => import('@/pages/DashboardPage'), 'DashboardPage');
const TasksPage = page(() => import('@/pages/TasksPage'), 'TasksPage');
const BoardPage = page(() => import('@/pages/BoardPage'), 'BoardPage');
const ActivityPage = page(() => import('@/pages/ActivityPage'), 'ActivityPage');
const TeamPage = page(() => import('@/pages/TeamPage'), 'TeamPage');
const NotFoundPage = page(() => import('@/pages/NotFoundPage'), 'NotFoundPage');

export const router = createBrowserRouter([
  {
    errorElement: <RouteErrorFallback />,
    children: [
      { index: true, element: <Navigate to={ROUTES.DASHBOARD} replace /> },
      {
        element: <PublicOnlyRoute />,
        children: [
          {
            element: <AuthLayout />,
            children: [
              { path: ROUTES.LOGIN, element: <LoginPage /> },
              { path: ROUTES.REGISTER, element: <RegisterPage /> },
              { path: ROUTES.FORGOT_PASSWORD, element: <ForgotPasswordPage /> },
            ],
          },
        ],
      },
      {
        element: <ProtectedRoute />,
        children: [
          {
            element: <AppLayout />,
            children: [
              { path: ROUTES.DASHBOARD, element: <DashboardPage /> },
              { path: ROUTES.TASKS, element: <TasksPage /> },
              { path: ROUTES.BOARD, element: <BoardPage /> },
              { path: ROUTES.ACTIVITY, element: <ActivityPage /> },
              { path: ROUTES.TEAM, element: <TeamPage /> },
            ],
          },
        ],
      },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
]);
