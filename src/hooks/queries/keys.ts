/** Central query-key factory so cache reads, writes and invalidations never drift apart. */
export const queryKeys = {
  tasks: { all: ['tasks'] as const },
  users: { all: ['users'] as const },
  activities: { all: ['activities'] as const },
  notifications: {
    all: ['notifications'] as const,
    byUser: (userId: string) => ['notifications', userId] as const,
  },
};
