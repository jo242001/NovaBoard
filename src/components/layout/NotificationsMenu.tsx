import { useState } from 'react';
import {
  Badge,
  Box,
  Button,
  ButtonBase,
  Divider,
  IconButton,
  Popover,
  Stack,
  Tooltip,
  Typography,
} from '@mui/material';
import NotificationsNoneOutlinedIcon from '@mui/icons-material/NotificationsNoneOutlined';
import DoneAllRoundedIcon from '@mui/icons-material/DoneAllRounded';
import { EmptyState } from '@/components/common/EmptyState';
import { ErrorState } from '@/components/feedback/ErrorState';
import { NotificationsSkeleton } from '@/components/skeletons/Skeletons';
import {
  useMarkAllNotificationsRead,
  useMarkNotificationRead,
  useNotificationsQuery,
} from '@/hooks/queries/useNotifications';
import { useAppDispatch } from '@/hooks/redux';
import { editTaskDialogOpened } from '@/store/slices/uiSlice';
import type { Notification, NotificationType } from '@/types';
import { formatRelative } from '@/utils/date';

const TYPE_COLOR: Record<NotificationType, string> = {
  info: 'info.main',
  success: 'success.main',
  warning: 'warning.main',
  error: 'error.main',
};

export const NotificationsMenu = () => {
  const dispatch = useAppDispatch();
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const { data, isPending, isError, error, refetch, isRefetching } = useNotificationsQuery();
  const markRead = useMarkNotificationRead();
  const markAllRead = useMarkAllNotificationsRead();

  const notifications = data ?? [];
  const unread = notifications.filter((item) => !item.read).length;

  const open = (notification: Notification) => {
    if (!notification.read) markRead.mutate(notification.id);
    if (notification.taskId) {
      setAnchor(null);
      dispatch(editTaskDialogOpened(notification.taskId));
    }
  };

  return (
    <>
      <Tooltip title="Notifications">
        <IconButton
          onClick={(event) => setAnchor(event.currentTarget)}
          aria-label={unread > 0 ? `Notifications, ${unread} unread` : 'Notifications'}
          aria-haspopup="dialog"
        >
          <Badge color="error" badgeContent={unread} max={9} invisible={unread === 0}>
            <NotificationsNoneOutlinedIcon fontSize="small" />
          </Badge>
        </IconButton>
      </Tooltip>

      <Popover
        open={Boolean(anchor)}
        anchorEl={anchor}
        onClose={() => setAnchor(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        slotProps={{ paper: { sx: { width: 380, maxWidth: 'calc(100vw - 24px)', mt: 1 } } }}
      >
        <Stack
          direction="row"
          sx={{ px: 2, py: 1.25, alignItems: 'center', justifyContent: 'space-between' }}
        >
          <Typography variant="subtitle2">Notifications</Typography>
          <Button
            size="small"
            startIcon={<DoneAllRoundedIcon />}
            disabled={unread === 0}
            onClick={() => markAllRead.mutate()}
          >
            Mark all read
          </Button>
        </Stack>
        <Divider />

        <Box sx={{ maxHeight: 420, overflowY: 'auto' }}>
          {isPending ? (
            <NotificationsSkeleton />
          ) : isError ? (
            <Box sx={{ p: 2 }}>
              <ErrorState
                compact
                error={error}
                onRetry={() => void refetch()}
                retrying={isRefetching}
              />
            </Box>
          ) : notifications.length === 0 ? (
            <EmptyState
              compact
              icon={<NotificationsNoneOutlinedIcon />}
              title="You're all caught up"
              description="New notifications will show up here."
            />
          ) : (
            notifications.slice(0, 12).map((notification) => (
              <ButtonBase
                key={notification.id}
                onClick={() => open(notification)}
                sx={{
                  width: '100%',
                  display: 'flex',
                  alignItems: 'flex-start',
                  justifyContent: 'flex-start',
                  textAlign: 'left',
                  gap: 1.25,
                  px: 2,
                  py: 1.25,
                  bgcolor: notification.read ? 'transparent' : 'action.hover',
                  '&:hover': { bgcolor: 'action.selected' },
                }}
              >
                <Box
                  aria-hidden
                  sx={{
                    mt: 0.75,
                    width: 8,
                    height: 8,
                    flexShrink: 0,
                    borderRadius: '50%',
                    bgcolor: notification.read ? 'transparent' : TYPE_COLOR[notification.type],
                    border: notification.read ? 1 : 0,
                    borderColor: 'divider',
                  }}
                />
                <Box sx={{ minWidth: 0 }}>
                  <Typography variant="body2" sx={{ fontWeight: notification.read ? 500 : 650 }}>
                    {notification.title}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {notification.message}
                  </Typography>
                  <Typography variant="caption" color="text.disabled">
                    {formatRelative(notification.createdAt)}
                  </Typography>
                </Box>
              </ButtonBase>
            ))
          )}
        </Box>
      </Popover>
    </>
  );
};
