import { TASK_KEY_PREFIX, TITLE_MAX_LENGTH } from '@/constants';
import type {
  Activity,
  AuthUser,
  CreateTaskInput,
  Notification,
  Permission,
  Task,
  TaskDraft,
  UpdateTaskInput,
} from '@/types';
import { createId } from '@/utils/id';
import { hasPermission } from '@/utils/permissions';
import { applyTaskChanges } from '@/utils/task';
import { ApiError } from './api/ApiError';
import { mockRequest } from './api/mockClient';
import { db } from './mock/db';

const nowIso = () => new Date().toISOString();

const assertPermission = (actor: AuthUser, permission: Permission) => {
  if (!hasPermission(actor.role, permission)) {
    throw new ApiError('FORBIDDEN', 'You do not have permission to perform this action.');
  }
};

const findTaskIndex = (id: string): number => {
  const index = db.tasks.findIndex((task) => task.id === id);
  if (index === -1) throw new ApiError('NOT_FOUND', 'This task no longer exists.');
  return index;
};

const sanitizeDraft = <T extends Partial<TaskDraft>>(draft: T): T => {
  const result = { ...draft };
  if (result.title !== undefined) {
    const title = result.title.trim();
    if (!title) throw new ApiError('BAD_REQUEST', 'Title is required.');
    if (title.length > TITLE_MAX_LENGTH) {
      throw new ApiError('BAD_REQUEST', `Title must be ${TITLE_MAX_LENGTH} characters or fewer.`);
    }
    result.title = title;
  }
  if (result.description !== undefined) result.description = result.description.trim();
  if (result.tags !== undefined) {
    result.tags = [...new Set(result.tags.map((tag) => tag.trim().toLowerCase()).filter(Boolean))];
  }
  if (result.assigneeId && !db.users.some((user) => user.id === result.assigneeId)) {
    throw new ApiError('BAD_REQUEST', 'The selected assignee does not exist.');
  }
  return result;
};

const recordActivity = (
  task: Task,
  actor: AuthUser,
  details: Partial<Activity> & Pick<Activity, 'action'>,
) => {
  db.activities.unshift({
    id: createId('act'),
    actorId: actor.id,
    taskId: task.id,
    taskKey: task.key,
    taskTitle: task.title,
    createdAt: nowIso(),
    ...details,
  });
};

const pushNotification = (notification: Omit<Notification, 'id' | 'createdAt' | 'read'>) => {
  db.notifications.unshift({
    ...notification,
    id: createId('ntf'),
    read: false,
    createdAt: nowIso(),
  });
};

const notifyAssignment = (task: Task, actor: AuthUser) => {
  if (!task.assigneeId || task.assigneeId === actor.id) return;
  pushNotification({
    userId: task.assigneeId,
    type: 'info',
    title: 'New assignment',
    message: `${actor.name} assigned you ${task.key} · ${task.title}.`,
    taskId: task.id,
  });
};

const byUpdatedDesc = (a: Task, b: Task) => b.updatedAt.localeCompare(a.updatedAt);

export const taskService = {
  list: (): Promise<Task[]> => mockRequest(() => [...db.tasks].sort(byUpdatedDesc)),

  create: (input: CreateTaskInput, actor: AuthUser): Promise<Task> =>
    mockRequest(
      () => {
        assertPermission(actor, 'task:create');
        const draft = sanitizeDraft(input);
        const timestamp = nowIso();
        db.taskSequence += 1;
        const task: Task = {
          ...draft,
          id: createId('tsk'),
          key: `${TASK_KEY_PREFIX}-${db.taskSequence}`,
          reporterId: actor.id,
          createdAt: timestamp,
          updatedAt: timestamp,
          completedAt: draft.status === 'completed' ? timestamp : null,
        };
        db.tasks.unshift(task);
        recordActivity(task, actor, { action: 'created' });
        notifyAssignment(task, actor);
        return task;
      },
      { mutates: true },
    ),

  update: ({ id, ...changes }: UpdateTaskInput, actor: AuthUser): Promise<Task> =>
    mockRequest(
      () => {
        assertPermission(actor, 'task:update');
        const index = findTaskIndex(id);
        const previous = db.tasks[index] as Task;
        const draft = sanitizeDraft(changes);
        const statusChanged = draft.status !== undefined && draft.status !== previous.status;
        const assigneeChanged =
          draft.assigneeId !== undefined && draft.assigneeId !== previous.assigneeId;

        const updated = applyTaskChanges(previous, draft);
        db.tasks[index] = updated;

        if (statusChanged) {
          recordActivity(updated, actor, {
            action: 'status_changed',
            fromStatus: previous.status,
            toStatus: updated.status,
          });
          if (updated.status === 'review' && updated.reporterId !== actor.id) {
            pushNotification({
              userId: updated.reporterId,
              type: 'info',
              title: 'Ready for review',
              message: `${actor.name} moved ${updated.key} · ${updated.title} to review.`,
              taskId: updated.id,
            });
          }
        }
        if (assigneeChanged) {
          recordActivity(updated, actor, { action: 'assigned', assigneeId: updated.assigneeId });
          notifyAssignment(updated, actor);
        }
        if (!statusChanged && !assigneeChanged) {
          recordActivity(updated, actor, { action: 'updated' });
        }
        return updated;
      },
      { mutates: true },
    ),

  remove: (id: string, actor: AuthUser): Promise<void> =>
    mockRequest(
      () => {
        assertPermission(actor, 'task:delete');
        const [task] = db.tasks.splice(findTaskIndex(id), 1);
        if (task) recordActivity(task, actor, { action: 'deleted' });
      },
      { mutates: true },
    ),

  /** Re-inserts a previously deleted task (powers "Undo" on delete). */
  restore: (task: Task, actor: AuthUser): Promise<Task> =>
    mockRequest(
      () => {
        assertPermission(actor, 'task:delete');
        if (db.tasks.some((existing) => existing.id === task.id)) {
          throw new ApiError('CONFLICT', 'This task has already been restored.');
        }
        const restored: Task = { ...task, updatedAt: nowIso() };
        db.tasks.unshift(restored);
        recordActivity(restored, actor, { action: 'restored' });
        return restored;
      },
      { mutates: true },
    ),
};
