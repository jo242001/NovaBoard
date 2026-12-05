import { useState } from 'react';
import { ButtonBase, ListItemIcon, Menu, MenuItem } from '@mui/material';
import { STATUS_META, TASK_STATUSES } from '@/constants';
import { StatusBadge } from '@/components/common/Badges';
import { StatusIcon } from '@/components/common/StatusIcon';
import { useUpdateTask } from '@/hooks/queries/useTasks';
import { usePermissions } from '@/hooks/usePermissions';
import type { Task } from '@/types';

/** Click-to-change status control used inline in task lists. */
export const StatusPicker = ({ task }: { task: Task }) => {
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const updateTask = useUpdateTask();
  const { can } = usePermissions();

  if (!can('task:update')) return <StatusBadge status={task.status} />;

  const close = () => setAnchor(null);

  return (
    <>
      <ButtonBase
        onClick={(event) => {
          event.stopPropagation();
          setAnchor(event.currentTarget);
        }}
        aria-haspopup="menu"
        aria-label={`Status: ${STATUS_META[task.status].label}. Change status`}
        sx={{
          px: 0.75,
          py: 0.375,
          mx: -0.75,
          borderRadius: 1.5,
          '&:hover': { bgcolor: 'action.hover' },
        }}
      >
        <StatusBadge status={task.status} />
      </ButtonBase>
      <Menu
        anchorEl={anchor}
        open={Boolean(anchor)}
        onClose={close}
        onClick={(event) => event.stopPropagation()}
        slotProps={{ paper: { sx: { minWidth: 168 } } }}
      >
        {TASK_STATUSES.map((status) => (
          <MenuItem
            key={status}
            selected={status === task.status}
            onClick={() => {
              close();
              if (status !== task.status) updateTask.mutate({ id: task.id, status });
            }}
          >
            <ListItemIcon sx={{ minWidth: '26px !important' }}>
              <StatusIcon status={status} />
            </ListItemIcon>
            {STATUS_META[status].label}
          </MenuItem>
        ))}
      </Menu>
    </>
  );
};
