import { TASK_KEY_PREFIX } from '@/constants';
import type { Activity, Notification, Task, TaskPriority, TaskStatus, User } from '@/types';

export const MOCK_DB_VERSION = 2;

export interface MockDatabase {
  version: number;
  taskSequence: number;
  users: User[];
  tasks: Task[];
  activities: Activity[];
  notifications: Notification[];
}

const DAY_MS = 86_400_000;

/**
 * ISO timestamp `offsetDays` from now at the given local hour. Past and
 * same-day timestamps are clamped so seeded history never lies in the future.
 */
const at = (offsetDays: number, hour = 10, minute = 0): string => {
  const now = Date.now();
  const date = new Date(now + offsetDays * DAY_MS);
  date.setHours(hour, minute, 0, 0);
  if (offsetDays <= 0 && date.getTime() > now) return new Date(now - 5 * 60_000).toISOString();
  return date.toISOString();
};

const users: User[] = [
  {
    id: 'u1',
    name: 'Alex Morgan',
    email: 'admin@novaboard.com',
    password: 'admin123',
    role: 'admin',
    title: 'Engineering Manager',
    createdAt: at(-420),
  },
  {
    id: 'u2',
    name: 'Jane Cooper',
    email: 'jane@novaboard.com',
    password: 'user123',
    role: 'user',
    title: 'Senior Frontend Engineer',
    createdAt: at(-380),
  },
  {
    id: 'u3',
    name: 'Sam Patel',
    email: 'sam@novaboard.com',
    password: 'user123',
    role: 'user',
    title: 'Backend Engineer',
    createdAt: at(-300),
  },
  {
    id: 'u4',
    name: 'Riley Chen',
    email: 'riley@novaboard.com',
    password: 'user123',
    role: 'user',
    title: 'Product Designer',
    createdAt: at(-260),
  },
  {
    id: 'u5',
    name: 'Priya Nair',
    email: 'priya@novaboard.com',
    password: 'user123',
    role: 'user',
    title: 'QA Engineer',
    createdAt: at(-190),
  },
  {
    id: 'u6',
    name: 'Marcus Lee',
    email: 'marcus@novaboard.com',
    password: 'user123',
    role: 'user',
    title: 'DevOps Engineer',
    createdAt: at(-120),
  },
];

interface SeedTask {
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  assigneeId: string | null;
  reporterId: string;
  due: number | null;
  created: number;
  updated: number;
  tags: string[];
}

const seedTasks: SeedTask[] = [
  {
    title: 'Design system tokens',
    description: 'Define color, spacing, radius and typography tokens shared by web and mobile.',
    status: 'completed',
    priority: 'high',
    assigneeId: 'u4',
    reporterId: 'u1',
    due: -9,
    created: -20,
    updated: -10,
    tags: ['design-system'],
  },
  {
    title: 'Implement SSO with Okta',
    description: 'SAML-based single sign-on for enterprise workspaces, including JIT provisioning.',
    status: 'completed',
    priority: 'critical',
    assigneeId: 'u3',
    reporterId: 'u1',
    due: -6,
    created: -18,
    updated: -7,
    tags: ['auth', 'security'],
  },
  {
    title: 'Kanban drag-and-drop interactions',
    description: 'Pointer, touch and keyboard drag support with optimistic status updates.',
    status: 'in_progress',
    priority: 'high',
    assigneeId: 'u2',
    reporterId: 'u1',
    due: 3,
    created: -8,
    updated: -1,
    tags: ['board', 'ux'],
  },
  {
    title: 'Dashboard analytics widgets',
    description: 'Throughput, status mix, priority and workload charts for the home dashboard.',
    status: 'review',
    priority: 'medium',
    assigneeId: 'u2',
    reporterId: 'u4',
    due: 2,
    created: -9,
    updated: -1,
    tags: ['analytics'],
  },
  {
    title: 'CSV export for filtered tasks',
    description: 'Export exactly what is visible in the task list, respecting active filters.',
    status: 'todo',
    priority: 'medium',
    assigneeId: 'u3',
    reporterId: 'u2',
    due: 6,
    created: -5,
    updated: -5,
    tags: ['export'],
  },
  {
    title: 'Notification center redesign',
    description: 'Group notifications by day, support mark-all-read and deep links to tasks.',
    status: 'todo',
    priority: 'low',
    assigneeId: 'u4',
    reporterId: 'u1',
    due: 12,
    created: -4,
    updated: -4,
    tags: ['notifications', 'ux'],
  },
  {
    title: 'Mobile responsive polish',
    description: 'Tighten breakpoints for tablet and mobile; fix overflow in the board view.',
    status: 'in_progress',
    priority: 'high',
    assigneeId: 'u2',
    reporterId: 'u4',
    due: -1,
    created: -10,
    updated: -2,
    tags: ['responsive'],
  },
  {
    title: 'REST API rate limiting',
    description: 'Token-bucket rate limiting per workspace with 429 responses and Retry-After.',
    status: 'completed',
    priority: 'high',
    assigneeId: 'u3',
    reporterId: 'u1',
    due: -3,
    created: -12,
    updated: -4,
    tags: ['api', 'backend'],
  },
  {
    title: 'Role-based access controls',
    description: 'Gate destructive actions behind admin permissions in both UI and API.',
    status: 'review',
    priority: 'critical',
    assigneeId: 'u1',
    reporterId: 'u1',
    due: 1,
    created: -7,
    updated: 0,
    tags: ['rbac', 'security'],
  },
  {
    title: 'Overdue reminder emails',
    description: 'Daily digest email for assignees with tasks past their due date.',
    status: 'todo',
    priority: 'high',
    assigneeId: 'u3',
    reporterId: 'u2',
    due: -2,
    created: -11,
    updated: -6,
    tags: ['email'],
  },
  {
    title: 'Activity timeline feed',
    description: 'Chronological audit trail of task events grouped by day.',
    status: 'in_progress',
    priority: 'medium',
    assigneeId: 'u3',
    reporterId: 'u1',
    due: 5,
    created: -6,
    updated: -1,
    tags: ['activity'],
  },
  {
    title: 'Dark mode theme',
    description: 'Ship a dark palette with persisted preference and system default detection.',
    status: 'completed',
    priority: 'medium',
    assigneeId: 'u2',
    reporterId: 'u4',
    due: -5,
    created: -14,
    updated: -5,
    tags: ['theme', 'ui'],
  },
  {
    title: 'E2E test suite for checkout',
    description: 'Playwright coverage for the full checkout flow across Chromium and WebKit.',
    status: 'in_progress',
    priority: 'high',
    assigneeId: 'u5',
    reporterId: 'u1',
    due: 4,
    created: -6,
    updated: 0,
    tags: ['qa', 'testing'],
  },
  {
    title: 'Regression pass for v2.4 release',
    description: 'Run the full regression checklist and sign off the release candidate.',
    status: 'todo',
    priority: 'critical',
    assigneeId: 'u5',
    reporterId: 'u1',
    due: 2,
    created: -2,
    updated: -2,
    tags: ['qa', 'release'],
  },
  {
    title: 'Kubernetes autoscaling policies',
    description: 'Tune HPA thresholds for the API and worker deployments ahead of launch.',
    status: 'review',
    priority: 'high',
    assigneeId: 'u6',
    reporterId: 'u1',
    due: 3,
    created: -9,
    updated: -1,
    tags: ['infra'],
  },
  {
    title: 'CI pipeline caching',
    description: 'Cache dependencies and build artifacts to cut CI time by 40%.',
    status: 'completed',
    priority: 'medium',
    assigneeId: 'u6',
    reporterId: 'u3',
    due: -2,
    created: -8,
    updated: -2,
    tags: ['ci', 'infra'],
  },
  {
    title: 'Onboarding checklist UI',
    description: 'Guided first-run checklist that helps new workspaces invite their team.',
    status: 'todo',
    priority: 'medium',
    assigneeId: 'u4',
    reporterId: 'u1',
    due: 9,
    created: -3,
    updated: -3,
    tags: ['onboarding', 'ux'],
  },
  {
    title: 'Accessibility audit (WCAG 2.2)',
    description: 'Audit color contrast, focus order and screen reader labels across the app.',
    status: 'in_progress',
    priority: 'high',
    assigneeId: 'u4',
    reporterId: 'u1',
    due: 7,
    created: -5,
    updated: -1,
    tags: ['a11y'],
  },
  {
    title: 'Database index tuning',
    description: 'Add composite indexes for the task list query and verify with EXPLAIN.',
    status: 'todo',
    priority: 'medium',
    assigneeId: 'u3',
    reporterId: 'u6',
    due: null,
    created: -3,
    updated: -3,
    tags: ['backend', 'performance'],
  },
  {
    title: 'Customer feedback synthesis',
    description: 'Summarize Q4 interview notes into themes and opportunity areas.',
    status: 'completed',
    priority: 'low',
    assigneeId: 'u4',
    reporterId: 'u1',
    due: -1,
    created: -6,
    updated: -1,
    tags: ['research'],
  },
  {
    title: 'Fix flaky login tests',
    description: 'Stabilize auth E2E tests that intermittently time out on CI.',
    status: 'completed',
    priority: 'medium',
    assigneeId: 'u5',
    reporterId: 'u2',
    due: -4,
    created: -7,
    updated: -3,
    tags: ['qa', 'bug'],
  },
  {
    title: 'Billing webhook retries',
    description: 'Retry failed Stripe webhooks with exponential backoff and dead-lettering.',
    status: 'todo',
    priority: 'high',
    assigneeId: null,
    reporterId: 'u3',
    due: 5,
    created: -1,
    updated: -1,
    tags: ['payments'],
  },
  {
    title: 'Search indexing with Typesense',
    description: 'Index tasks and comments for instant, typo-tolerant search.',
    status: 'in_progress',
    priority: 'medium',
    assigneeId: 'u6',
    reporterId: 'u3',
    due: 10,
    created: -4,
    updated: -1,
    tags: ['search', 'backend'],
  },
  {
    title: 'Release notes for v2.4',
    description: 'Draft customer-facing release notes and the in-app changelog entry.',
    status: 'todo',
    priority: 'low',
    assigneeId: 'u1',
    reporterId: 'u1',
    due: 8,
    created: 0,
    updated: 0,
    tags: ['release'],
  },
  {
    title: 'Postmortem: API latency incident',
    description: 'Document timeline, root cause and follow-ups for the p99 latency spike.',
    status: 'completed',
    priority: 'high',
    assigneeId: 'u6',
    reporterId: 'u1',
    due: -1,
    created: -3,
    updated: 0,
    tags: ['incident'],
  },
];

const PREVIOUS_STATUS: Partial<Record<TaskStatus, TaskStatus>> = {
  in_progress: 'todo',
  review: 'in_progress',
  completed: 'review',
};

const buildTasks = (): Task[] =>
  seedTasks.map((seed, index) => ({
    id: `t${index + 1}`,
    key: `${TASK_KEY_PREFIX}-${index + 1}`,
    title: seed.title,
    description: seed.description,
    status: seed.status,
    priority: seed.priority,
    assigneeId: seed.assigneeId,
    reporterId: seed.reporterId,
    dueDate: seed.due === null ? null : at(seed.due, 0),
    tags: seed.tags,
    createdAt: at(seed.created, 9, (index * 7) % 60),
    updatedAt: at(seed.updated, 15, (index * 13) % 60),
    completedAt: seed.status === 'completed' ? at(seed.updated, 15, (index * 13) % 60) : null,
  }));

const buildActivities = (tasks: Task[]): Activity[] => {
  const activities: Activity[] = [];

  tasks.forEach((task) => {
    const base = { taskId: task.id, taskKey: task.key, taskTitle: task.title };
    activities.push({
      ...base,
      id: `a-${task.id}-created`,
      actorId: task.reporterId,
      action: 'created',
      createdAt: task.createdAt,
    });

    if (task.assigneeId && task.assigneeId !== task.reporterId) {
      activities.push({
        ...base,
        id: `a-${task.id}-assigned`,
        actorId: task.reporterId,
        action: 'assigned',
        assigneeId: task.assigneeId,
        createdAt: new Date(new Date(task.createdAt).getTime() + 20 * 60_000).toISOString(),
      });
    }

    const fromStatus = PREVIOUS_STATUS[task.status];
    if (fromStatus) {
      activities.push({
        ...base,
        id: `a-${task.id}-status`,
        actorId: task.assigneeId ?? task.reporterId,
        action: 'status_changed',
        fromStatus,
        toStatus: task.status,
        createdAt: task.updatedAt,
      });
    }
  });

  return activities.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
};

const buildNotifications = (tasks: Task[]): Notification[] => {
  const notifications: Notification[] = [];
  const now = Date.now();

  tasks.forEach((task) => {
    if (task.status === 'review' && task.reporterId !== task.assigneeId) {
      notifications.push({
        id: `n-${task.id}-review`,
        userId: task.reporterId,
        type: 'info',
        title: 'Ready for review',
        message: `${task.key} · ${task.title} is waiting for your review.`,
        read: false,
        createdAt: task.updatedAt,
        taskId: task.id,
      });
    }

    const isOverdue =
      task.status !== 'completed' &&
      task.dueDate !== null &&
      new Date(task.dueDate).getTime() < now;
    if (isOverdue && task.assigneeId) {
      notifications.push({
        id: `n-${task.id}-overdue`,
        userId: task.assigneeId,
        type: 'warning',
        title: 'Task overdue',
        message: `${task.key} · ${task.title} is past its due date.`,
        read: false,
        createdAt: at(0, 8),
        taskId: task.id,
      });
    }

    if (task.assigneeId && task.assigneeId !== task.reporterId) {
      notifications.push({
        id: `n-${task.id}-assigned`,
        userId: task.assigneeId,
        type: task.status === 'completed' ? 'success' : 'info',
        title: task.status === 'completed' ? 'Task completed' : 'New assignment',
        message:
          task.status === 'completed'
            ? `${task.key} · ${task.title} was marked as done.`
            : `You were assigned ${task.key} · ${task.title}.`,
        read: new Date(task.createdAt).getTime() < now - 3 * DAY_MS,
        createdAt:
          task.status === 'completed' ? (task.completedAt ?? task.updatedAt) : task.createdAt,
        taskId: task.id,
      });
    }
  });

  notifications.push({
    id: 'n-welcome',
    userId: 'u1',
    type: 'success',
    title: 'Sprint 24 started',
    message: 'The team committed to 18 tasks this sprint. Good luck!',
    read: true,
    createdAt: at(-7, 9),
  });

  return notifications.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
};

export const createSeedDatabase = (): MockDatabase => {
  const tasks = buildTasks();
  return {
    version: MOCK_DB_VERSION,
    taskSequence: tasks.length,
    users: structuredClone(users),
    tasks,
    activities: buildActivities(tasks),
    notifications: buildNotifications(tasks),
  };
};
