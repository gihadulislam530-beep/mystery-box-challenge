
export type Difficulty = 'Easy' | 'Medium' | 'Hard' | 'Epic';
export type Category = 'Health' | 'Productivity' | 'Kindness' | 'Learning' | 'Fun' | 'Mindfulness';
export type Language = 'en' | 'bn' | 'ar';
export type PremiumType = 'none' | 'monthly' | 'yearly';

export interface Challenge {
  id: number;
  title_en: string;
  title_bn: string;
  title_ar: string;
  desc_en: string;
  desc_bn: string;
  desc_ar: string;
  difficulty: Difficulty;
  xp: number;
  coins: number;
  category: Category;
}

export interface UserSettings {
  language: Language;
  reminderTime: string;
  hasOnboarded: boolean;
  isPremium: boolean;
  premiumType: PremiumType;
}

export interface Stats {
  xpTotal: number;
  coinsTotal: number;
  currentStreak: number;
  bestStreak: number;
  completedCount: number;
  skippedCount: number;
  lastShareDate?: string;
  lastBonusDate?: string;
  streakProtectedCount?: number;
}

export interface TodayState {
  dateISO: string;
  opened: boolean;
  secondBoxOpened?: boolean; 
  completed: boolean;
  skipped: boolean;
  challengeId: number | null;
  adWatchedToday: boolean;
  interstitialShownToday: boolean;
  adsWatchedCount: number; 
  isSpecialDay: boolean; // True on Saturdays
}

export interface HistoryItem {
  dateISO: string;
  challengeId: number;
  status: 'completed' | 'skipped';
  xpEarned: number;
  coinsEarned: number;
  timestamp: number;
}

export interface ExperimentAssignments {
  [key: string]: 'A' | 'B';
}

export interface AnalyticsData {
  firstInstallDate: string;
  loginHistory: string[];
  eventCounts: { [key: string]: number };
  experiments: ExperimentAssignments;
}
