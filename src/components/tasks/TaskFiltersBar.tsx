import { useEffect, useState } from 'react';
import { Button, InputAdornment, Stack, TextField, Typography } from '@mui/material';
import SearchRoundedIcon from '@mui/icons-material/SearchRounded';
import FileDownloadOutlinedIcon from '@mui/icons-material/FileDownloadOutlined';
import RestartAltRoundedIcon from '@mui/icons-material/RestartAltRounded';
import { FilterSelect, type FilterOption } from '@/components/common/FilterSelect';
import { PriorityIcon } from '@/components/common/PriorityIcon';
import { StatusIcon } from '@/components/common/StatusIcon';
import { UserAvatar } from '@/components/common/UserAvatar';
import {
  PRIORITY_META,
  SORT_OPTIONS,
  STATUS_META,
  TASK_PRIORITIES,
  TASK_STATUSES,
} from '@/constants';
import { useUserDirectory } from '@/hooks/queries/useUsers';
import { useAppDispatch, useAppSelector } from '@/hooks/redux';
import { useDebouncedValue } from '@/hooks/useDebouncedValue';
import {
  filtersReset,
  filtersUpdated,
  selectTaskFilters,
  selectTaskSort,
  sortChanged,
} from '@/store/slices/taskFiltersSlice';
import type { Task, TaskFilters, TaskPriority, TaskStatus } from '@/types';
import { exportTasksToCsv } from '@/utils/csv';
import { countActiveFilters } from '@/utils/task';
import { notify } from '@/utils/toast';

interface TaskFiltersBarProps {
  /** Tasks currently visible (used for the count and CSV export). */
  tasks: readonly Task[];
  totalCount: number;
  hideStatus?: boolean;
  showSort?: boolean;
  showExport?: boolean;
}

export const TaskFiltersBar = ({
  tasks,
  totalCount,
  hideStatus = false,
  showSort = true,
  showExport = true,
}: TaskFiltersBarProps) => {
  const dispatch = useAppDispatch();
  const filters = useAppSelector(selectTaskFilters);
  const sort = useAppSelector(selectTaskSort);
  const { users } = useUserDirectory();

  // Keep typing snappy: the input is local state, the store is updated debounced.
  const [searchText, setSearchText] = useState(filters.search);
  const debouncedSearch = useDebouncedValue(searchText, 200);

  useEffect(() => {
    dispatch(filtersUpdated({ search: debouncedSearch }));
  }, [debouncedSearch, dispatch]);

  // Reflect external resets (e.g. "Clear filters") in the input without an effect:
  // adjusting state while rendering is React's recommended pattern for derived resets.
  const [seenSearch, setSeenSearch] = useState(filters.search);
  if (filters.search !== seenSearch) {
    setSeenSearch(filters.search);
    if (filters.search === '') setSearchText('');
  }

  const statusOptions: FilterOption<TaskFilters['status']>[] = [
    { value: 'all', label: 'All statuses' },
    ...TASK_STATUSES.map((status: TaskStatus) => ({
      value: status,
      label: STATUS_META[status].label,
      icon: <StatusIcon status={status} />,
    })),
  ];

  const priorityOptions: FilterOption<TaskFilters['priority']>[] = [
    { value: 'all', label: 'All priorities' },
    ...TASK_PRIORITIES.map((priority: TaskPriority) => ({
      value: priority,
      label: PRIORITY_META[priority].label,
      icon: <PriorityIcon priority={priority} />,
    })),
  ];

  const assigneeOptions: FilterOption<string>[] = [
    { value: 'all', label: 'Everyone' },
    { value: 'unassigned', label: 'Unassigned' },
    ...users.map((user) => ({
      value: user.id,
      label: user.name,
      icon: <UserAvatar name={user.name} seed={user.id} size={18} />,
    })),
  ];

  const activeCount =
    countActiveFilters(filters) - (hideStatus && filters.status !== 'all' ? 1 : 0);

  return (
    <Stack spacing={1.5}>
      <Stack
        direction={{ xs: 'column', md: 'row' }}
        spacing={1}
        sx={{ alignItems: { md: 'center' } }}
      >
        <TextField
          value={searchText}
          onChange={(event) => setSearchText(event.target.value)}
          placeholder="Search by key, title, description or tag…"
          slotProps={{
            htmlInput: { 'aria-label': 'Search tasks' },
            input: {
              startAdornment: (
                <InputAdornment position="start">
                  <SearchRoundedIcon fontSize="small" />
                </InputAdornment>
              ),
            },
          }}
          sx={{ flex: 1, maxWidth: { md: 380 } }}
        />

        <Stack
          direction="row"
          spacing={1}
          useFlexGap
          sx={{ flexWrap: 'wrap', alignItems: 'center' }}
        >
          {!hideStatus && (
            <FilterSelect
              label="Status"
              value={filters.status}
              options={statusOptions}
              allValue="all"
              onChange={(status) => dispatch(filtersUpdated({ status }))}
            />
          )}
          <FilterSelect
            label="Priority"
            value={filters.priority}
            options={priorityOptions}
            allValue="all"
            onChange={(priority) => dispatch(filtersUpdated({ priority }))}
          />
          <FilterSelect
            label="Assignee"
            value={filters.assigneeId}
            options={assigneeOptions}
            allValue="all"
            onChange={(assigneeId) => dispatch(filtersUpdated({ assigneeId }))}
          />
          {showSort && (
            <FilterSelect
              label="Sort"
              value={sort}
              options={SORT_OPTIONS.map(({ value, label }) => ({ value, label }))}
              onChange={(next) => dispatch(sortChanged(next))}
              minWidth={150}
            />
          )}
          {activeCount > 0 && (
            <Button
              size="small"
              startIcon={<RestartAltRoundedIcon />}
              onClick={() => dispatch(filtersReset())}
            >
              Clear
            </Button>
          )}
        </Stack>

        {showExport && (
          <Button
            variant="outlined"
            startIcon={<FileDownloadOutlinedIcon />}
            disabled={tasks.length === 0}
            onClick={() => {
              exportTasksToCsv(tasks, users);
              notify.success(
                `Exported ${tasks.length} ${tasks.length === 1 ? 'task' : 'tasks'} to CSV`,
              );
            }}
            sx={{ ml: { md: 'auto !important' } }}
          >
            Export CSV
          </Button>
        )}
      </Stack>

      <Typography variant="caption" color="text.secondary" aria-live="polite">
        Showing {tasks.length} of {totalCount} {totalCount === 1 ? 'task' : 'tasks'}
      </Typography>
    </Stack>
  );
};
