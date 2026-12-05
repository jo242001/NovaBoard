export type TaskStatus = 'todo' | 'in_progress' | 'review' | 'completed';

export type TaskPriority = 'low' | 'medium' | 'high' | 'critical';

export interface Task {
  id: string;
  /** Human-readable identifier, e.g. `NB-12`. */
  key: string;
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  assigneeId: string | null;
  reporterId: string;
  dueDate: string | null;
  tags: string[];
  createdAt: string;
  updatedAt: string;
  completedAt: string | null;
}

export type TaskDraft = Pick<
  Task,
  'title' | 'description' | 'status' | 'priority' | 'assigneeId' | 'dueDate' | 'tags'
>;

export type CreateTaskInput = TaskDraft;

export type UpdateTaskInput = { id: string } & Partial<TaskDraft>;

export type TaskSortKey = 'updated' | 'created' | 'priority' | 'dueDate';

export interface TaskFilters {
  search: string;
  status: TaskStatus | 'all';
  priority: TaskPriority | 'all';
  assigneeId: string | 'all' | 'unassigned';
}
