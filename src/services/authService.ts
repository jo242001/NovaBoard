import { STORAGE_KEYS } from '@/constants';
import type { AuthSession, AuthUser, LoginCredentials, RegisterInput, User } from '@/types';
import { createId } from '@/utils/id';
import { createMockJwt, parseMockJwt } from '@/utils/jwt';
import { storage } from '@/utils/storage';
import { ApiError } from './api/ApiError';
import { mockRequest } from './api/mockClient';
import { db } from './mock/db';

const toAuthUser = ({ id, name, email, role }: User): AuthUser => ({ id, name, email, role });

const createSession = (user: User): AuthSession => {
  const authUser = toAuthUser(user);
  return { user: authUser, token: createMockJwt(authUser) };
};

const normalizeEmail = (email: string) => email.trim().toLowerCase();

export const authService = {
  login: (credentials: LoginCredentials): Promise<AuthSession> =>
    mockRequest(() => {
      const user = db.users.find((u) => u.email === normalizeEmail(credentials.email));
      if (!user || user.password !== credentials.password) {
        throw new ApiError('UNAUTHORIZED', 'Invalid email or password.');
      }
      return createSession(user);
    }),

  register: (input: RegisterInput): Promise<AuthSession> =>
    mockRequest(
      () => {
        const email = normalizeEmail(input.email);
        if (db.users.some((u) => u.email === email)) {
          throw new ApiError('CONFLICT', 'An account with this email already exists.');
        }
        const user: User = {
          id: createId('usr'),
          name: input.name.trim(),
          email,
          password: input.password,
          role: 'user',
          title: 'Team member',
          createdAt: new Date().toISOString(),
        };
        db.users.push(user);
        return createSession(user);
      },
      { mutates: true },
    ),

  /** Always resolves with the same message so the API never reveals which emails exist. */
  requestPasswordReset: (email: string): Promise<{ message: string }> =>
    mockRequest(() => ({
      message: `If an account exists for ${email.trim()}, a reset link is on its way.`,
    })),

  restoreSession: (): AuthSession | null => {
    const stored = storage.get<AuthSession>(STORAGE_KEYS.SESSION);
    if (!stored?.token) return null;
    const user = parseMockJwt(stored.token);
    if (!user) {
      storage.remove(STORAGE_KEYS.SESSION);
      return null;
    }
    return { user, token: stored.token };
  },

  persistSession: (session: AuthSession): void => storage.set(STORAGE_KEYS.SESSION, session),

  clearSession: (): void => storage.remove(STORAGE_KEYS.SESSION),
};
