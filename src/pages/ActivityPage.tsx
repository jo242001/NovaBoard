import { useMemo, useState } from 'react';
import { Box, Card, Divider, Stack, Typography } from '@mui/material';
import TimelineOutlinedIcon from '@mui/icons-material/TimelineOutlined';
import { ActivityItem } from '@/components/activity/ActivityItem';
import { EmptyState } from '@/components/common/EmptyState';
import { FilterSelect, type FilterOption } from '@/components/common/FilterSelect';
import { PageHeader } from '@/components/common/PageHeader';
import { UserAvatar } from '@/components/common/UserAvatar';
import { ErrorState } from '@/components/feedback/ErrorState';
import { ActivitySkeleton } from '@/components/skeletons/Skeletons';
import { useActivitiesQuery } from '@/hooks/queries/useActivities';
import { useUserDirectory } from '@/hooks/queries/useUsers';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { groupActivitiesByDay } from '@/utils/activity';
import { formatDayHeading } from '@/utils/date';

export const ActivityPage = () => {
  useDocumentTitle('Activity');
  const { data, isPending, isError, error, refetch, isRefetching } = useActivitiesQuery();
  const { users, byId } = useUserDirectory();
  const [actorId, setActorId] = useState('all');

  const groups = useMemo(
    () =>
      groupActivitiesByDay(
        (data ?? []).filter((activity) => actorId === 'all' || activity.actorId === actorId),
      ),
    [data, actorId],
  );

  const options: FilterOption<string>[] = [
    { value: 'all', label: 'Everyone' },
    ...users.map((user) => ({
      value: user.id,
      label: user.name,
      icon: <UserAvatar name={user.name} seed={user.id} size={18} />,
    })),
  ];

  return (
    <Stack spacing={2.5}>
      <PageHeader
        title="Activity"
        description="A chronological audit trail of everything that happens in the workspace."
      />

      <Stack direction="row">
        <FilterSelect
          label="Member"
          value={actorId}
          options={options}
          allValue="all"
          onChange={setActorId}
          minWidth={150}
        />
      </Stack>

      {isPending ? (
        <ActivitySkeleton />
      ) : isError ? (
        <ErrorState
          error={error}
          title="Could not load activity"
          onRetry={() => void refetch()}
          retrying={isRefetching}
        />
      ) : groups.length === 0 ? (
        <EmptyState
          icon={<TimelineOutlinedIcon />}
          title="No activity found"
          description="Try a different member filter."
        />
      ) : (
        <Stack spacing={2.5}>
          {groups.map((group) => (
            <Box key={group.day} component="section" aria-label={formatDayHeading(group.timestamp)}>
              <Typography variant="overline" color="text.secondary">
                {formatDayHeading(group.timestamp)}
              </Typography>
              <Card sx={{ mt: 0.75, px: 2 }}>
                <Stack divider={<Divider flexItem />}>
                  {group.items.map((activity) => (
                    <ActivityItem
                      key={activity.id}
                      activity={activity}
                      actor={byId.get(activity.actorId)}
                      assignee={activity.assigneeId ? byId.get(activity.assigneeId) : undefined}
                      timeFormat="time"
                    />
                  ))}
                </Stack>
              </Card>
            </Box>
          ))}
        </Stack>
      )}
    </Stack>
  );
};
