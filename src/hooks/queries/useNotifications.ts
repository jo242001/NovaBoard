import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { notificationService } from '@/services/notificationService';
import { useAppSelector } from '@/hooks/redux';
import { selectCurrentUser } from '@/store/slices/authSlice';
import type { Notification } from '@/types';
import { queryKeys } from './keys';

export const useNotificationsQuery = () => {
  const userId = useAppSelector(selectCurrentUser)?.id ?? '';
  return useQuery({
    queryKey: queryKeys.notifications.byUser(userId),
    queryFn: () => notificationService.list(userId),
    enabled: userId !== '',
    refetchInterval: 60_000,
  });
};

const useMarkRead = <TVariables>(
  mutationFn: (variables: TVariables, userId: string) => Promise<void>,
  patch: (notifications: Notification[], variables: TVariables) => Notification[],
) => {
  const queryClient = useQueryClient();
  const userId = useAppSelector(selectCurrentUser)?.id ?? '';
  const queryKey = queryKeys.notifications.byUser(userId);

  return useMutation({
    mutationFn: (variables: TVariables) => mutationFn(variables, userId),
    onMutate: async (variables) => {
      await queryClient.cancelQueries({ queryKey });
      const previous = queryClient.getQueryData<Notification[]>(queryKey);
      queryClient.setQueryData<Notification[]>(queryKey, (items) =>
        items ? patch(items, variables) : items,
      );
      return { previous };
    },
    onError: (_error, _variables, context) => {
      if (context?.previous) queryClient.setQueryData(queryKey, context.previous);
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey }),
  });
};

export const useMarkNotificationRead = () =>
  useMarkRead<string>(
    (id, userId) => notificationService.markRead(id, userId),
    (items, id) => items.map((item) => (item.id === id ? { ...item, read: true } : item)),
  );

export const useMarkAllNotificationsRead = () =>
  useMarkRead<void>(
    (_variables, userId) => notificationService.markAllRead(userId),
    (items) => items.map((item) => ({ ...item, read: true })),
  );
