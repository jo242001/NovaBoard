import { useMemo } from 'react';
import { Box, ButtonBase, Card, Stack, Typography } from '@mui/material';
import CheckCircleOutlineRoundedIcon from '@mui/icons-material/CheckCircleOutlineRounded';
import { addDays, isBefore, parseISO } from 'date-fns';
import { DueDate } from '@/components/common/DueDate';
import { EmptyState } from '@/components/common/EmptyState';
import { PriorityIcon } from '@/components/common/PriorityIcon';
import { UserAvatar } from '@/components/common/UserAvatar';
import { useUserDirectory } from '@/hooks/queries/useUsers';
import { useAppDispatch } from '@/hooks/redux';
import { editTaskDialogOpened } from '@/store/slices/uiSlice';
import type { Task } from '@/types';
import { isTaskOverdue } from '@/utils/task';

const LIMIT = 6;

export const NeedsAttention = ({ tasks }: { tasks: readonly Task[] }) => {
  const dispatch = useAppDispatch();
  const { byId } = useUserDirectory();

  const items = useMemo(() => {
    const soon = addDays(new Date(), 3);
    return tasks
      .filter(
        (task) =>
          task.status !== 'completed' &&
          task.dueDate !== null &&
          (isTaskOverdue(task) || isBefore(parseISO(task.dueDate), soon)),
      )
      .sort((a, b) => (a.dueDate ?? '').localeCompare(b.dueDate ?? ''));
  }, [tasks]);

  return (
    <Card sx={{ p: 2.5, minWidth: 0 }}>
      <Typography variant="subtitle1">Needs attention</Typography>
      <Typography variant="caption" color="text.secondary">
        Overdue or due within 3 days
      </Typography>

      {items.length === 0 ? (
        <EmptyState
          compact
          icon={<CheckCircleOutlineRoundedIcon />}
          title="You're all caught up"
          description="Nothing is overdue or due soon."
        />
      ) : (
        <Stack sx={{ mt: 1 }}>
          {items.slice(0, LIMIT).map((task) => {
            const assignee = task.assigneeId ? byId.get(task.assigneeId) : undefined;
            return (
              <ButtonBase
                key={task.id}
                onClick={() => dispatch(editTaskDialogOpened(task.id))}
                sx={{
                  justifyContent: 'flex-start',
                  textAlign: 'left',
                  gap: 1.25,
                  px: 1,
                  mx: -1,
                  py: 1,
                  borderRadius: 2,
                  '&:hover': { bgcolor: 'action.hover' },
                }}
              >
                <PriorityIcon priority={task.priority} />
                <Typography
                  variant="caption"
                  color="text.secondary"
                  sx={{ fontFamily: 'monospace' }}
                >
                  {task.key}
                </Typography>
                <Typography variant="body2" noWrap sx={{ flex: 1, fontWeight: 500 }}>
                  {task.title}
                </Typography>
                <DueDate task={task} />
                <Box sx={{ width: 22, display: 'grid', placeItems: 'center' }}>
                  {assignee && <UserAvatar name={assignee.name} seed={assignee.id} size={22} />}
                </Box>
              </ButtonBase>
            );
          })}
        </Stack>
      )}
    </Card>
  );
};
