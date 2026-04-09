export const DIFFICULTIES = ['easy', 'medium', 'hard'] as const;
export type Difficulty = (typeof DIFFICULTIES)[number];

export const LANGUAGES = ['en', 'zh'] as const;
export type Language = (typeof LANGUAGES)[number];

export interface PracticeSummaryMetrics {
  attemptedCount: number;
  firstTryCorrectCount: number;
  maskedTokenCount: number;
  peekCount: number;
}
