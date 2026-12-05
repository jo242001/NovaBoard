import { Typography } from '@mui/material';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { useDeleteTask } from '@/hooks/queries/useTasks';
import type { Task } from '@/types';

interface DeleteTaskDialogProps {
  task: Task | null;
  onClose: () => void;
  onDeleted?: () => void;
}

export const DeleteTaskDialog = ({ task, onClose, onDeleted }: DeleteTaskDialogProps) => {
  const deleteTask = useDeleteTask();

  const handleConfirm = async () => {
    if (!task) return;
    try {
      await deleteTask.mutateAsync(task);
      onClose();
      onDeleted?.();
    } catch {
      // The failure toast is raised globally; keep the dialog open so the user can retry.
    }
  };

  return (
    <ConfirmDialog
      open={task !== null}
      title="Delete task?"
      description={
        <>
          <Typography
            component="span"
            variant="body2"
            sx={{ fontWeight: 600, color: 'text.primary' }}
          >
            {task?.key} · {task?.title}
          </Typography>{' '}
          will be removed from the workspace. You can undo this right after.
        </>
      }
      confirmLabel="Delete task"
      destructive
      loading={deleteTask.isPending}
      onConfirm={() => void handleConfirm()}
      onClose={onClose}
    />
  );
};
