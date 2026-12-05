export type UserRole = 'admin' | 'user';

export interface User {
  id: string;
  name: string;
  email: string;
  password: string;
  role: UserRole;
  title: string;
  createdAt: string;
}

/** A user record that is safe to expose to the UI (never includes credentials). */
export type PublicUser = Omit<User, 'password'>;
