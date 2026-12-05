import { isBefore, parseISO, startOfDay } from 'date-fns';
import { PRIORITY_META, TASK_STATUSES } from '@/constants';
import type { Task, TaskDraft, TaskFilters, TaskSortKey, TaskStatus } from '@/types';

export const isTaskStatus = (value: unknown): value is TaskStatus =>
  typeof value === 'string' && (TASK_STATUSES as readonly string[]).includes(value);

/**
 * Pure, immutable task update shared by the mock API and optimistic UI updates,
 * so both always agree on how `updatedAt` / `completedAt` change.
 */
export const applyTaskChanges = (
  task: Task,
  changes: Partial<TaskDraft>,
  now: Date = new Date(),
): Task => {
  const defined = Object.fromEntries(
    Object.entries(changes).filter(([, value]) => value !== undefined),
  ) as Partial<TaskDraft>;
  const timestamp = now.toISOString();
  const statusChanged = defined.status !== undefined && defined.status !== task.status;

  return {
    ...task,
    ...defined,
    updatedAt: timestamp,
    completedAt: statusChanged
      ? defined.status === 'completed'
        ? timestamp
        : null
      : task.completedAt,
  };
};

export const isTaskOverdue = (task: Task, now: Date = new Date()): boolean =>
  task.status !== 'completed' &&
  task.dueDate !== null &&
  isBefore(parseISO(task.dueDate), startOfDay(now));

export const matchesSearch = (task: Task, search: string): boolean => {
  const query = search.trim().toLowerCase();
  if (!query) return true;
  return (
    task.key.toLowerCase().includes(query) ||
    task.title.toLowerCase().includes(query) ||
    task.description.toLowerCase().includes(query) ||
    task.tags.some((tag) => tag.toLowerCase().includes(query))
  );
};

export const filterTasks = (tasks: readonly Task[], filters: TaskFilters): Task[] =>
  tasks.filter((task) => {
    if (!matchesSearch(task, filters.search)) return false;
    if (filters.status !== 'all' && task.status !== filters.status) return false;
    if (filters.priority !== 'all' && task.priority !== filters.priority) return false;
    if (filters.assigneeId === 'unassigned') return task.assigneeId === null;
    if (filters.assigneeId !== 'all' && task.assigneeId !== filters.assigneeId) return false;
    return true;
  });

const timestamp = (iso: string | null, fallback: number) =>
  iso ? new Date(iso).getTime() : fallback;

const comparators: Record<TaskSortKey, (a: Task, b: Task) => number> = {
  updated: (a, b) => timestamp(b.updatedAt, 0) - timestamp(a.updatedAt, 0),
  created: (a, b) => timestamp(b.createdAt, 0) - timestamp(a.createdAt, 0),
  priority: (a, b) =>
    PRIORITY_META[b.priority].rank - PRIORITY_META[a.priority].rank ||
    timestamp(b.updatedAt, 0) - timestamp(a.updatedAt, 0),
  dueDate: (a, b) =>
    timestamp(a.dueDate, Number.POSITIVE_INFINITY) - timestamp(b.dueDate, Number.POSITIVE_INFINITY),
};

export const sortTasks = (tasks: readonly Task[], sort: TaskSortKey): Task[] =>
  [...tasks].sort(comparators[sort]);

export const groupTasksByStatus = (tasks: readonly Task[]): Record<TaskStatus, Task[]> => {
  const groups = Object.fromEntries(
    TASK_STATUSES.map((status) => [status, [] as Task[]]),
  ) as Record<TaskStatus, Task[]>;
  for (const task of tasks) groups[task.status].push(task);
  return groups;
};

export const countActiveFilters = (filters: TaskFilters): number =>
  [filters.status, filters.priority, filters.assigneeId].filter((value) => value !== 'all').length +
  (filters.search.trim() ? 1 : 0);
