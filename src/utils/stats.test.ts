import { describe, expect, it } from 'vitest';
import { makePublicUser, makeTask } from '@/test/factories';
import { computeDashboardStats } from './stats';

const NOW = new Date('2026-06-15T12:00:00');

describe('computeDashboardStats', () => {
  const users = [
    makePublicUser({ id: 'u1', name: 'Alex Morgan' }),
    makePublicUser({ id: 'u2', name: 'Jane Cooper' }),
    makePublicUser({ id: 'u3', name: 'No Tasks' }),
  ];

  const tasks = [
    makeTask({ id: '1', status: 'todo', assigneeId: 'u1', dueDate: '2026-06-10T00:00:00' }),
    makeTask({ id: '2', status: 'in_progress', assigneeId: 'u1', dueDate: '2026-06-18T00:00:00' }),
    makeTask({
      id: '3',
      status: 'completed',
      assigneeId: 'u2',
      priority: 'high',
      createdAt: '2026-06-14T09:00:00',
      completedAt: '2026-06-15T09:00:00',
    }),
    makeTask({ id: '4', status: 'review', assigneeId: null }),
  ];

  const stats = computeDashboardStats(tasks, users, NOW);

  it('computes headline totals', () => {
    expect(stats.total).toBe(4);
    expect(stats.completed).toBe(1);
    expect(stats.open).toBe(3);
    expect(stats.completionRate).toBe(25);
  });

  it('counts overdue and due-this-week tasks', () => {
    expect(stats.overdue).toBe(1);
    expect(stats.dueThisWeek).toBe(1);
  });

  it('breaks tasks down by status and priority', () => {
    expect(stats.byStatus).toEqual({ todo: 1, in_progress: 1, review: 1, completed: 1 });
    expect(stats.byPriority.high).toBe(1);
    expect(stats.byPriority.medium).toBe(3);
  });

  it('builds workload per member, skipping members with no tasks', () => {
    expect(stats.workload.map((entry) => entry.userId)).toEqual(['u1', 'u2']);
    expect(stats.workload[0]).toMatchObject({ name: 'Alex', open: 2, completed: 0 });
  });

  it('produces a 14-day trend ending today', () => {
    expect(stats.trend).toHaveLength(14);
    expect(stats.trend.at(-1)).toMatchObject({ label: 'Jun 15', completed: 1 });
    expect(stats.trend.at(-2)).toMatchObject({ label: 'Jun 14', created: 1 });
  });

  it('handles an empty workspace', () => {
    const empty = computeDashboardStats([], users, NOW);
    expect(empty.total).toBe(0);
    expect(empty.completionRate).toBe(0);
    expect(empty.workload).toEqual([]);
  });
});
