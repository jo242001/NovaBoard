import { describe, expect, it } from 'vitest';
import { makeTask } from '@/test/factories';
import type { TaskFilters } from '@/types';
import {
  applyTaskChanges,
  countActiveFilters,
  filterTasks,
  groupTasksByStatus,
  isTaskOverdue,
  isTaskStatus,
  matchesSearch,
  sortTasks,
} from './task';

const NOW = new Date('2026-06-15T12:00:00');

const noFilters: TaskFilters = { search: '', status: 'all', priority: 'all', assigneeId: 'all' };

describe('isTaskStatus', () => {
  it('accepts known statuses and rejects everything else', () => {
    expect(isTaskStatus('review')).toBe(true);
    expect(isTaskStatus('done')).toBe(false);
    expect(isTaskStatus(undefined)).toBe(false);
  });
});

describe('isTaskOverdue', () => {
  it('is overdue when the due date is before today and the task is open', () => {
    expect(isTaskOverdue(makeTask({ dueDate: '2026-06-14T00:00:00' }), NOW)).toBe(true);
  });

  it('is not overdue when due today or later', () => {
    expect(isTaskOverdue(makeTask({ dueDate: '2026-06-15T00:00:00' }), NOW)).toBe(false);
    expect(isTaskOverdue(makeTask({ dueDate: '2026-06-20T00:00:00' }), NOW)).toBe(false);
  });

  it('ignores completed tasks and tasks without a due date', () => {
    expect(
      isTaskOverdue(makeTask({ status: 'completed', dueDate: '2026-01-01T00:00:00' }), NOW),
    ).toBe(false);
    expect(isTaskOverdue(makeTask({ dueDate: null }), NOW)).toBe(false);
  });
});

describe('matchesSearch', () => {
  const task = makeTask({ key: 'NB-42', title: 'Fix login bug', tags: ['auth'] });

  it('matches key, title, description and tags case-insensitively', () => {
    expect(matchesSearch(task, 'nb-42')).toBe(true);
    expect(matchesSearch(task, 'LOGIN')).toBe(true);
    expect(matchesSearch(task, 'architecture')).toBe(true);
    expect(matchesSearch(task, 'AUTH')).toBe(true);
  });

  it('treats a blank query as a match and rejects unrelated text', () => {
    expect(matchesSearch(task, '   ')).toBe(true);
    expect(matchesSearch(task, 'kubernetes')).toBe(false);
  });
});

describe('filterTasks', () => {
  const tasks = [
    makeTask({ id: '1', status: 'todo', priority: 'high', assigneeId: 'u1' }),
    makeTask({ id: '2', status: 'completed', priority: 'low', assigneeId: 'u2' }),
    makeTask({ id: '3', status: 'todo', priority: 'low', assigneeId: null }),
  ];
  const ids = (list: { id: string }[]) => list.map((task) => task.id);

  it('returns everything with no filters', () => {
    expect(ids(filterTasks(tasks, noFilters))).toEqual(['1', '2', '3']);
  });

  it('combines status, priority and assignee filters', () => {
    expect(ids(filterTasks(tasks, { ...noFilters, status: 'todo' }))).toEqual(['1', '3']);
    expect(ids(filterTasks(tasks, { ...noFilters, status: 'todo', priority: 'low' }))).toEqual([
      '3',
    ]);
    expect(ids(filterTasks(tasks, { ...noFilters, assigneeId: 'u2' }))).toEqual(['2']);
  });

  it('supports the "unassigned" assignee filter', () => {
    expect(ids(filterTasks(tasks, { ...noFilters, assigneeId: 'unassigned' }))).toEqual(['3']);
  });
});

describe('sortTasks', () => {
  it('does not mutate the input array', () => {
    const tasks = [makeTask({ id: 'a', priority: 'low' }), makeTask({ id: 'b', priority: 'high' })];
    const sorted = sortTasks(tasks, 'priority');
    expect(sorted.map((task) => task.id)).toEqual(['b', 'a']);
    expect(tasks.map((task) => task.id)).toEqual(['a', 'b']);
  });

  it('sorts by due date with undated tasks last', () => {
    const sorted = sortTasks(
      [
        makeTask({ id: 'none', dueDate: null }),
        makeTask({ id: 'late', dueDate: '2026-09-01T00:00:00.000Z' }),
        makeTask({ id: 'soon', dueDate: '2026-07-01T00:00:00.000Z' }),
      ],
      'dueDate',
    );
    expect(sorted.map((task) => task.id)).toEqual(['soon', 'late', 'none']);
  });

  it('sorts by most recently updated first', () => {
    const sorted = sortTasks(
      [
        makeTask({ id: 'old', updatedAt: '2026-01-01T00:00:00.000Z' }),
        makeTask({ id: 'new', updatedAt: '2026-03-01T00:00:00.000Z' }),
      ],
      'updated',
    );
    expect(sorted.map((task) => task.id)).toEqual(['new', 'old']);
  });
});

describe('groupTasksByStatus', () => {
  it('always returns every column, even when empty', () => {
    const groups = groupTasksByStatus([makeTask({ status: 'review' })]);
    expect(Object.keys(groups)).toEqual(['todo', 'in_progress', 'review', 'completed']);
    expect(groups.review).toHaveLength(1);
    expect(groups.todo).toHaveLength(0);
  });
});

describe('countActiveFilters', () => {
  it('counts only non-default filters', () => {
    expect(countActiveFilters(noFilters)).toBe(0);
    expect(
      countActiveFilters({ search: 'bug', status: 'todo', priority: 'all', assigneeId: 'u1' }),
    ).toBe(3);
  });
});

describe('applyTaskChanges', () => {
  it('stamps completedAt when moving to completed and clears it when reopened', () => {
    const done = applyTaskChanges(makeTask(), { status: 'completed' }, NOW);
    expect(done.completedAt).toBe(NOW.toISOString());
    expect(done.updatedAt).toBe(NOW.toISOString());

    const reopened = applyTaskChanges(done, { status: 'in_progress' }, NOW);
    expect(reopened.completedAt).toBeNull();
  });

  it('keeps completedAt unchanged when the status does not change', () => {
    const task = makeTask({ status: 'completed', completedAt: '2026-02-02T00:00:00.000Z' });
    expect(applyTaskChanges(task, { title: 'Renamed' }, NOW).completedAt).toBe(
      '2026-02-02T00:00:00.000Z',
    );
  });

  it('ignores undefined values and does not mutate the original', () => {
    const task = makeTask({ title: 'Original' });
    const updated = applyTaskChanges(task, { title: undefined, priority: 'high' }, NOW);
    expect(updated.title).toBe('Original');
    expect(updated.priority).toBe('high');
    expect(task.priority).toBe('medium');
  });
});
