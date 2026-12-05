import { describe, expect, it } from 'vitest';
import { admin } from '@/test/factories';
import { createMockJwt, parseMockJwt } from './jwt';

describe('mock JWT', () => {
  const now = 1_800_000_000_000;

  it('round-trips a user', () => {
    const token = createMockJwt(admin, now);
    expect(token.split('.')).toHaveLength(3);
    expect(parseMockJwt(token, now + 1000)).toEqual(admin);
  });

  it('supports non-ASCII names', () => {
    const user = { ...admin, name: 'Zoë Müller 田中' };
    expect(parseMockJwt(createMockJwt(user, now), now)).toEqual(user);
  });

  it('rejects expired tokens', () => {
    const token = createMockJwt(admin, now);
    const twentyFiveHours = 25 * 60 * 60 * 1000;
    expect(parseMockJwt(token, now + twentyFiveHours)).toBeNull();
  });

  it('rejects malformed tokens without throwing', () => {
    expect(parseMockJwt('not-a-token')).toBeNull();
    expect(parseMockJwt('a.b.c')).toBeNull();
    expect(parseMockJwt('')).toBeNull();
  });
});
