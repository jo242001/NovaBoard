import type { Activity, AuthUser, PublicUser, Task } from '@/types';

export const makeTask = (overrides: Partial<Task> = {}): Task => ({
  id: 'tsk_1',
  key: 'NB-1',
  title: 'Write documentation',
  description: 'Cover the setup and architecture.',
  status: 'todo',
  priority: 'medium',
  assigneeId: null,
  reporterId: 'u1',
  dueDate: null,
  tags: [],
  createdAt: '2026-01-01T10:00:00.000Z',
  updatedAt: '2026-01-01T10:00:00.000Z',
  completedAt: null,
  ...overrides,
});

export const makePublicUser = (overrides: Partial<PublicUser> = {}): PublicUser => ({
  id: 'u1',
  name: 'Alex Morgan',
  email: 'alex@example.com',
  role: 'admin',
  title: 'Engineering Manager',
  createdAt: '2025-01-01T10:00:00.000Z',
  ...overrides,
});

export const makeActivity = (overrides: Partial<Activity> = {}): Activity => ({
  id: 'act_1',
  actorId: 'u1',
  taskId: 'tsk_1',
  taskKey: 'NB-1',
  taskTitle: 'Write documentation',
  action: 'created',
  createdAt: '2026-01-01T10:00:00.000Z',
  ...overrides,
});

export const admin: AuthUser = {
  id: 'u1',
  name: 'Alex Morgan',
  email: 'admin@novaboard.com',
  role: 'admin',
};

export const member: AuthUser = {
  id: 'u2',
  name: 'Jane Cooper',
  email: 'jane@novaboard.com',
  role: 'user',
};
