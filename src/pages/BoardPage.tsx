import { Button, Stack } from '@mui/material';
import AddRoundedIcon from '@mui/icons-material/AddRounded';
import { PageHeader } from '@/components/common/PageHeader';
import { ErrorState } from '@/components/feedback/ErrorState';
import { KanbanBoard } from '@/components/kanban/KanbanBoard';
import { BoardSkeleton } from '@/components/skeletons/Skeletons';
import { TaskFiltersBar } from '@/components/tasks/TaskFiltersBar';
import { useFilteredTasks } from '@/hooks/queries/useTasks';
import { useAppDispatch } from '@/hooks/redux';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { usePermissions } from '@/hooks/usePermissions';
import { createTaskDialogOpened } from '@/store/slices/uiSlice';

export const BoardPage = () => {
  useDocumentTitle('Board');
  const dispatch = useAppDispatch();
  const { can } = usePermissions();
  const { tasks, allTasks, isPending, isError, error, refetch, isFetching } = useFilteredTasks({
    ignoreStatus: true,
  });

  return (
    <Stack spacing={2.5}>
      <PageHeader
        title="Board"
        description="Drag cards between columns to update their status."
        actions={
          can('task:create') && (
            <Button
              variant="contained"
              startIcon={<AddRoundedIcon />}
              onClick={() => dispatch(createTaskDialogOpened(undefined))}
            >
              New task
            </Button>
          )
        }
      />

      <TaskFiltersBar
        tasks={tasks}
        totalCount={allTasks.length}
        hideStatus
        showSort={false}
        showExport={false}
      />

      {isPending ? (
        <BoardSkeleton />
      ) : isError ? (
        <ErrorState
          error={error}
          title="Could not load the board"
          onRetry={() => void refetch()}
          retrying={isFetching}
        />
      ) : (
        <KanbanBoard tasks={tasks} />
      )}
    </Stack>
  );
};
