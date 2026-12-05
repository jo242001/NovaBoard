import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Box, Stack } from '@mui/material';
import { MemberCard } from '@/components/team/MemberCard';
import { PageHeader } from '@/components/common/PageHeader';
import { ErrorState } from '@/components/feedback/ErrorState';
import { TeamSkeleton } from '@/components/skeletons/Skeletons';
import { ROUTES } from '@/constants';
import { useTasksQuery } from '@/hooks/queries/useTasks';
import { useUsersQuery } from '@/hooks/queries/useUsers';
import { useAppDispatch } from '@/hooks/redux';
import { useAuth } from '@/hooks/useAuth';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { filtersReset, filtersUpdated } from '@/store/slices/taskFiltersSlice';
import { isTaskOverdue } from '@/utils/task';

export const TeamPage = () => {
  useDocumentTitle('Team');
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { user: currentUser } = useAuth();
  const usersQuery = useUsersQuery();
  const tasksQuery = useTasksQuery();

  const workload = useMemo(() => {
    const map = new Map<string, { open: number; completed: number; overdue: number }>();
    for (const task of tasksQuery.data ?? []) {
      if (!task.assigneeId) continue;
      const entry = map.get(task.assigneeId) ?? { open: 0, completed: 0, overdue: 0 };
      if (task.status === 'completed') entry.completed += 1;
      else entry.open += 1;
      if (isTaskOverdue(task)) entry.overdue += 1;
      map.set(task.assigneeId, entry);
    }
    return map;
  }, [tasksQuery.data]);

  const viewTasks = (userId: string) => {
    dispatch(filtersReset());
    dispatch(filtersUpdated({ assigneeId: userId }));
    navigate(ROUTES.TASKS);
  };

  const failed = usersQuery.isError || tasksQuery.isError;
  const loading = usersQuery.isPending || tasksQuery.isPending;

  return (
    <Stack spacing={2.5}>
      <PageHeader
        title="Team"
        description="People in this workspace and what they are working on."
      />

      {failed ? (
        <ErrorState
          error={usersQuery.error ?? tasksQuery.error}
          title="Could not load the team"
          onRetry={() => {
            void usersQuery.refetch();
            void tasksQuery.refetch();
          }}
        />
      ) : loading ? (
        <TeamSkeleton />
      ) : (
        <Box
          sx={{
            display: 'grid',
            gap: 2,
            gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', lg: 'repeat(3, 1fr)' },
          }}
        >
          {usersQuery.data.map((user) => {
            const stats = workload.get(user.id) ?? { open: 0, completed: 0, overdue: 0 };
            return (
              <MemberCard
                key={user.id}
                user={user}
                {...stats}
                isCurrentUser={user.id === currentUser?.id}
                onViewTasks={() => viewTasks(user.id)}
              />
            );
          })}
        </Box>
      )}
    </Stack>
  );
};
