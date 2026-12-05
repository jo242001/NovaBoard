import type { TaskStatus } from './task';

export type ActivityAction =
  'created' | 'updated' | 'status_changed' | 'assigned' | 'deleted' | 'restored';

export interface Activity {
  id: string;
  actorId: string;
  action: ActivityAction;
  taskId: string;
  taskKey: string;
  taskTitle: string;
  fromStatus?: TaskStatus;
  toStatus?: TaskStatus;
  assigneeId?: string | null;
  createdAt: string;
}

export type NotificationType = 'info' | 'success' | 'warning' | 'error';

export interface Notification {
  id: string;
  userId: string;
  type: NotificationType;
  title: string;
  message: string;
  read: boolean;
  createdAt: string;
  taskId?: string;
}
