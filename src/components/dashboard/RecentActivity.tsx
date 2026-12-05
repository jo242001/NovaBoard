import { Button, Card, Divider, Stack, Typography } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import { ActivityItem } from '@/components/activity/ActivityItem';
import { EmptyState } from '@/components/common/EmptyState';
import { ErrorState } from '@/components/feedback/ErrorState';
import { ListCardSkeleton } from '@/components/skeletons/Skeletons';
import { ROUTES } from '@/constants';
import { useActivitiesQuery } from '@/hooks/queries/useActivities';
import { useUserDirectory } from '@/hooks/queries/useUsers';

const LIMIT = 6;

export const RecentActivity = () => {
  const { data, isPending, isError, error, refetch, isRefetching } = useActivitiesQuery();
  const { byId } = useUserDirectory();

  if (isPending) return <ListCardSkeleton rows={LIMIT} />;

  return (
    <Card sx={{ p: 2.5, minWidth: 0 }}>
      <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'center' }}>
        <Typography variant="subtitle1">Recent activity</Typography>
        <Button component={RouterLink} to={ROUTES.ACTIVITY} size="small">
          View all
        </Button>
      </Stack>

      {isError ? (
        <ErrorState compact error={error} onRetry={() => void refetch()} retrying={isRefetching} />
      ) : data.length === 0 ? (
        <EmptyState compact title="No activity yet" description="Task updates will appear here." />
      ) : (
        <Stack divider={<Divider flexItem />} sx={{ mt: 0.5 }}>
          {data.slice(0, LIMIT).map((activity) => (
            <ActivityItem
              key={activity.id}
              activity={activity}
              actor={byId.get(activity.actorId)}
              assignee={activity.assigneeId ? byId.get(activity.assigneeId) : undefined}
            />
          ))}
        </Stack>
      )}
    </Card>
  );
};
