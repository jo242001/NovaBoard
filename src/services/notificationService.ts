import type { Notification } from '@/types';
import { ApiError } from './api/ApiError';
import { mockRequest } from './api/mockClient';
import { db } from './mock/db';

export const notificationService = {
  list: (userId: string): Promise<Notification[]> =>
    mockRequest(
      () =>
        db.notifications
          .filter((notification) => notification.userId === userId)
          .sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
      { latency: 250 },
    ),

  markRead: (id: string, userId: string): Promise<void> =>
    mockRequest(
      () => {
        const notification = db.notifications.find((n) => n.id === id && n.userId === userId);
        if (!notification) throw new ApiError('NOT_FOUND', 'Notification not found.');
        notification.read = true;
      },
      { latency: 150, mutates: true },
    ),

  markAllRead: (userId: string): Promise<void> =>
    mockRequest(
      () => {
        db.notifications.forEach((notification) => {
          if (notification.userId === userId) notification.read = true;
        });
      },
      { latency: 150, mutates: true },
    ),
};
