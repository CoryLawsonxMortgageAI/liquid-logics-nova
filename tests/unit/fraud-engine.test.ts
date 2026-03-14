import { describe, it, expect, beforeEach, vi } from 'vitest';
import { NonQmFraudEngine, FraudIndicator } from '../../engines/fraud/non-qm-fraud-engine.js';

// Mock prisma
vi.mock('../../database/prisma.js', () => ({
  prisma: {
    loanApplication: {
      findUnique: vi.fn(),
    },
    propertyChainOfTitle: {
      findMany: vi.fn(),
      count: vi.fn(),
    },
    bankStatementIntelligence: {
      findUnique: vi.fn(),
    },
    appraisal: {
      findFirst: vi.fn(),
    },
  },
}));

describe('NonQmFraudEngine', () => {
  let engine: NonQmFraudEngine;

  beforeEach(() => {
    engine = new NonQmFraudEngine();
  });

  describe('calculateRiskScore', () => {
    it('should return 0 for no indicators', () => {
      const indicators: FraudIndicator[] = [];
      const score = (engine as any).calculateRiskScore(indicators);
      expect(score).toBe(0);
    });

    it('should calculate score based on severity and confidence', () => {
      const indicators: FraudIndicator[] = [
        { type: 'TEST', severity: 'high', confidence: 1.0, description: 'Test' },
      ];
      const score = (engine as any).calculateRiskScore(indicators);
      expect(score).toBeGreaterThan(0);
    });

    it('should cap score at 100', () => {
      const indicators: FraudIndicator[] = [
        { type: 'TEST1', severity: 'critical', confidence: 1.0, description: 'Test 1' },
        { type: 'TEST2', severity: 'critical', confidence: 1.0, description: 'Test 2' },
        { type: 'TEST3', severity: 'critical', confidence: 1.0, description: 'Test 3' },
        { type: 'TEST4', severity: 'critical', confidence: 1.0, description: 'Test 4' },
      ];
      const score = (engine as any).calculateRiskScore(indicators);
      expect(score).toBe(100);
    });
  });

  describe('determineRiskLevel', () => {
    it('should return LOW for scores below 30', () => {
      expect((engine as any).determineRiskLevel(0)).toBe('LOW');
      expect((engine as any).determineRiskLevel(29)).toBe('LOW');
    });

    it('should return MEDIUM for scores 30-59', () => {
      expect((engine as any).determineRiskLevel(30)).toBe('MEDIUM');
      expect((engine as any).determineRiskLevel(59)).toBe('MEDIUM');
    });

    it('should return HIGH for scores 60-79', () => {
      expect((engine as any).determineRiskLevel(60)).toBe('HIGH');
      expect((engine as any).determineRiskLevel(79)).toBe('HIGH');
    });

    it('should return CRITICAL for scores 80+', () => {
      expect((engine as any).determineRiskLevel(80)).toBe('CRITICAL');
      expect((engine as any).determineRiskLevel(100)).toBe('CRITICAL');
    });
  });

  describe('getFraudPatterns', () => {
    it('should return array of fraud patterns', () => {
      const patterns = engine.getFraudPatterns();
      expect(Array.isArray(patterns)).toBe(true);
      expect(patterns.length).toBeGreaterThan(0);
      
      const pattern = patterns[0];
      expect(pattern).toHaveProperty('id');
      expect(pattern).toHaveProperty('name');
      expect(pattern).toHaveProperty('description');
      expect(pattern).toHaveProperty('indicators');
      expect(pattern).toHaveProperty('detectionMethod');
      expect(pattern).toHaveProperty('severity');
    });
  });
});
