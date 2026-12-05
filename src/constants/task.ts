import type { TaskPriority, TaskSortKey, TaskStatus } from '@/types';

export const TASK_STATUSES = [
  'todo',
  'in_progress',
  'review',
  'completed',
] as const satisfies readonly TaskStatus[];

export const TASK_PRIORITIES = [
  'critical',
  'high',
  'medium',
  'low',
] as const satisfies readonly TaskPriority[];

export const STATUS_META: Record<TaskStatus, { label: string; color: string }> = {
  todo: { label: 'To Do', color: '#8B8F9C' },
  in_progress: { label: 'In Progress', color: '#E2A325' },
  review: { label: 'In Review', color: '#5E6AD2' },
  completed: { label: 'Done', color: '#26A269' },
};

export const PRIORITY_META: Record<TaskPriority, { label: string; color: string; rank: number }> = {
  critical: { label: 'Urgent', color: '#E5484D', rank: 4 },
  high: { label: 'High', color: '#F76B15', rank: 3 },
  medium: { label: 'Medium', color: '#5E6AD2', rank: 2 },
  low: { label: 'Low', color: '#8B8F9C', rank: 1 },
};

export const SORT_OPTIONS: ReadonlyArray<{ value: TaskSortKey; label: string }> = [
  { value: 'updated', label: 'Last updated' },
  { value: 'created', label: 'Newest' },
  { value: 'priority', label: 'Priority' },
  { value: 'dueDate', label: 'Due date' },
];

export const TITLE_MAX_LENGTH = 120;
export const DESCRIPTION_MAX_LENGTH = 2000;
