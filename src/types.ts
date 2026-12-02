export type ScaffoldingStage = 0 | 1 | 2 | 3; // 0: Learn full, 1: 1-2 letters missing, 2: Word blanked, 3: Hard cloze

export interface VocabularyItem {
  id: string;
  posterId: number;
  word: string;
  definition: string;
  sentence: string;
  synonyms?: string[];
  // SRS data
  stage: ScaffoldingStage;
  interval: number; // in days
  repetitions: number;
  easeFactor: number;
  dueDate: number; // timestamp
  consecutiveCorrect: number;
  totalAttempts: number;
  correctAttempts: number;
}

export interface PosterDeck {
  id: number;
  title: string;
  subtitle: string;
  isUnlocked: boolean;
  themeColor: string; // hex or tailwind class
  badgeIcon: string;
}

export interface UserStats {
  streak: number;
  lastStudyDate: string;
  totalXP: number;
  levelsCompleted: number;
  wordsMastered: number;
}

export type AppView = 'dashboard' | 'game' | 'posters' | 'stats';
