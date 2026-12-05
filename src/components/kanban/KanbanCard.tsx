import type { KeyboardEvent } from 'react';
import { useDraggable } from '@dnd-kit/core';
import { Box, Chip, Stack, Typography } from '@mui/material';
import { DueDate } from '@/components/common/DueDate';
import { PriorityIcon } from '@/components/common/PriorityIcon';
import { UserAvatar } from '@/components/common/UserAvatar';
import { useUserDirectory } from '@/hooks/queries/useUsers';
import { useAppDispatch } from '@/hooks/redux';
import { editTaskDialogOpened } from '@/store/slices/uiSlice';
import type { Task } from '@/types';
import { isTaskOverdue } from '@/utils/task';

interface CardBodyProps {
  task: Task;
  overlay?: boolean;
}

export const KanbanCardBody = ({ task, overlay = false }: CardBodyProps) => {
  const { byId } = useUserDirectory();
  const assignee = task.assigneeId ? byId.get(task.assigneeId) : undefined;
  const overdue = isTaskOverdue(task);

  return (
    <Box
      sx={{
        p: 1.5,
        borderRadius: 2.5,
        border: 1,
        borderColor: overdue ? 'error.main' : 'divider',
        bgcolor: 'background.paper',
        boxShadow: overlay ? 6 : 0,
        transform: overlay ? 'rotate(1.5deg)' : undefined,
        cursor: overlay ? 'grabbing' : 'grab',
        transition: 'border-color 120ms ease, box-shadow 120ms ease',
        '&:hover': { borderColor: overlay ? undefined : 'text.disabled' },
      }}
    >
      <Stack
        direction="row"
        sx={{ justifyContent: 'space-between', alignItems: 'center', mb: 0.75 }}
      >
        <Typography variant="caption" color="text.secondary" sx={{ fontFamily: 'monospace' }}>
          {task.key}
        </Typography>
        <PriorityIcon priority={task.priority} />
      </Stack>

      <Typography variant="body2" sx={{ fontWeight: 550, lineHeight: 1.4 }}>
        {task.title}
      </Typography>

      {task.tags.length > 0 && (
        <Stack direction="row" spacing={0.5} sx={{ mt: 1, overflow: 'hidden' }}>
          {task.tags.slice(0, 2).map((tag) => (
            <Chip key={tag} size="small" variant="outlined" label={tag} />
          ))}
          {task.tags.length > 2 && (
            <Chip size="small" variant="outlined" label={`+${task.tags.length - 2}`} />
          )}
        </Stack>
      )}

      <Stack
        direction="row"
        sx={{ justifyContent: 'space-between', alignItems: 'center', mt: 1.25, minHeight: 22 }}
      >
        <DueDate task={task} showIcon />
        {assignee ? (
          <UserAvatar name={assignee.name} seed={assignee.id} size={22} tooltip />
        ) : (
          <Box />
        )}
      </Stack>
    </Box>
  );
};

export const KanbanCard = ({ task }: { task: Task }) => {
  const dispatch = useAppDispatch();
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: task.id,
    data: { task },
  });

  const open = () => dispatch(editTaskDialogOpened(task.id));

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    // Enter opens the task; Space (handled by dnd-kit) picks it up for keyboard dragging.
    if (event.key === 'Enter') {
      event.preventDefault();
      open();
      return;
    }
    listeners?.onKeyDown?.(event);
  };

  return (
    <Box
      ref={setNodeRef}
      {...attributes}
      {...listeners}
      onKeyDown={onKeyDown}
      onClick={open}
      aria-label={`${task.key}: ${task.title}. Press Enter to open, Space to move.`}
      sx={{
        opacity: isDragging ? 0.35 : 1,
        borderRadius: 2.5,
        touchAction: 'manipulation',
        outlineOffset: 2,
      }}
    >
      <KanbanCardBody task={task} />
    </Box>
  );
};
