import type { TaskPriority, TaskStatus } from './task';

export interface WorkloadEntry {
  userId: string;
  name: string;
  open: number;
  completed: number;
}

export interface TrendPoint {
  label: string;
  created: number;
  completed: number;
}

export interface DashboardStats {
  total: number;
  completed: number;
  open: number;
  overdue: number;
  dueThisWeek: number;
  completionRate: number;
  createdThisWeek: number;
  completedThisWeek: number;
  byStatus: Record<TaskStatus, number>;
  byPriority: Record<TaskPriority, number>;
  workload: WorkloadEntry[];
  trend: TrendPoint[];
}
