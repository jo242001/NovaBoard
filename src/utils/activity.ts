import { format, parseISO } from 'date-fns';
import type { Activity } from '@/types';

export interface ActivityGroup {
  /** `yyyy-MM-dd` key in local time. */
  day: string;
  /** ISO timestamp of the newest item in the group (used for the heading). */
  timestamp: string;
  items: Activity[];
}

/** Groups activities by local calendar day, newest day and newest item first. */
export const groupActivitiesByDay = (activities: readonly Activity[]): ActivityGroup[] => {
  const sorted = [...activities].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const groups = new Map<string, ActivityGroup>();

  for (const activity of sorted) {
    const day = format(parseISO(activity.createdAt), 'yyyy-MM-dd');
    const group = groups.get(day);
    if (group) {
      group.items.push(activity);
    } else {
      groups.set(day, { day, timestamp: activity.createdAt, items: [activity] });
    }
  }

  return [...groups.values()];
};
