import { addDays, format, isAfter, isBefore, parseISO, startOfDay, subDays } from 'date-fns';
import { TASK_PRIORITIES, TASK_STATUSES } from '@/constants';
import type { DashboardStats, PublicUser, Task, TaskPriority, TaskStatus } from '@/types';
import { isTaskOverdue } from './task';
import { getFirstName } from './user';

const TREND_DAYS = 14;

const countBy = <K extends string>(
  keys: readonly K[],
  getKey: (task: Task) => K,
  tasks: Task[],
) => {
  const counts = Object.fromEntries(keys.map((key) => [key, 0])) as Record<K, number>;
  for (const task of tasks) counts[getKey(task)] += 1;
  return counts;
};

const isWithin = (iso: string | null, start: Date, end: Date) => {
  if (!iso) return false;
  const date = parseISO(iso);
  return !isBefore(date, start) && isBefore(date, end);
};

export const computeDashboardStats = (
  tasks: Task[],
  users: PublicUser[],
  now: Date = new Date(),
): DashboardStats => {
  const today = startOfDay(now);
  const tomorrow = addDays(today, 1);
  const weekAgo = subDays(today, 6);
  const nextWeek = addDays(today, 7);

  const byStatus = countBy<TaskStatus>(TASK_STATUSES, (task) => task.status, tasks);
  const byPriority = countBy<TaskPriority>(TASK_PRIORITIES, (task) => task.priority, tasks);

  const completed = byStatus.completed;
  const open = tasks.length - completed;

  const workload = users
    .map((user) => {
      const assigned = tasks.filter((task) => task.assigneeId === user.id);
      const done = assigned.filter((task) => task.status === 'completed').length;
      return {
        userId: user.id,
        name: getFirstName(user.name),
        open: assigned.length - done,
        completed: done,
      };
    })
    .filter((entry) => entry.open + entry.completed > 0)
    .sort((a, b) => b.open + b.completed - (a.open + a.completed));

  const trend = Array.from({ length: TREND_DAYS }, (_, index) => {
    const dayStart = subDays(today, TREND_DAYS - 1 - index);
    const dayEnd = addDays(dayStart, 1);
    return {
      label: format(dayStart, 'MMM d'),
      created: tasks.filter((task) => isWithin(task.createdAt, dayStart, dayEnd)).length,
      completed: tasks.filter((task) => isWithin(task.completedAt, dayStart, dayEnd)).length,
    };
  });

  return {
    total: tasks.length,
    completed,
    open,
    overdue: tasks.filter((task) => isTaskOverdue(task, now)).length,
    dueThisWeek: tasks.filter(
      (task) =>
        task.status !== 'completed' &&
        task.dueDate !== null &&
        !isBefore(parseISO(task.dueDate), today) &&
        isBefore(parseISO(task.dueDate), nextWeek),
    ).length,
    completionRate: tasks.length === 0 ? 0 : Math.round((completed / tasks.length) * 100),
    createdThisWeek: tasks.filter((task) => isWithin(task.createdAt, weekAgo, tomorrow)).length,
    completedThisWeek: tasks.filter(
      (task) => task.completedAt !== null && isAfter(parseISO(task.completedAt), weekAgo),
    ).length,
    byStatus,
    byPriority,
    workload,
    trend,
  };
};
