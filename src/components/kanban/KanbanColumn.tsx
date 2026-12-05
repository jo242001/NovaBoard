import { useDroppable } from '@dnd-kit/core';
import { Box, IconButton, Stack, Tooltip, Typography } from '@mui/material';
import AddRoundedIcon from '@mui/icons-material/AddRounded';
import { STATUS_META } from '@/constants';
import { StatusIcon } from '@/components/common/StatusIcon';
import { useAppDispatch } from '@/hooks/redux';
import { usePermissions } from '@/hooks/usePermissions';
import { createTaskDialogOpened } from '@/store/slices/uiSlice';
import type { Task, TaskStatus } from '@/types';
import { KanbanCard } from './KanbanCard';

interface KanbanColumnProps {
  status: TaskStatus;
  tasks: readonly Task[];
}

export const KanbanColumn = ({ status, tasks }: KanbanColumnProps) => {
  const dispatch = useAppDispatch();
  const { can } = usePermissions();
  const { setNodeRef, isOver } = useDroppable({ id: status });
  const { label } = STATUS_META[status];

  return (
    <Box
      component="section"
      aria-label={`${label}, ${tasks.length} tasks`}
      sx={{
        minWidth: 272,
        display: 'flex',
        flexDirection: 'column',
        borderRadius: 3,
        p: 1.25,
        bgcolor: isOver ? 'action.selected' : 'action.hover',
        outline: isOver ? '1.5px dashed' : '1.5px dashed transparent',
        outlineColor: isOver ? 'primary.main' : 'transparent',
        outlineOffset: -1.5,
        transition: 'background-color 120ms ease',
      }}
    >
      <Stack direction="row" sx={{ px: 0.5, pb: 1.25, alignItems: 'center', gap: 1 }}>
        <StatusIcon status={status} />
        <Typography variant="subtitle2">{label}</Typography>
        <Typography variant="caption" color="text.secondary">
          {tasks.length}
        </Typography>
        {can('task:create') && (
          <Tooltip title={`Add task to ${label}`}>
            <IconButton
              size="small"
              aria-label={`Add task to ${label}`}
              onClick={() => dispatch(createTaskDialogOpened({ status }))}
              sx={{ ml: 'auto !important' }}
            >
              <AddRoundedIcon fontSize="small" />
            </IconButton>
          </Tooltip>
        )}
      </Stack>

      <Stack ref={setNodeRef} spacing={1} sx={{ flex: 1, minHeight: 96 }}>
        {tasks.map((task) => (
          <KanbanCard key={task.id} task={task} />
        ))}
        {tasks.length === 0 && (
          <Box
            sx={{
              flex: 1,
              display: 'grid',
              placeItems: 'center',
              borderRadius: 2.5,
              border: 1,
              borderStyle: 'dashed',
              borderColor: 'divider',
              color: 'text.disabled',
              typography: 'caption',
              minHeight: 80,
            }}
          >
            Drop tasks here
          </Box>
        )}
      </Stack>
    </Box>
  );
};
