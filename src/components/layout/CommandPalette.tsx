import { useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Dialog,
  InputBase,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Typography,
} from '@mui/material';
import SearchRoundedIcon from '@mui/icons-material/SearchRounded';
import AddRoundedIcon from '@mui/icons-material/AddRounded';
import DarkModeOutlinedIcon from '@mui/icons-material/DarkModeOutlined';
import FileDownloadOutlinedIcon from '@mui/icons-material/FileDownloadOutlined';
import LogoutOutlinedIcon from '@mui/icons-material/LogoutOutlined';
import { ROUTES } from '@/constants';
import { StatusIcon } from '@/components/common/StatusIcon';
import { useTasksQuery } from '@/hooks/queries/useTasks';
import { useUserDirectory } from '@/hooks/queries/useUsers';
import { useAppDispatch, useAppSelector } from '@/hooks/redux';
import { useAuth } from '@/hooks/useAuth';
import { useHotkey } from '@/hooks/useHotkey';
import { usePermissions } from '@/hooks/usePermissions';
import {
  commandPaletteOpenChanged,
  createTaskDialogOpened,
  editTaskDialogOpened,
  selectCommandPaletteOpen,
  themeModeToggled,
} from '@/store/slices/uiSlice';
import { exportTasksToCsv } from '@/utils/csv';
import { notify } from '@/utils/toast';
import { NAV_ITEMS } from './navigation';

interface Command {
  id: string;
  group: 'Navigate' | 'Actions' | 'Tasks';
  label: string;
  hint?: string;
  icon: ReactNode;
  keywords?: string;
  run: () => void;
}

const PaletteContent = ({ onClose }: { onClose: () => void }) => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { logout } = useAuth();
  const { can } = usePermissions();
  const { data: tasks = [] } = useTasksQuery();
  const { users } = useUserDirectory();
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const listRef = useRef<HTMLUListElement>(null);

  const commands = useMemo<Command[]>(() => {
    const navigation: Command[] = NAV_ITEMS.map((item) => ({
      id: `nav-${item.to}`,
      group: 'Navigate',
      label: `Go to ${item.label}`,
      icon: item.icon,
      keywords: item.keywords,
      run: () => navigate(item.to),
    }));

    const actions: Command[] = [
      ...(can('task:create')
        ? [
            {
              id: 'create-task',
              group: 'Actions' as const,
              label: 'Create task',
              hint: 'C',
              icon: <AddRoundedIcon />,
              keywords: 'new add issue',
              run: () => dispatch(createTaskDialogOpened(undefined)),
            },
          ]
        : []),
      {
        id: 'toggle-theme',
        group: 'Actions',
        label: 'Toggle dark mode',
        icon: <DarkModeOutlinedIcon />,
        keywords: 'theme light appearance',
        run: () => dispatch(themeModeToggled()),
      },
      {
        id: 'export-csv',
        group: 'Actions',
        label: 'Export all tasks to CSV',
        icon: <FileDownloadOutlinedIcon />,
        keywords: 'download spreadsheet',
        run: () => {
          exportTasksToCsv(tasks, users);
          notify.success(`Exported ${tasks.length} tasks to CSV`);
        },
      },
      {
        id: 'sign-out',
        group: 'Actions',
        label: 'Sign out',
        icon: <LogoutOutlinedIcon />,
        keywords: 'logout',
        run: () => {
          logout();
          navigate(ROUTES.LOGIN, { replace: true });
        },
      },
    ];

    return [...navigation, ...actions];
  }, [can, dispatch, logout, navigate, tasks, users]);

  const results = useMemo<Command[]>(() => {
    const q = query.trim().toLowerCase();
    if (!q) return commands;

    const matchingCommands = commands.filter((command) =>
      `${command.label} ${command.keywords ?? ''}`.toLowerCase().includes(q),
    );
    const matchingTasks: Command[] = tasks
      .filter((task) =>
        `${task.key} ${task.title} ${task.tags.join(' ')}`.toLowerCase().includes(q),
      )
      .slice(0, 6)
      .map((task) => ({
        id: `task-${task.id}`,
        group: 'Tasks',
        label: task.title,
        hint: task.key,
        icon: <StatusIcon status={task.status} size={16} />,
        run: () => dispatch(editTaskDialogOpened(task.id)),
      }));

    return [...matchingTasks, ...matchingCommands];
  }, [commands, query, tasks, dispatch]);

  const index = Math.min(active, Math.max(results.length - 1, 0));

  const run = (command: Command | undefined) => {
    if (!command) return;
    onClose();
    command.run();
  };

  const move = (delta: number) => {
    const next = (index + delta + results.length) % Math.max(results.length, 1);
    setActive(next);
    listRef.current?.querySelector(`[data-index="${next}"]`)?.scrollIntoView({ block: 'nearest' });
  };

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      move(1);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      move(-1);
    } else if (event.key === 'Enter') {
      event.preventDefault();
      run(results[index]);
    }
  };

  let lastGroup: string | null = null;

  return (
    <>
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 1.25,
          px: 2,
          height: 52,
          borderBottom: 1,
          borderColor: 'divider',
        }}
      >
        <SearchRoundedIcon fontSize="small" sx={{ color: 'text.secondary' }} />
        <InputBase
          autoFocus
          fullWidth
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setActive(0);
          }}
          onKeyDown={onKeyDown}
          placeholder="Search tasks or type a command…"
          inputProps={{
            'aria-label': 'Search tasks or run a command',
            role: 'combobox',
            'aria-expanded': true,
            'aria-controls': 'command-palette-list',
            'aria-activedescendant': results[index] ? `command-${results[index].id}` : undefined,
          }}
          sx={{ fontSize: 15 }}
        />
      </Box>

      <List
        ref={listRef}
        id="command-palette-list"
        role="listbox"
        sx={{ maxHeight: 360, overflowY: 'auto', p: 0.75 }}
      >
        {results.length === 0 && (
          <Typography
            variant="body2"
            color="text.secondary"
            sx={{ px: 1.5, py: 3, textAlign: 'center' }}
          >
            No results for “{query}”
          </Typography>
        )}
        {results.map((command, position) => {
          const showHeading = command.group !== lastGroup;
          lastGroup = command.group;
          return (
            <Box key={command.id} component="li" sx={{ listStyle: 'none' }}>
              {showHeading && (
                <Typography
                  variant="overline"
                  color="text.disabled"
                  sx={{ px: 1.25, pt: 1, display: 'block' }}
                >
                  {command.group}
                </Typography>
              )}
              <ListItemButton
                id={`command-${command.id}`}
                role="option"
                aria-selected={position === index}
                data-index={position}
                selected={position === index}
                onMouseMove={() => setActive(position)}
                onClick={() => run(command)}
                sx={{ py: 0.75, gap: 0.5 }}
              >
                <ListItemIcon
                  sx={{ minWidth: 30, color: 'text.secondary', '& svg': { fontSize: 18 } }}
                >
                  {command.icon}
                </ListItemIcon>
                <ListItemText
                  primary={command.label}
                  slotProps={{ primary: { variant: 'body2', noWrap: true } }}
                />
                {command.hint && (
                  <Typography
                    variant="caption"
                    color="text.disabled"
                    sx={{ fontFamily: 'monospace' }}
                  >
                    {command.hint}
                  </Typography>
                )}
              </ListItemButton>
            </Box>
          );
        })}
      </List>

      <Box
        sx={{
          display: 'flex',
          gap: 2,
          px: 2,
          py: 1,
          borderTop: 1,
          borderColor: 'divider',
          color: 'text.disabled',
        }}
      >
        <Typography variant="caption">↑↓ navigate</Typography>
        <Typography variant="caption">↵ select</Typography>
        <Typography variant="caption">esc close</Typography>
      </Box>
    </>
  );
};

/** ⌘K / Ctrl+K command palette: jump to pages, search tasks, run actions. */
export const CommandPalette = () => {
  const dispatch = useAppDispatch();
  const open = useAppSelector(selectCommandPaletteOpen);
  const { can } = usePermissions();
  const close = () => dispatch(commandPaletteOpenChanged(false));

  useHotkey('mod+k', (event) => {
    event.preventDefault();
    dispatch(commandPaletteOpenChanged(!open));
  });

  useHotkey('c', () => dispatch(createTaskDialogOpened(undefined)), {
    enabled: can('task:create') && !open,
  });

  return (
    <Dialog
      open={open}
      onClose={close}
      fullWidth
      maxWidth="sm"
      slotProps={{
        paper: { sx: { alignSelf: 'flex-start', mt: { xs: 2, sm: 10 }, overflow: 'hidden' } },
      }}
    >
      <PaletteContent onClose={close} />
    </Dialog>
  );
};
