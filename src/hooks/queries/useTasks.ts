import { useMemo } from 'react';
import { useMutation, useQuery, useQueryClient, type QueryClient } from '@tanstack/react-query';
import { STATUS_META } from '@/constants';
import { ApiError } from '@/services/api/ApiError';
import { taskService } from '@/services/taskService';
import { useAppSelector } from '@/hooks/redux';
import { selectCurrentUser } from '@/store/slices/authSlice';
import { selectTaskFilters, selectTaskSort } from '@/store/slices/taskFiltersSlice';
import type { AuthUser, CreateTaskInput, Task, TaskStatus, UpdateTaskInput } from '@/types';
import { getErrorMessage } from '@/utils/errors';
import { applyTaskChanges, filterTasks, sortTasks } from '@/utils/task';
import { notify } from '@/utils/toast';
import { queryKeys } from './keys';

const EMPTY_TASKS: Task[] = [];

const requireActor = (actor: AuthUser | null): AuthUser => {
  if (!actor) throw new ApiError('UNAUTHORIZED', 'Your session has expired. Please sign in again.');
  return actor;
};

/** Everything a task change can affect: the list, the audit trail and notifications. */
export const invalidateTaskData = (queryClient: QueryClient) =>
  Promise.all([
    queryClient.invalidateQueries({ queryKey: queryKeys.tasks.all }),
    queryClient.invalidateQueries({ queryKey: queryKeys.activities.all }),
    queryClient.invalidateQueries({ queryKey: queryKeys.notifications.all }),
  ]);

export const useTasksQuery = () =>
  useQuery({
    queryKey: queryKeys.tasks.all,
    queryFn: () => taskService.list(),
  });

export const useTaskById = (id: string | null): Task | undefined => {
  const { data } = useTasksQuery();
  return useMemo(() => (id ? data?.find((task) => task.id === id) : undefined), [data, id]);
};

interface FilteredTasksOptions {
  /** Ignore the status filter (the board always shows every status as a column). */
  ignoreStatus?: boolean;
}

export const useFilteredTasks = ({ ignoreStatus = false }: FilteredTasksOptions = {}) => {
  const { data, isPending, isError, error, refetch, isFetching } = useTasksQuery();
  const filters = useAppSelector(selectTaskFilters);
  const sort = useAppSelector(selectTaskSort);
  const allTasks = data ?? EMPTY_TASKS;

  const tasks = useMemo(
    () =>
      sortTasks(
        filterTasks(allTasks, ignoreStatus ? { ...filters, status: 'all' } : filters),
        sort,
      ),
    [allTasks, filters, sort, ignoreStatus],
  );

  return { tasks, allTasks, isPending, isError, error, refetch, isFetching };
};

export const useCreateTask = () => {
  const queryClient = useQueryClient();
  const actor = useAppSelector(selectCurrentUser);

  return useMutation({
    mutationFn: (input: CreateTaskInput) => taskService.create(input, requireActor(actor)),
    onSuccess: (task) => {
      notify.success(`Created ${task.key}`, { description: task.title });
    },
    onSettled: () => invalidateTaskData(queryClient),
  });
};

interface UpdateContext {
  previousTasks: Task[] | undefined;
  previousTask: Task | undefined;
}

export const useUpdateTask = () => {
  const queryClient = useQueryClient();
  const actor = useAppSelector(selectCurrentUser);

  const undoStatusChange = async (task: Task, status: TaskStatus) => {
    try {
      await taskService.update({ id: task.id, status }, requireActor(actor));
      notify.info(`${task.key} moved back to ${STATUS_META[status].label}`);
    } catch (error) {
      notify.error(getErrorMessage(error));
    } finally {
      await invalidateTaskData(queryClient);
    }
  };

  return useMutation<Task, Error, UpdateTaskInput, UpdateContext>({
    mutationFn: (input) => taskService.update(input, requireActor(actor)),

    // Optimistic update: the UI changes instantly and rolls back if the request fails.
    onMutate: async ({ id, ...changes }) => {
      await queryClient.cancelQueries({ queryKey: queryKeys.tasks.all });
      const previousTasks = queryClient.getQueryData<Task[]>(queryKeys.tasks.all);
      const previousTask = previousTasks?.find((task) => task.id === id);
      queryClient.setQueryData<Task[]>(queryKeys.tasks.all, (tasks) =>
        tasks?.map((task) => (task.id === id ? applyTaskChanges(task, changes) : task)),
      );
      return { previousTasks, previousTask };
    },

    onError: (_error, _input, context) => {
      if (context?.previousTasks) {
        queryClient.setQueryData(queryKeys.tasks.all, context.previousTasks);
      }
    },

    onSuccess: (task, _input, context) => {
      const previous = context?.previousTask;
      if (previous && previous.status !== task.status) {
        notify.success(`${task.key} moved to ${STATUS_META[task.status].label}`, {
          action: { label: 'Undo', onClick: () => void undoStatusChange(task, previous.status) },
        });
      } else {
        notify.success(`${task.key} updated`);
      }
    },

    onSettled: () => invalidateTaskData(queryClient),
  });
};

export const useDeleteTask = () => {
  const queryClient = useQueryClient();
  const actor = useAppSelector(selectCurrentUser);

  const restoreTask = async (task: Task) => {
    try {
      await taskService.restore(task, requireActor(actor));
      notify.success(`Restored ${task.key}`);
    } catch (error) {
      notify.error(getErrorMessage(error));
    } finally {
      await invalidateTaskData(queryClient);
    }
  };

  return useMutation<void, Error, Task, { previousTasks: Task[] | undefined }>({
    mutationFn: (task) => taskService.remove(task.id, requireActor(actor)),

    onMutate: async (task) => {
      await queryClient.cancelQueries({ queryKey: queryKeys.tasks.all });
      const previousTasks = queryClient.getQueryData<Task[]>(queryKeys.tasks.all);
      queryClient.setQueryData<Task[]>(queryKeys.tasks.all, (tasks) =>
        tasks?.filter((item) => item.id !== task.id),
      );
      return { previousTasks };
    },

    onError: (_error, _task, context) => {
      if (context?.previousTasks) {
        queryClient.setQueryData(queryKeys.tasks.all, context.previousTasks);
      }
    },

    onSuccess: (_result, task) => {
      notify.success(`Deleted ${task.key}`, {
        description: task.title,
        action: { label: 'Undo', onClick: () => void restoreTask(task) },
      });
    },

    onSettled: () => invalidateTaskData(queryClient),
  });
};
