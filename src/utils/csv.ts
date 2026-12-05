import { PRIORITY_META, STATUS_META } from '@/constants';
import type { PublicUser, Task } from '@/types';
import { toDateInputValue } from './date';

const CSV_HEADERS = [
  'Key',
  'Title',
  'Description',
  'Status',
  'Priority',
  'Assignee',
  'Due date',
  'Tags',
  'Created at',
  'Updated at',
] as const;

export const escapeCsvCell = (value: string): string =>
  /[",\r\n]/.test(value) ? `"${value.replace(/"/g, '""')}"` : value;

export const buildTasksCsv = (tasks: readonly Task[], users: readonly PublicUser[]): string => {
  const names = new Map(users.map((user) => [user.id, user.name]));
  const rows = tasks.map((task) =>
    [
      task.key,
      task.title,
      task.description,
      STATUS_META[task.status].label,
      PRIORITY_META[task.priority].label,
      task.assigneeId ? (names.get(task.assigneeId) ?? 'Unknown') : 'Unassigned',
      toDateInputValue(task.dueDate),
      task.tags.join('; '),
      task.createdAt,
      task.updatedAt,
    ]
      .map((cell) => escapeCsvCell(cell))
      .join(','),
  );
  return [CSV_HEADERS.join(','), ...rows].join('\r\n');
};

export const downloadCsv = (csv: string, filename: string): void => {
  // Prefix a BOM so Excel detects UTF-8 correctly.
  const blob = new Blob(['\uFEFF', csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 0);
};

export const exportTasksToCsv = (tasks: readonly Task[], users: readonly PublicUser[]): void => {
  downloadCsv(
    buildTasksCsv(tasks, users),
    `novaboard-tasks-${new Date().toISOString().slice(0, 10)}.csv`,
  );
};
