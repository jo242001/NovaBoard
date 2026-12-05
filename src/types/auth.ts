import type { PublicUser } from './user';

export type AuthUser = Pick<PublicUser, 'id' | 'name' | 'email' | 'role'>;

export interface AuthSession {
  user: AuthUser;
  token: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterInput {
  name: string;
  email: string;
  password: string;
}

export type Permission = 'task:create' | 'task:update' | 'task:delete' | 'workspace:reset';
