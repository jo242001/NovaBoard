import type { ReactNode } from 'react';
import SpaceDashboardOutlinedIcon from '@mui/icons-material/SpaceDashboardOutlined';
import TaskAltOutlinedIcon from '@mui/icons-material/TaskAltOutlined';
import ViewKanbanOutlinedIcon from '@mui/icons-material/ViewKanbanOutlined';
import TimelineOutlinedIcon from '@mui/icons-material/TimelineOutlined';
import GroupsOutlinedIcon from '@mui/icons-material/GroupsOutlined';
import { ROUTES, type AppRoute } from '@/constants';

export interface NavItem {
  label: string;
  to: AppRoute;
  icon: ReactNode;
  /** Keyboard hint shown in the command palette. */
  keywords: string;
}

export const NAV_ITEMS: readonly NavItem[] = [
  {
    label: 'Dashboard',
    to: ROUTES.DASHBOARD,
    icon: <SpaceDashboardOutlinedIcon />,
    keywords: 'home overview analytics',
  },
  {
    label: 'Tasks',
    to: ROUTES.TASKS,
    icon: <TaskAltOutlinedIcon />,
    keywords: 'list issues table',
  },
  {
    label: 'Board',
    to: ROUTES.BOARD,
    icon: <ViewKanbanOutlinedIcon />,
    keywords: 'kanban columns drag',
  },
  {
    label: 'Activity',
    to: ROUTES.ACTIVITY,
    icon: <TimelineOutlinedIcon />,
    keywords: 'timeline history feed',
  },
  {
    label: 'Team',
    to: ROUTES.TEAM,
    icon: <GroupsOutlinedIcon />,
    keywords: 'people members workload',
  },
];

export const getPageTitle = (pathname: string): string =>
  NAV_ITEMS.find((item) => pathname.startsWith(item.to))?.label ?? 'Workspace';
