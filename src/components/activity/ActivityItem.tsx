import type { ReactNode } from 'react';
import { Box, Stack, Typography } from '@mui/material';
import { StatusBadge } from '@/components/common/Badges';
import { UserAvatar } from '@/components/common/UserAvatar';
import type { Activity, PublicUser } from '@/types';
import { formatRelative, formatTime } from '@/utils/date';

interface ActivityItemProps {
  activity: Activity;
  actor: PublicUser | undefined;
  assignee?: PublicUser | undefined;
  /** `relative` -> "2 hours ago", `time` -> "3:45 PM". */
  timeFormat?: 'relative' | 'time';
}

const TaskRef = ({ activity }: { activity: Activity }) => (
  <>
    <Typography
      component="span"
      variant="body2"
      color="text.secondary"
      sx={{ fontFamily: 'monospace' }}
    >
      {activity.taskKey}
    </Typography>{' '}
    <Typography component="span" variant="body2" sx={{ fontWeight: 600 }}>
      {activity.taskTitle}
    </Typography>
  </>
);

const describe = (activity: Activity, assignee: PublicUser | undefined): ReactNode => {
  switch (activity.action) {
    case 'created':
      return (
        <>
          created <TaskRef activity={activity} />
        </>
      );
    case 'status_changed':
      return (
        <>
          moved <TaskRef activity={activity} />
          {activity.fromStatus && activity.toStatus && (
            <Box
              component="span"
              sx={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 0.75,
                ml: 0.75,
                verticalAlign: 'middle',
              }}
            >
              <StatusBadge status={activity.fromStatus} variant="caption" />
              <Typography component="span" variant="caption" color="text.disabled">
                →
              </Typography>
              <StatusBadge status={activity.toStatus} variant="caption" />
            </Box>
          )}
        </>
      );
    case 'assigned':
      return (
        <>
          assigned <TaskRef activity={activity} /> to{' '}
          <Typography component="span" variant="body2" sx={{ fontWeight: 600 }}>
            {assignee?.name ?? 'nobody'}
          </Typography>
        </>
      );
    case 'deleted':
      return (
        <>
          deleted <TaskRef activity={activity} />
        </>
      );
    case 'restored':
      return (
        <>
          restored <TaskRef activity={activity} />
        </>
      );
    default:
      return (
        <>
          updated <TaskRef activity={activity} />
        </>
      );
  }
};

export const ActivityItem = ({
  activity,
  actor,
  assignee,
  timeFormat = 'relative',
}: ActivityItemProps) => (
  <Stack direction="row" spacing={1.5} sx={{ py: 1.25, alignItems: 'flex-start' }}>
    <UserAvatar name={actor?.name ?? 'Unknown'} seed={actor?.id} size={28} />
    <Box sx={{ minWidth: 0, flex: 1 }}>
      <Typography variant="body2" sx={{ lineHeight: 1.6 }}>
        <Typography component="span" variant="body2" sx={{ fontWeight: 650 }}>
          {actor?.name ?? 'Someone'}
        </Typography>{' '}
        {describe(activity, assignee)}
      </Typography>
      <Typography variant="caption" color="text.disabled">
        {timeFormat === 'time'
          ? formatTime(activity.createdAt)
          : formatRelative(activity.createdAt)}
      </Typography>
    </Box>
  </Stack>
);
