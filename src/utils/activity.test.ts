import { describe, expect, it } from 'vitest';
import { makeActivity } from '@/test/factories';
import { groupActivitiesByDay } from './activity';

describe('groupActivitiesByDay', () => {
  it('groups by local calendar day, newest first', () => {
    const groups = groupActivitiesByDay([
      makeActivity({ id: 'a', createdAt: '2026-03-01T09:00:00' }),
      makeActivity({ id: 'b', createdAt: '2026-03-02T09:00:00' }),
      makeActivity({ id: 'c', createdAt: '2026-03-02T15:00:00' }),
    ]);

    expect(groups.map((group) => group.day)).toEqual(['2026-03-02', '2026-03-01']);
    expect(groups[0]?.items.map((item) => item.id)).toEqual(['c', 'b']);
    expect(groups[0]?.timestamp).toBe('2026-03-02T15:00:00');
  });

  it('returns an empty list for no activity', () => {
    expect(groupActivitiesByDay([])).toEqual([]);
  });
});
