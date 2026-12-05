import type { AuthUser } from '@/types';

const TOKEN_TTL_MS = 1000 * 60 * 60 * 24;

interface MockJwtPayload {
  sub: string;
  email: string;
  name: string;
  role: AuthUser['role'];
  iat: number;
  exp: number;
}

const toBase64Url = (value: string): string => {
  const bytes = new TextEncoder().encode(value);
  let binary = '';
  bytes.forEach((byte) => {
    binary += String.fromCharCode(byte);
  });
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
};

const fromBase64Url = (value: string): string => {
  const base64 = value.replace(/-/g, '+').replace(/_/g, '/');
  const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), '=');
  const binary = atob(padded);
  return new TextDecoder().decode(Uint8Array.from(binary, (char) => char.charCodeAt(0)));
};

const isPayload = (value: unknown): value is MockJwtPayload => {
  if (typeof value !== 'object' || value === null) return false;
  const candidate = value as Record<string, unknown>;
  return (
    typeof candidate.sub === 'string' &&
    typeof candidate.email === 'string' &&
    typeof candidate.name === 'string' &&
    (candidate.role === 'admin' || candidate.role === 'user') &&
    typeof candidate.exp === 'number'
  );
};

/**
 * Creates an unsigned, JWT-shaped token for the mock backend.
 * Not secure — a real backend must issue and verify signed tokens.
 */
export const createMockJwt = (user: AuthUser, now: number = Date.now()): string => {
  const header = toBase64Url(JSON.stringify({ alg: 'none', typ: 'JWT' }));
  const payload: MockJwtPayload = {
    sub: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
    iat: now,
    exp: now + TOKEN_TTL_MS,
  };
  return `${header}.${toBase64Url(JSON.stringify(payload))}.mock`;
};

export const parseMockJwt = (token: string, now: number = Date.now()): AuthUser | null => {
  try {
    const [, encodedPayload] = token.split('.');
    if (!encodedPayload) return null;
    const payload: unknown = JSON.parse(fromBase64Url(encodedPayload));
    if (!isPayload(payload) || payload.exp < now) return null;
    return { id: payload.sub, email: payload.email, name: payload.name, role: payload.role };
  } catch {
    return null;
  }
};
