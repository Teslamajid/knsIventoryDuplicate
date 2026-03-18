import { describe, it, expect } from 'vitest';
import {
  validateEmail,
  validatePassword,
  validateRequired,
  validateName,
  validatePhone,
  validateQuantity,
  firstError,
} from './validation';

describe('validateEmail', () => {
  it('returns error for empty input', () => {
    expect(validateEmail('')).toBe('Email is required.');
    expect(validateEmail(null)).toBe('Email is required.');
    expect(validateEmail('   ')).toBe('Email is required.');
  });

  it('returns error for invalid emails', () => {
    expect(validateEmail('notanemail')).toBe('Please enter a valid email address.');
    expect(validateEmail('missing@domain')).toBe('Please enter a valid email address.');
    expect(validateEmail('@no-local.com')).toBe('Please enter a valid email address.');
  });

  it('returns null for valid emails', () => {
    expect(validateEmail('user@example.com')).toBeNull();
    expect(validateEmail('  test@test.co  ')).toBeNull();
  });
});

describe('validatePassword', () => {
  it('returns error for empty password', () => {
    expect(validatePassword('')).toBe('Password is required.');
    expect(validatePassword(null)).toBe('Password is required.');
  });

  it('returns error for short passwords', () => {
    expect(validatePassword('abc')).toBe('Password must be at least 6 characters.');
    expect(validatePassword('ab', 8)).toBe('Password must be at least 8 characters.');
  });

  it('returns null for valid passwords', () => {
    expect(validatePassword('123456')).toBeNull();
    expect(validatePassword('longpassword', 8)).toBeNull();
  });
});

describe('validateRequired', () => {
  it('returns error for empty values', () => {
    expect(validateRequired('')).toMatch(/is required/);
    expect(validateRequired('  ', 'Category')).toBe('Category is required.');
    expect(validateRequired(null, 'Item')).toBe('Item is required.');
  });

  it('returns null for non-empty values', () => {
    expect(validateRequired('hello')).toBeNull();
  });

  it('treats 0 as empty (falsy)', () => {
    expect(validateRequired(0, 'Field')).toBe('Field is required.');
  });
});

describe('validateName', () => {
  it('returns error for empty or too-short names', () => {
    expect(validateName('')).toBe('Name is required.');
    expect(validateName('A')).toBe('Name must be at least 2 characters.');
  });

  it('returns null for valid names', () => {
    expect(validateName('Jo')).toBeNull();
    expect(validateName('Alice Smith')).toBeNull();
  });
});

describe('validatePhone', () => {
  it('returns null for empty (optional)', () => {
    expect(validatePhone('')).toBeNull();
    expect(validatePhone(null)).toBeNull();
  });

  it('returns error for invalid formats', () => {
    expect(validatePhone('abc')).toBe('Please enter a valid phone number.');
    expect(validatePhone('12')).toBe('Please enter a valid phone number.');
  });

  it('returns null for valid phone numbers', () => {
    expect(validatePhone('+1 (555) 123-4567')).toBeNull();
    expect(validatePhone('1234567890')).toBeNull();
  });
});

describe('validateQuantity', () => {
  it('returns error for invalid quantities', () => {
    expect(validateQuantity('')).toBe('Quantity is required.');
    expect(validateQuantity(0)).toBe('Quantity is required.'); // 0 is falsy
    expect(validateQuantity(-1)).toBe('Quantity must be at least 1.');
    expect(validateQuantity(1.5)).toBe('Quantity must be at least 1.');
  });

  it('returns null for valid quantities', () => {
    expect(validateQuantity(1)).toBeNull();
    expect(validateQuantity('10')).toBeNull();
  });
});

describe('firstError', () => {
  it('returns first error found', () => {
    const result = firstError(
      [validateRequired, 'hello'],
      [validateEmail, 'bad'],
    );
    expect(result).toBe('Please enter a valid email address.');
  });

  it('returns null when all pass', () => {
    const result = firstError(
      [validateRequired, 'hello'],
      [validateEmail, 'user@test.com'],
    );
    expect(result).toBeNull();
  });
});
