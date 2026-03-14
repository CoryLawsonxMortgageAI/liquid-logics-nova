import { describe, it, expect } from 'vitest';
import {
  isValidEmail,
  isValidPhone,
  isValidSSN,
  isValidEIN,
  isValidZip,
  isEmpty,
  isValidUrl,
  isInRange,
  isStrongPassword,
} from '../../lib/utils/validators.js';

describe('Validators', () => {
  describe('isValidEmail', () => {
    it('should return true for valid emails', () => {
      expect(isValidEmail('test@example.com')).toBe(true);
      expect(isValidEmail('user.name@domain.co.uk')).toBe(true);
    });

    it('should return false for invalid emails', () => {
      expect(isValidEmail('invalid')).toBe(false);
      expect(isValidEmail('@example.com')).toBe(false);
      expect(isValidEmail('test@')).toBe(false);
    });
  });

  describe('isValidPhone', () => {
    it('should return true for valid phone numbers', () => {
      expect(isValidPhone('555-123-4567')).toBe(true);
      expect(isValidPhone('(555) 123-4567')).toBe(true);
      expect(isValidPhone('5551234567')).toBe(true);
    });

    it('should return false for invalid phone numbers', () => {
      expect(isValidPhone('123-456')).toBe(false);
      expect(isValidPhone('555-123-45678')).toBe(false);
    });
  });

  describe('isValidSSN', () => {
    it('should return true for valid SSNs', () => {
      expect(isValidSSN('123-45-6789')).toBe(true);
      expect(isValidSSN('123456789')).toBe(true);
    });

    it('should return false for invalid SSNs', () => {
      expect(isValidSSN('123-45-678')).toBe(false);
      expect(isValidSSN('12345678')).toBe(false);
    });
  });

  describe('isValidZip', () => {
    it('should return true for valid ZIP codes', () => {
      expect(isValidZip('12345')).toBe(true);
      expect(isValidZip('12345-6789')).toBe(true);
    });

    it('should return false for invalid ZIP codes', () => {
      expect(isValidZip('1234')).toBe(false);
      expect(isValidZip('123456')).toBe(false);
    });
  });

  describe('isEmpty', () => {
    it('should return true for empty strings', () => {
      expect(isEmpty('')).toBe(true);
      expect(isEmpty('   ')).toBe(true);
    });

    it('should return false for non-empty strings', () => {
      expect(isEmpty('hello')).toBe(false);
      expect(isEmpty('  hello  ')).toBe(false);
    });
  });

  describe('isValidUrl', () => {
    it('should return true for valid URLs', () => {
      expect(isValidUrl('https://example.com')).toBe(true);
      expect(isValidUrl('http://localhost:3000')).toBe(true);
    });

    it('should return false for invalid URLs', () => {
      expect(isValidUrl('not-a-url')).toBe(false);
      expect(isValidUrl('')).toBe(false);
    });
  });

  describe('isInRange', () => {
    it('should return true for values in range', () => {
      expect(isInRange(5, 0, 10)).toBe(true);
      expect(isInRange(0, 0, 10)).toBe(true);
      expect(isInRange(10, 0, 10)).toBe(true);
    });

    it('should return false for values out of range', () => {
      expect(isInRange(-1, 0, 10)).toBe(false);
      expect(isInRange(11, 0, 10)).toBe(false);
    });
  });

  describe('isStrongPassword', () => {
    it('should validate strong passwords', () => {
      const result = isStrongPassword('StrongPass123!');
      expect(result.valid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it('should reject weak passwords', () => {
      const result = isStrongPassword('weak');
      expect(result.valid).toBe(false);
      expect(result.errors.length).toBeGreaterThan(0);
    });

    it('should check all requirements', () => {
      expect(isStrongPassword('short1!').errors).toContain('Password must be at least 8 characters');
      expect(isStrongPassword('nouppercase1!').errors).toContain('Password must contain an uppercase letter');
      expect(isStrongPassword('NOLOWERCASE1!').errors).toContain('Password must contain a lowercase letter');
      expect(isStrongPassword('NoNumber!').errors).toContain('Password must contain a number');
    });
  });
});
