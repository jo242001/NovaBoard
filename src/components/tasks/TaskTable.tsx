import { useState, type MouseEvent } from 'react';
import {
  Box,
  Card,
  Chip,
  IconButton,
  ListItemIcon,
  Menu,
  MenuItem,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';
import MoreHorizRoundedIcon from '@mui/icons-material/MoreHorizRounded';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import { PriorityBadge } from '@/components/common/Badges';
import { DueDate } from '@/components/common/DueDate';
import { UserAvatar } from '@/components/common/UserAvatar';
import { useUserDirectory } from '@/hooks/queries/useUsers';
import { useAppDispatch } from '@/hooks/redux';
import { usePermissions } from '@/hooks/usePermissions';
import { editTaskDialogOpened } from '@/store/slices/uiSlice';
import type { Task } from '@/types';
import { DeleteTaskDialog } from './DeleteTaskDialog';
import { StatusPicker } from './StatusPicker';

const hideBelow = (breakpoint: 'sm' | 'md' | 'lg') => ({
  display: { xs: 'none', [breakpoint]: 'table-cell' },
});

const TaskRowMenu = ({ task, onDelete }: { task: Task; onDelete: (task: Task) => void }) => {
  const dispatch = useAppDispatch();
  const { can } = usePermissions();
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);

  const open = (event: MouseEvent<HTMLElement>) => {
    event.stopPropagation();
    setAnchor(event.currentTarget);
  };

  return (
    <>
      <IconButton
        size="small"
        onClick={open}
        aria-label={`Actions for ${task.key}`}
        aria-haspopup="menu"
      >
        <MoreHorizRoundedIcon fontSize="small" />
      </IconButton>
      <Menu
        anchorEl={anchor}
        open={Boolean(anchor)}
        onClose={() => setAnchor(null)}
        onClick={(event) => event.stopPropagation()}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
      >
        <MenuItem
          onClick={() => {
            setAnchor(null);
            dispatch(editTaskDialogOpened(task.id));
          }}
        >
          <ListItemIcon>
            <EditOutlinedIcon fontSize="small" />
          </ListItemIcon>
          Edit
        </MenuItem>
        {can('task:delete') && (
          <MenuItem
            sx={{ color: 'error.main' }}
            onClick={() => {
              setAnchor(null);
              onDelete(task);
            }}
          >
            <ListItemIcon sx={{ color: 'inherit' }}>
              <DeleteOutlineIcon fontSize="small" />
            </ListItemIcon>
            Delete
          </MenuItem>
        )}
      </Menu>
    </>
  );
};

export const TaskTable = ({ tasks }: { tasks: readonly Task[] }) => {
  const dispatch = useAppDispatch();
  const { byId } = useUserDirectory();
  const [pendingDelete, setPendingDelete] = useState<Task | null>(null);

  return (
    <Card>
      <TableContainer>
        <Table size="small" aria-label="Tasks">
          <TableHead>
            <TableRow>
              <TableCell sx={{ width: 84, ...hideBelow('md') }}>Key</TableCell>
              <TableCell>Title</TableCell>
              <TableCell sx={{ width: 150 }}>Status</TableCell>
              <TableCell sx={{ width: 120, ...hideBelow('lg') }}>Priority</TableCell>
              <TableCell sx={{ width: 190, ...hideBelow('md') }}>Assignee</TableCell>
              <TableCell sx={{ width: 120, ...hideBelow('sm') }}>Due</TableCell>
              <TableCell sx={{ width: 56 }} align="right">
                <Box component="span" sx={visuallyHidden}>
                  Actions
                </Box>
              </TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {tasks.map((task) => {
              const assignee = task.assigneeId ? byId.get(task.assigneeId) : undefined;
              return (
                <TableRow
                  key={task.id}
                  hover
                  onClick={() => dispatch(editTaskDialogOpened(task.id))}
                  sx={{ cursor: 'pointer', '&:last-child td': { borderBottom: 0 } }}
                >
                  <TableCell sx={hideBelow('md')}>
                    <Typography
                      variant="caption"
                      color="text.secondary"
                      sx={{ fontFamily: 'monospace' }}
                    >
                      {task.key}
                    </Typography>
                  </TableCell>
                  <TableCell sx={{ maxWidth: 0 }}>
                    <Typography
                      component="button"
                      type="button"
                      variant="body2"
                      noWrap
                      onClick={(event: MouseEvent) => {
                        event.stopPropagation();
                        dispatch(editTaskDialogOpened(task.id));
                      }}
                      sx={{
                        all: 'unset',
                        display: 'block',
                        width: '100%',
                        cursor: 'pointer',
                        fontWeight: 550,
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                        '&:focus-visible': { outline: '2px solid', outlineColor: 'primary.main' },
                      }}
                    >
                      {task.title}
                    </Typography>
                    {task.tags.length > 0 && (
                      <Stack direction="row" spacing={0.5} sx={{ mt: 0.5, overflow: 'hidden' }}>
                        {task.tags.slice(0, 3).map((tag) => (
                          <Chip key={tag} size="small" variant="outlined" label={tag} />
                        ))}
                      </Stack>
                    )}
                  </TableCell>
                  <TableCell>
                    <StatusPicker task={task} />
                  </TableCell>
                  <TableCell sx={hideBelow('lg')}>
                    <PriorityBadge priority={task.priority} />
                  </TableCell>
                  <TableCell sx={hideBelow('md')}>
                    {assignee ? (
                      <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
                        <UserAvatar name={assignee.name} seed={assignee.id} size={22} />
                        <Typography variant="body2" noWrap>
                          {assignee.name}
                        </Typography>
                      </Stack>
                    ) : (
                      <Typography variant="body2" color="text.disabled">
                        Unassigned
                      </Typography>
                    )}
                  </TableCell>
                  <TableCell sx={hideBelow('sm')}>
                    <DueDate task={task} />
                  </TableCell>
                  <TableCell align="right">
                    <TaskRowMenu task={task} onDelete={setPendingDelete} />
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </TableContainer>
      <DeleteTaskDialog task={pendingDelete} onClose={() => setPendingDelete(null)} />
    </Card>
  );
};

const visuallyHidden = {
  position: 'absolute',
  width: 1,
  height: 1,
  overflow: 'hidden',
  clip: 'rect(0 0 0 0)',
  whiteSpace: 'nowrap',
} as const;
