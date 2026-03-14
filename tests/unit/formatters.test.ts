import { describe, it, expect } from 'vitest';
import {
  formatCurrency,
  formatDate,
  formatDateTime,
  formatNumber,
  formatPercent,
  formatFileSize,
  truncateText,
  toTitleCase,
  formatSSN,
  formatPhone,
} from '../../lib/utils/formatters.js';

describe('Formatters', () => {
  describe('formatCurrency', () => {
    it('should format numbers as USD currency', () => {
      expect(formatCurrency(1234.56)).toBe('$1,235');
      expect(formatCurrency(1000000)).toBe('$1,000,000');
      expect(formatCurrency(0)).toBe('$0');
    });

    it('should handle different currencies', () => {
      expect(formatCurrency(1234.56, 'EUR')).toContain('1,235');
    });
  });

  describe('formatDate', () => {
    it('should format dates correctly', () => {
      const date = new Date('2024-03-15');
      const formatted = formatDate(date);
      expect(formatted).toContain('2024');
      expect(formatted).toContain('Mar');
    });

    it('should handle string dates', () => {
      const formatted = formatDate('2024-03-15');
      expect(formatted).toContain('2024');
    });
  });

  describe('formatDateTime', () => {
    it('should include time in formatted date', () => {
      const date = new Date('2024-03-15T14:30:00');
      const formatted = formatDateTime(date);
      expect(formatted).toContain('2024');
      expect(formatted).toContain('14');
    });
  });

  describe('formatNumber', () => {
    it('should add commas to numbers', () => {
      expect(formatNumber(1000)).toBe('1,000');
      expect(formatNumber(1000000)).toBe('1,000,000');
      expect(formatNumber(123)).toBe('123');
    });
  });

  describe('formatPercent', () => {
    it('should format numbers as percentages', () => {
      expect(formatPercent(50)).toBe('50.0%');
      expect(formatPercent(33.333, 2)).toBe('33.33%');
    });
  });

  describe('formatFileSize', () => {
    it('should format bytes to human readable', () => {
      expect(formatFileSize(512)).toBe('512.0 B');
      expect(formatFileSize(1024)).toBe('1.0 KB');
      expect(formatFileSize(1024 * 1024)).toBe('1.0 MB');
    });
  });

  describe('truncateText', () => {
    it('should truncate long text', () => {
      expect(truncateText('Hello World', 5)).toBe('Hello...');
    });

    it('should not truncate short text', () => {
      expect(truncateText('Hi', 10)).toBe('Hi');
    });
  });

  describe('toTitleCase', () => {
    it('should convert to title case', () => {
      expect(toTitleCase('helloWorld')).toBe('Hello World');
      expect(toTitleCase('hello')).toBe('Hello');
    });
  });

  describe('formatSSN', () => {
    it('should mask SSN properly', () => {
      expect(formatSSN('123-45-6789')).toBe('***-**-6789');
      expect(formatSSN('123456789')).toBe('***-**-6789');
    });

    it('should return original if invalid', () => {
      expect(formatSSN('invalid')).toBe('invalid');
    });
  });

  describe('formatPhone', () => {
    it('should format US phone numbers', () => {
      expect(formatPhone('5551234567')).toBe('(555) 123-4567');
      expect(formatPhone('555-123-4567')).toBe('(555) 123-4567');
    });

    it('should return original if invalid', () => {
      expect(formatPhone('123')).toBe('123');
    });
  });
});
