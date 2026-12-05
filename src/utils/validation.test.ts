import { describe, expect, it } from 'vitest';
import {
  email,
  getPasswordStrength,
  hasErrors,
  maxLength,
  minLength,
  required,
  validate,
} from './validation';

describe('validators', () => {
  it('required rejects blank values', () => {
    expect(required('Name')('  ')).toBe('Name is required');
    expect(required('Name')('Ada')).toBeNull();
  });

  it('email accepts valid addresses and rejects invalid ones', () => {
    expect(email('a@b.co')).toBeNull();
    expect(email('a@b')).not.toBeNull();
    expect(email('not an email')).not.toBeNull();
  });

  it('minLength and maxLength enforce bounds', () => {
    expect(minLength('Password', 6)('12345')).toMatch(/at least 6/);
    expect(minLength('Password', 6)('123456')).toBeNull();
    expect(maxLength('Title', 3)('abcd')).toMatch(/3 characters or fewer/);
    expect(maxLength('Title', 3)('abc')).toBeNull();
  });

  it('validate returns the first failing message', () => {
    expect(validate('', required('Title'), maxLength('Title', 5))).toBe('Title is required');
    expect(validate('toolong', required('Title'), maxLength('Title', 5))).toMatch(/5 characters/);
    expect(validate('ok', required('Title'))).toBeNull();
  });

  it('hasErrors detects any populated error', () => {
    expect(hasErrors({})).toBe(false);
    expect(hasErrors({ title: undefined })).toBe(false);
    expect(hasErrors({ title: 'Required' })).toBe(true);
  });
});

describe('getPasswordStrength', () => {
  it('scores short passwords as too short', () => {
    expect(getPasswordStrength('abc')).toEqual({ score: 0, label: 'Too short' });
  });

  it('increases the score with variety and length', () => {
    expect(getPasswordStrength('abcdef').score).toBe(1);
    expect(getPasswordStrength('Abcdef12').score).toBeGreaterThan(1);
    expect(getPasswordStrength('Abcdefghij12!').label).toBe('Strong');
  });
});
