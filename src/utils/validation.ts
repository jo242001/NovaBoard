export type Validator = (value: string) => string | null;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export const required =
  (label: string): Validator =>
  (value) =>
    value.trim() ? null : `${label} is required`;

export const email: Validator = (value) =>
  EMAIL_PATTERN.test(value.trim()) ? null : 'Enter a valid email address';

export const minLength =
  (label: string, length: number): Validator =>
  (value) =>
    value.length >= length ? null : `${label} must be at least ${length} characters`;

export const maxLength =
  (label: string, length: number): Validator =>
  (value) =>
    value.length <= length ? null : `${label} must be ${length} characters or fewer`;

export const validate = (value: string, ...validators: Validator[]): string | null => {
  for (const validator of validators) {
    const error = validator(value);
    if (error) return error;
  }
  return null;
};

export type ValidationErrors<T> = Partial<Record<keyof T, string>>;

export const hasErrors = <T>(errors: ValidationErrors<T>): boolean =>
  Object.values(errors).some(Boolean);

export interface PasswordStrength {
  score: 0 | 1 | 2 | 3 | 4;
  label: 'Too short' | 'Weak' | 'Fair' | 'Good' | 'Strong';
}

export const getPasswordStrength = (password: string): PasswordStrength => {
  if (password.length < 6) return { score: 0, label: 'Too short' };
  const checks = [
    password.length >= 10,
    /[A-Z]/.test(password) && /[a-z]/.test(password),
    /\d/.test(password),
    /[^A-Za-z0-9]/.test(password),
  ].filter(Boolean).length;
  const labels = ['Weak', 'Fair', 'Good', 'Strong'] as const;
  const score = Math.min(Math.max(checks, 1), 4) as 1 | 2 | 3 | 4;
  return { score, label: labels[score - 1] ?? 'Weak' };
};
