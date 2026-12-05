export const APP_NAME = 'NovaBoard';
export const WORKSPACE_NAME = 'Acme Inc.';
export const TASK_KEY_PREFIX = 'NB';

export const STORAGE_KEYS = {
  SESSION: 'novaboard.session',
  THEME: 'novaboard.theme',
  SIDEBAR_COLLAPSED: 'novaboard.sidebar-collapsed',
  DATABASE: 'novaboard.db',
} as const;

export const DEMO_ACCOUNTS = [
  {
    role: 'admin',
    label: 'Admin',
    name: 'Alex Morgan',
    email: 'admin@novaboard.com',
    password: 'admin123',
  },
  {
    role: 'user',
    label: 'Member',
    name: 'Jane Cooper',
    email: 'jane@novaboard.com',
    password: 'user123',
  },
] as const;

export const LAYOUT = {
  SIDEBAR_WIDTH: 248,
  SIDEBAR_COLLAPSED_WIDTH: 64,
  TOPBAR_HEIGHT: 56,
  CONTENT_MAX_WIDTH: 1440,
} as const;
