import { useMemo, useState, type FormEvent, type KeyboardEvent } from 'react';
import {
  Autocomplete,
  Box,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  Skeleton,
  Stack,
  TextField,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import {
  DESCRIPTION_MAX_LENGTH,
  PRIORITY_META,
  STATUS_META,
  TASK_PRIORITIES,
  TASK_STATUSES,
  TITLE_MAX_LENGTH,
} from '@/constants';
import { PriorityIcon } from '@/components/common/PriorityIcon';
import { StatusIcon } from '@/components/common/StatusIcon';
import { UserAvatar } from '@/components/common/UserAvatar';
import { useCreateTask, useTaskById, useTasksQuery, useUpdateTask } from '@/hooks/queries/useTasks';
import { useUserDirectory } from '@/hooks/queries/useUsers';
import { useAppDispatch, useAppSelector } from '@/hooks/redux';
import { usePermissions } from '@/hooks/usePermissions';
import { selectTaskDialog, taskDialogClosed } from '@/store/slices/uiSlice';
import type { Task, TaskDraft, TaskPriority, TaskStatus } from '@/types';
import { formatDateTime, fromDateInputValue, toDateInputValue } from '@/utils/date';
import { modKeyLabel } from '@/utils/platform';
import { isTaskStatus } from '@/utils/task';
import { maxLength, required, validate } from '@/utils/validation';
import { DeleteTaskDialog } from './DeleteTaskDialog';

interface FormValues {
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  assigneeId: string;
  dueDate: string;
  tags: string[];
}

const toFormValues = (task: Task | undefined, defaultStatus: TaskStatus): FormValues => ({
  title: task?.title ?? '',
  description: task?.description ?? '',
  status: task?.status ?? defaultStatus,
  priority: task?.priority ?? 'medium',
  assigneeId: task?.assigneeId ?? '',
  dueDate: toDateInputValue(task?.dueDate ?? null),
  tags: task?.tags ?? [],
});

const toDraft = (values: FormValues): TaskDraft => ({
  title: values.title.trim(),
  description: values.description.trim(),
  status: values.status,
  priority: values.priority,
  assigneeId: values.assigneeId || null,
  dueDate: fromDateInputValue(values.dueDate),
  tags: values.tags,
});

interface TaskFormProps {
  task: Task | undefined;
  defaultStatus: TaskStatus;
  onClose: () => void;
}

const TaskForm = ({ task, defaultStatus, onClose }: TaskFormProps) => {
  const { users } = useUserDirectory();
  const { data: allTasks = [] } = useTasksQuery();
  const { can } = usePermissions();
  const createTask = useCreateTask();
  const updateTask = useUpdateTask();

  const [values, setValues] = useState(() => toFormValues(task, defaultStatus));
  const [submitted, setSubmitted] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const isEditing = task !== undefined;
  const busy = createTask.isPending || updateTask.isPending;
  const titleError = validate(
    values.title,
    required('Title'),
    maxLength('Title', TITLE_MAX_LENGTH),
  );
  const descriptionError = validate(
    values.description,
    maxLength('Description', DESCRIPTION_MAX_LENGTH),
  );
  const showTitleError = submitted && titleError !== null;

  const tagSuggestions = useMemo(
    () => [...new Set(allTasks.flatMap((item) => item.tags))].sort(),
    [allTasks],
  );

  const set = <K extends keyof FormValues>(key: K, value: FormValues[K]) =>
    setValues((current) => ({ ...current, [key]: value }));

  const submit = async () => {
    setSubmitted(true);
    if (titleError || descriptionError) return;
    try {
      if (task) {
        await updateTask.mutateAsync({ id: task.id, ...toDraft(values) });
      } else {
        await createTask.mutateAsync(toDraft(values));
      }
      onClose();
    } catch {
      // Error toast is raised by the global mutation handler; keep the form open.
    }
  };

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    void submit();
  };

  const onKeyDown = (event: KeyboardEvent) => {
    if ((event.metaKey || event.ctrlKey) && event.key === 'Enter') {
      event.preventDefault();
      void submit();
    }
  };

  return (
    <Box component="form" onSubmit={onSubmit} onKeyDown={onKeyDown} noValidate>
      <DialogTitle sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        {isEditing ? (
          <>
            <Chip
              size="small"
              label={task.key}
              variant="outlined"
              sx={{ fontFamily: 'monospace' }}
            />
            Edit task
          </>
        ) : (
          'New task'
        )}
      </DialogTitle>

      <DialogContent>
        <Stack spacing={2} sx={{ pt: 1 }}>
          <TextField
            label="Title"
            value={values.title}
            onChange={(event) => set('title', event.target.value)}
            error={showTitleError}
            helperText={showTitleError ? titleError : ' '}
            autoFocus
            required
            fullWidth
            slotProps={{ htmlInput: { maxLength: TITLE_MAX_LENGTH + 20 } }}
            sx={{ '& .MuiFormHelperText-root': { mt: 0.5, mb: -1 } }}
          />

          <TextField
            label="Description"
            value={values.description}
            onChange={(event) => set('description', event.target.value)}
            error={descriptionError !== null}
            helperText={descriptionError ?? undefined}
            multiline
            minRows={3}
            maxRows={8}
            fullWidth
          />

          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
            <FormControl fullWidth>
              <InputLabel id="task-status-label">Status</InputLabel>
              <Select<TaskStatus>
                labelId="task-status-label"
                label="Status"
                value={values.status}
                onChange={(event) => {
                  if (isTaskStatus(event.target.value)) set('status', event.target.value);
                }}
              >
                {TASK_STATUSES.map((status) => (
                  <MenuItem key={status} value={status} sx={{ gap: 1 }}>
                    <StatusIcon status={status} />
                    {STATUS_META[status].label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <FormControl fullWidth>
              <InputLabel id="task-priority-label">Priority</InputLabel>
              <Select<TaskPriority>
                labelId="task-priority-label"
                label="Priority"
                value={values.priority}
                onChange={(event) => {
                  const next = TASK_PRIORITIES.find((priority) => priority === event.target.value);
                  if (next) set('priority', next);
                }}
              >
                {TASK_PRIORITIES.map((priority) => (
                  <MenuItem key={priority} value={priority} sx={{ gap: 1 }}>
                    <PriorityIcon priority={priority} />
                    {PRIORITY_META[priority].label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Stack>

          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
            <FormControl fullWidth>
              <InputLabel id="task-assignee-label" shrink>
                Assignee
              </InputLabel>
              <Select
                labelId="task-assignee-label"
                label="Assignee"
                value={values.assigneeId}
                displayEmpty
                notched
                onChange={(event) => set('assigneeId', event.target.value)}
              >
                <MenuItem value="">
                  <Typography variant="body2" color="text.secondary">
                    Unassigned
                  </Typography>
                </MenuItem>
                {users.map((user) => (
                  <MenuItem key={user.id} value={user.id} sx={{ gap: 1 }}>
                    <UserAvatar name={user.name} seed={user.id} size={20} />
                    {user.name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <TextField
              label="Due date"
              type="date"
              value={values.dueDate}
              onChange={(event) => set('dueDate', event.target.value)}
              slotProps={{ inputLabel: { shrink: true } }}
              fullWidth
            />
          </Stack>

          <Autocomplete
            multiple
            freeSolo
            options={tagSuggestions}
            value={values.tags}
            onChange={(_event, next) =>
              set('tags', [...new Set(next.map((tag) => tag.trim().toLowerCase()).filter(Boolean))])
            }
            renderTags={(tags, getTagProps) =>
              tags.map((tag, index) => {
                const { key, ...tagProps } = getTagProps({ index });
                return <Chip key={key} size="small" label={tag} {...tagProps} />;
              })
            }
            renderInput={(params) => (
              <TextField {...params} label="Tags" placeholder="Type a tag and press Enter" />
            )}
          />

          {isEditing && (
            <Typography variant="caption" color="text.secondary">
              Created {formatDateTime(task.createdAt)} · Updated {formatDateTime(task.updatedAt)}
            </Typography>
          )}
        </Stack>
      </DialogContent>

      <DialogActions sx={{ justifyContent: 'space-between' }}>
        <Box>
          {isEditing && can('task:delete') && (
            <Button color="error" onClick={() => setDeleting(true)} disabled={busy}>
              Delete
            </Button>
          )}
        </Box>
        <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
          <Typography
            variant="caption"
            color="text.disabled"
            sx={{ display: { xs: 'none', sm: 'block' }, mr: 0.5 }}
          >
            {modKeyLabel()}+Enter to save
          </Typography>
          <Button variant="outlined" onClick={onClose} disabled={busy}>
            Cancel
          </Button>
          <Button type="submit" variant="contained" disabled={busy}>
            {busy ? 'Saving…' : isEditing ? 'Save changes' : 'Create task'}
          </Button>
        </Stack>
      </DialogActions>

      <DeleteTaskDialog
        task={deleting ? (task ?? null) : null}
        onClose={() => setDeleting(false)}
        onDeleted={onClose}
      />
    </Box>
  );
};

/** Global create/edit dialog, driven by Redux so any screen can open it. */
export const TaskFormDialog = () => {
  const dispatch = useAppDispatch();
  const theme = useTheme();
  const fullScreen = useMediaQuery(theme.breakpoints.down('sm'));
  const { open, taskId, defaultStatus } = useAppSelector(selectTaskDialog);
  const { isPending } = useTasksQuery();
  const task = useTaskById(taskId);
  const close = () => dispatch(taskDialogClosed());

  const waitingForTask = taskId !== null && task === undefined;

  return (
    <Dialog open={open} onClose={close} fullWidth maxWidth="sm" fullScreen={fullScreen}>
      {waitingForTask ? (
        <>
          <DialogTitle>{isPending ? 'Loading task…' : 'Task not found'}</DialogTitle>
          <DialogContent>
            {isPending ? (
              <Stack spacing={1.5}>
                <Skeleton variant="rounded" height={40} />
                <Skeleton variant="rounded" height={96} />
              </Stack>
            ) : (
              <Typography color="text.secondary" variant="body2">
                This task may have been deleted.
              </Typography>
            )}
          </DialogContent>
          <DialogActions>
            <Button variant="outlined" onClick={close}>
              Close
            </Button>
          </DialogActions>
        </>
      ) : (
        <TaskForm
          key={taskId ?? `new-${defaultStatus}`}
          task={task}
          defaultStatus={defaultStatus}
          onClose={close}
        />
      )}
    </Dialog>
  );
};
