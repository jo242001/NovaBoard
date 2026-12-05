import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { userService } from '@/services/userService';
import type { PublicUser } from '@/types';
import { queryKeys } from './keys';

const EMPTY_USERS: PublicUser[] = [];

export const useUsersQuery = () =>
  useQuery({
    queryKey: queryKeys.users.all,
    queryFn: () => userService.list(),
    staleTime: 5 * 60_000,
  });

/** Users plus an id -> user lookup, memoised for cheap per-row access. */
export const useUserDirectory = () => {
  const { data, isPending, isError } = useUsersQuery();
  const users = data ?? EMPTY_USERS;
  const byId = useMemo(() => new Map(users.map((user) => [user.id, user])), [users]);
  return { users, byId, isPending, isError };
};
