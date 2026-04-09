import type { PracticeSummaryMetrics } from '@recitura/contracts';

export function createPracticeSummaryMetrics(
  overrides: Partial<PracticeSummaryMetrics> = {}
): PracticeSummaryMetrics {
  return {
    attemptedCount: 10,
    firstTryCorrectCount: 8,
    maskedTokenCount: 10,
    peekCount: 0,
    ...overrides,
  };
}
