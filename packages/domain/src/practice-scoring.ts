import type { PracticeSummaryMetrics } from '@recitura/contracts';

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function calculateAccuracy(metrics: Pick<PracticeSummaryMetrics, 'attemptedCount' | 'firstTryCorrectCount'>): number {
  if (metrics.attemptedCount <= 0) return 0;
  return clamp(Math.round((metrics.firstTryCorrectCount / metrics.attemptedCount) * 100), 0, 100);
}

export function calculateMasteryScore(metrics: PracticeSummaryMetrics): number {
  if (metrics.maskedTokenCount <= 0) return 0;

  const accuracy = calculateAccuracy(metrics);
  const coverage = clamp(Math.round((metrics.attemptedCount / metrics.maskedTokenCount) * 100), 0, 100);
  const peekPenalty = clamp(metrics.peekCount * 5, 0, 30);

  return clamp(Math.round(accuracy * 0.7 + coverage * 0.3 - peekPenalty), 0, 100);
}
