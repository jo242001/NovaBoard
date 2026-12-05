import { describe, expect, it } from 'vitest';
import { makePublicUser, makeTask } from '@/test/factories';
import { buildTasksCsv, escapeCsvCell } from './csv';

describe('escapeCsvCell', () => {
  it('leaves plain values untouched', () => {
    expect(escapeCsvCell('hello')).toBe('hello');
  });

  it('quotes values containing commas, quotes or newlines', () => {
    expect(escapeCsvCell('a,b')).toBe('"a,b"');
    expect(escapeCsvCell('say "hi"')).toBe('"say ""hi"""');
    expect(escapeCsvCell('line1\nline2')).toBe('"line1\nline2"');
  });
});

describe('buildTasksCsv', () => {
  const users = [makePublicUser({ id: 'u1', name: 'Alex Morgan' })];

  it('writes a header row and one row per task', () => {
    const csv = buildTasksCsv([makeTask({ assigneeId: 'u1', tags: ['a', 'b'] })], users);
    const [header, row, ...rest] = csv.split('\r\n');
    expect(header).toBe(
      'Key,Title,Description,Status,Priority,Assignee,Due date,Tags,Created at,Updated at',
    );
    expect(row).toContain('NB-1,Write documentation');
    expect(row).toContain('Alex Morgan');
    expect(row).toContain('a; b');
    expect(rest).toEqual([]);
  });

  it('labels unassigned and unknown assignees', () => {
    const csv = buildTasksCsv(
      [makeTask({ id: '1', assigneeId: null }), makeTask({ id: '2', assigneeId: 'ghost' })],
      users,
    );
    expect(csv).toContain('Unassigned');
    expect(csv).toContain('Unknown');
  });

  it('escapes titles that contain commas', () => {
    const csv = buildTasksCsv([makeTask({ title: 'Fix, then ship' })], users);
    expect(csv).toContain('"Fix, then ship"');
  });
});
