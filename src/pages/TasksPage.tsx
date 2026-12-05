import { Button, Stack } from '@mui/material';
import AddRoundedIcon from '@mui/icons-material/AddRounded';
import SearchOffOutlinedIcon from '@mui/icons-material/SearchOffOutlined';
import TaskAltOutlinedIcon from '@mui/icons-material/TaskAltOutlined';
import { EmptyState } from '@/components/common/EmptyState';
import { PageHeader } from '@/components/common/PageHeader';
import { ErrorState } from '@/components/feedback/ErrorState';
import { TaskListSkeleton } from '@/components/skeletons/Skeletons';
import { TaskFiltersBar } from '@/components/tasks/TaskFiltersBar';
import { TaskTable } from '@/components/tasks/TaskTable';
import { useFilteredTasks } from '@/hooks/queries/useTasks';
import { useAppDispatch } from '@/hooks/redux';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { usePermissions } from '@/hooks/usePermissions';
import { filtersReset } from '@/store/slices/taskFiltersSlice';
import { createTaskDialogOpened } from '@/store/slices/uiSlice';

export const TasksPage = () => {
  useDocumentTitle('Tasks');
  const dispatch = useAppDispatch();
  const { can } = usePermissions();
  const { tasks, allTasks, isPending, isError, error, refetch, isFetching } = useFilteredTasks();

  const createButton = can('task:create') && (
    <Button
      variant="contained"
      startIcon={<AddRoundedIcon />}
      onClick={() => dispatch(createTaskDialogOpened(undefined))}
    >
      New task
    </Button>
  );

  return (
    <Stack spacing={2.5}>
      <PageHeader
        title="Tasks"
        description="Create, filter, assign and export work items."
        actions={createButton}
      />

      <TaskFiltersBar tasks={tasks} totalCount={allTasks.length} />

      {isPending ? (
        <TaskListSkeleton />
      ) : isError ? (
        <ErrorState
          error={error}
          title="Could not load tasks"
          onRetry={() => void refetch()}
          retrying={isFetching}
        />
      ) : allTasks.length === 0 ? (
        <EmptyState
          icon={<TaskAltOutlinedIcon />}
          title="No tasks yet"
          description="Create your first task to start tracking work."
          action={createButton}
        />
      ) : tasks.length === 0 ? (
        <EmptyState
          icon={<SearchOffOutlinedIcon />}
          title="No tasks match your filters"
          description="Try a different search or clear the filters."
          action={
            <Button variant="outlined" onClick={() => dispatch(filtersReset())}>
              Clear filters
            </Button>
          }
        />
      ) : (
        <TaskTable tasks={tasks} />
      )}
    </Stack>
  );
};
