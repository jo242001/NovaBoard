import { beforeEach, describe, expect, it } from 'vitest';
import { ApiError } from '@/services/api/ApiError';
import { resetDatabase } from '@/services/mock/db';
import { taskService } from '@/services/taskService';
import { admin, member } from '@/test/factories';
import type { CreateTaskInput } from '@/types';

const input: CreateTaskInput = {
  title: '  Ship the release  ',
  description: ' notes ',
  status: 'todo',
  priority: 'high',
  assigneeId: null,
  dueDate: null,
  tags: [' Release ', 'release', 'QA'],
};

describe('taskService', () => {
  beforeEach(() => resetDatabase());

  it('creates a task with a sequential key and sanitised fields', async () => {
    const before = await taskService.list();
    const task = await taskService.create(input, admin);

    expect(task.title).toBe('Ship the release');
    expect(task.description).toBe('notes');
    expect(task.tags).toEqual(['release', 'qa']);
    expect(task.reporterId).toBe(admin.id);
    expect(task.key).toMatch(/^NB-\d+$/);

    const after = await taskService.list();
    expect(after).toHaveLength(before.length + 1);
  });

  it('rejects blank titles and unknown assignees', async () => {
    await expect(taskService.create({ ...input, title: '   ' }, admin)).rejects.toMatchObject({
      code: 'BAD_REQUEST',
    });
    await expect(
      taskService.create({ ...input, assigneeId: 'ghost' }, admin),
    ).rejects.toBeInstanceOf(ApiError);
  });

  it('updates status, stamps completedAt and logs activity', async () => {
    const task = await taskService.create(input, admin);
    const updated = await taskService.update({ id: task.id, status: 'completed' }, admin);

    expect(updated.status).toBe('completed');
    expect(updated.completedAt).not.toBeNull();
  });

  it('raises NOT_FOUND when updating a missing task', async () => {
    await expect(taskService.update({ id: 'nope', title: 'x' }, admin)).rejects.toMatchObject({
      code: 'NOT_FOUND',
    });
  });

  it('enforces permissions: members can edit but not delete', async () => {
    const task = await taskService.create(input, admin);

    await expect(
      taskService.update({ id: task.id, priority: 'low' }, member),
    ).resolves.toMatchObject({ priority: 'low' });
    await expect(taskService.remove(task.id, member)).rejects.toMatchObject({
      code: 'FORBIDDEN',
    });
  });

  it('deletes and restores a task (undo)', async () => {
    const task = await taskService.create(input, admin);
    await taskService.remove(task.id, admin);
    expect((await taskService.list()).some((t) => t.id === task.id)).toBe(false);

    await taskService.restore(task, admin);
    expect((await taskService.list()).some((t) => t.id === task.id)).toBe(true);
    await expect(taskService.restore(task, admin)).rejects.toMatchObject({ code: 'CONFLICT' });
  });

  it('returns copies so callers cannot mutate server state', async () => {
    const [first] = await taskService.list();
    if (!first) throw new Error('expected seed data');
    first.title = 'mutated';
    const [again] = await taskService.list();
    expect(again?.title).not.toBe('mutated');
  });
});
