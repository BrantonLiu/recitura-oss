import { describe, expect, it } from 'vitest';
import { createPracticeSummaryMetrics } from '@recitura/test-kit';
import { calculateAccuracy, calculateMasteryScore } from './practice-scoring';

describe('practice scoring baseline', () => {
  it('returns 0 accuracy when nothing was attempted', () => {
    const metrics = createPracticeSummaryMetrics({
      attemptedCount: 0,
      firstTryCorrectCount: 0,
    });

    expect(calculateAccuracy(metrics)).toBe(0);
  });

  it('calculates accuracy as first-try correctness percentage', () => {
    const metrics = createPracticeSummaryMetrics({
      attemptedCount: 8,
      firstTryCorrectCount: 6,
    });

    expect(calculateAccuracy(metrics)).toBe(75);
  });

  it('rewards higher accuracy and coverage when computing mastery', () => {
    const strong = createPracticeSummaryMetrics({
      attemptedCount: 10,
      firstTryCorrectCount: 9,
      maskedTokenCount: 10,
      peekCount: 0,
    });
    const weak = createPracticeSummaryMetrics({
      attemptedCount: 5,
      firstTryCorrectCount: 2,
      maskedTokenCount: 10,
      peekCount: 2,
    });

    expect(calculateMasteryScore(strong)).toBeGreaterThan(calculateMasteryScore(weak));
  });

  it('applies a peek penalty but never drops below 0', () => {
    const metrics = createPracticeSummaryMetrics({
      attemptedCount: 1,
      firstTryCorrectCount: 0,
      maskedTokenCount: 10,
      peekCount: 99,
    });

    expect(calculateMasteryScore(metrics)).toBe(0);
  });
});
