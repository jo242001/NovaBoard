export const ROUTES = {
  LOGIN: '/login',
  REGISTER: '/register',
  FORGOT_PASSWORD: '/forgot-password',
  DASHBOARD: '/dashboard',
  TASKS: '/tasks',
  BOARD: '/kanban',
  ACTIVITY: '/activity',
  TEAM: '/team',
} as const;

export type AppRoute = (typeof ROUTES)[keyof typeof ROUTES];
