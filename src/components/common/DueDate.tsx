import { Box, Typography, Tooltip } from '@mui/material';
import CalendarTodayOutlinedIcon from '@mui/icons-material/CalendarTodayOutlined';
import type { Task } from '@/types';
import { formatShortDate } from '@/utils/date';
import { isTaskOverdue } from '@/utils/task';

interface DueDateProps {
  task: Task;
  showIcon?: boolean;
}

export const DueDate = ({ task, showIcon = false }: DueDateProps) => {
  if (!task.dueDate) {
    return (
      <Typography variant="body2" color="text.disabled">
        —
      </Typography>
    );
  }

  const overdue = isTaskOverdue(task);

  return (
    <Tooltip title={overdue ? 'Overdue' : 'Due date'}>
      <Box
        sx={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 0.5,
          color: overdue ? 'error.main' : 'text.secondary',
        }}
      >
        {showIcon && <CalendarTodayOutlinedIcon sx={{ fontSize: 13 }} />}
        <Typography variant="body2" sx={{ color: 'inherit', fontWeight: overdue ? 600 : 400 }}>
          {formatShortDate(task.dueDate)}
        </Typography>
      </Box>
    </Tooltip>
  );
};
