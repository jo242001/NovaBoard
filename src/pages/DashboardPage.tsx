import { lazy, Suspense, useMemo } from 'react';
import { Box, Button, Stack } from '@mui/material';
import AddRoundedIcon from '@mui/icons-material/AddRounded';
import AssignmentOutlinedIcon from '@mui/icons-material/AssignmentOutlined';
import TaskAltOutlinedIcon from '@mui/icons-material/TaskAltOutlined';
import PendingActionsOutlinedIcon from '@mui/icons-material/PendingActionsOutlined';
import ReportGmailerrorredOutlinedIcon from '@mui/icons-material/ReportGmailerrorredOutlined';
import { PageHeader } from '@/components/common/PageHeader';
import { NeedsAttention } from '@/components/dashboard/NeedsAttention';
import { RecentActivity } from '@/components/dashboard/RecentActivity';
import { StatCard } from '@/components/dashboard/StatCard';
import { WidgetErrorBoundary } from '@/components/feedback/boundaries';
import { ErrorState } from '@/components/feedback/ErrorState';
import { ChartsSkeleton, DashboardSkeleton } from '@/components/skeletons/Skeletons';
import { useTasksQuery } from '@/hooks/queries/useTasks';
import { useUsersQuery } from '@/hooks/queries/useUsers';
import { useAppDispatch } from '@/hooks/redux';
import { useAuth } from '@/hooks/useAuth';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { usePermissions } from '@/hooks/usePermissions';
import { createTaskDialogOpened } from '@/store/slices/uiSlice';
import { getGreeting } from '@/utils/date';
import { computeDashboardStats } from '@/utils/stats';
import { getFirstName } from '@/utils/user';

// Chart.js is the heaviest dependency; keep it out of the initial bundle.
const DashboardCharts = lazy(() =>
  import('@/components/dashboard/DashboardCharts').then((module) => ({
    default: module.DashboardCharts,
  })),
);

export const DashboardPage = () => {
  useDocumentTitle('Dashboard');
  const dispatch = useAppDispatch();
  const { user } = useAuth();
  const { can } = usePermissions();
  const tasksQuery = useTasksQuery();
  const usersQuery = useUsersQuery();

  const tasks = tasksQuery.data;
  const users = usersQuery.data;

  const stats = useMemo(
    () => (tasks && users ? computeDashboardStats(tasks, users) : null),
    [tasks, users],
  );

  if (tasksQuery.isError || usersQuery.isError) {
    return (
      <ErrorState
        error={tasksQuery.error ?? usersQuery.error}
        title="Could not load the dashboard"
        retrying={tasksQuery.isRefetching || usersQuery.isRefetching}
        onRetry={() => {
          void tasksQuery.refetch();
          void usersQuery.refetch();
        }}
      />
    );
  }

  if (!stats || !tasks) return <DashboardSkeleton />;

  return (
    <Stack spacing={2.5}>
      <PageHeader
        title={`${getGreeting()}, ${getFirstName(user?.name ?? 'there')}`}
        description={`${stats.open} open tasks · ${stats.dueThisWeek} due this week`}
        actions={
          can('task:create') && (
            <Button
              variant="contained"
              startIcon={<AddRoundedIcon />}
              onClick={() => dispatch(createTaskDialogOpened(undefined))}
            >
              New task
            </Button>
          )
        }
      />

      <Box
        sx={{
          display: 'grid',
          gap: 2,
          gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', lg: 'repeat(4, 1fr)' },
        }}
      >
        <StatCard
          label="Total tasks"
          value={stats.total}
          helper={`+${stats.createdThisWeek} created this week`}
          icon={<AssignmentOutlinedIcon />}
          tone="primary"
        />
        <StatCard
          label="Completed"
          value={stats.completed}
          helper={`${stats.completionRate}% completion rate`}
          icon={<TaskAltOutlinedIcon />}
          tone="success"
        />
        <StatCard
          label="Pending"
          value={stats.open}
          helper={`${stats.byStatus.in_progress} in progress · ${stats.byStatus.review} in review`}
          icon={<PendingActionsOutlinedIcon />}
          tone="warning"
        />
        <StatCard
          label="Overdue"
          value={stats.overdue}
          helper={stats.overdue === 0 ? 'Nothing is late' : 'Past their due date'}
          icon={<ReportGmailerrorredOutlinedIcon />}
          tone="error"
        />
      </Box>

      <WidgetErrorBoundary>
        <Suspense fallback={<ChartsSkeleton />}>
          <DashboardCharts stats={stats} />
        </Suspense>
      </WidgetErrorBoundary>

      <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', lg: '1fr 1fr' } }}>
        <NeedsAttention tasks={tasks} />
        <WidgetErrorBoundary>
          <RecentActivity />
        </WidgetErrorBoundary>
      </Box>
    </Stack>
  );
};
