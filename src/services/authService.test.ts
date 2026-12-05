import { beforeEach, describe, expect, it } from 'vitest';
import { authService } from '@/services/authService';
import { resetDatabase } from '@/services/mock/db';
import { parseMockJwt } from '@/utils/jwt';

describe('authService', () => {
  beforeEach(() => resetDatabase());

  it('logs in a seeded account and issues a parsable token without the password', async () => {
    const session = await authService.login({
      email: ' ADMIN@novaboard.com ',
      password: 'admin123',
    });

    expect(session.user).toMatchObject({ role: 'admin', email: 'admin@novaboard.com' });
    expect(session.user).not.toHaveProperty('password');
    expect(parseMockJwt(session.token)?.id).toBe(session.user.id);
  });

  it('rejects wrong credentials with UNAUTHORIZED', async () => {
    await expect(
      authService.login({ email: 'admin@novaboard.com', password: 'wrong' }),
    ).rejects.toMatchObject({ code: 'UNAUTHORIZED' });
  });

  it('registers a new member and blocks duplicate emails', async () => {
    const input = { name: ' New Person ', email: 'New@Example.com', password: 'secret123' };
    const session = await authService.register(input);

    expect(session.user).toMatchObject({
      name: 'New Person',
      email: 'new@example.com',
      role: 'user',
    });
    await expect(authService.register(input)).rejects.toMatchObject({ code: 'CONFLICT' });
  });

  it('never reveals whether an email exists when requesting a reset', async () => {
    const known = await authService.requestPasswordReset('admin@novaboard.com');
    const unknown = await authService.requestPasswordReset('nobody@example.com');
    expect(known.message).toContain('If an account exists');
    expect(unknown.message).toContain('If an account exists');
  });
});
