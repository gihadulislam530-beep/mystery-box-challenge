
import { UserSettings, Stats, TodayState, HistoryItem, Challenge, Language, AnalyticsData } from './types';
import { challenges } from './challenges';

const STORAGE_KEYS = {
  SETTINGS: 'mbc_settings',
  STATS: 'mbc_stats',
  TODAY: 'mbc_today',
  HISTORY: 'mbc_history',
  ANALYTICS: 'mbc_analytics'
};

export const getSettings = (): UserSettings => {
  const data = localStorage.getItem(STORAGE_KEYS.SETTINGS);
  return data ? JSON.parse(data) : { 
    language: 'en', 
    reminderTime: '08:00', 
    hasOnboarded: false,
    isPremium: false,
    premiumType: 'none'
  };
};

export const saveSettings = (settings: UserSettings) => {
  localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
};

export const getStats = (): Stats => {
  const data = localStorage.getItem(STORAGE_KEYS.STATS);
  const defaultStats: Stats = { 
    xpTotal: 0, coinsTotal: 0, currentStreak: 0, bestStreak: 0, completedCount: 0, skippedCount: 0,
    lastShareDate: '', lastBonusDate: '', streakProtectedCount: 0
  };
  return data ? { ...defaultStats, ...JSON.parse(data) } : defaultStats;
};

export const saveStats = (stats: Stats) => {
  localStorage.setItem(STORAGE_KEYS.STATS, JSON.stringify(stats));
};

export const getHistory = (): HistoryItem[] => {
  const data = localStorage.getItem(STORAGE_KEYS.HISTORY);
  return data ? JSON.parse(data) : [];
};

export const saveHistory = (history: HistoryItem[]) => {
  localStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(history));
};

export const getTodayState = (): TodayState => {
  const now = new Date();
  const todayISO = now.toISOString().split('T')[0];
  const isSaturday = now.getDay() === 6;
  const data = localStorage.getItem(STORAGE_KEYS.TODAY);
  if (data) {
    const parsed = JSON.parse(data);
    if (parsed.dateISO === todayISO) return { ...parsed, isSpecialDay: isSaturday };
  }
  return { 
    dateISO: todayISO, opened: false, completed: false, skipped: false, 
    challengeId: null, adWatchedToday: false, interstitialShownToday: false, 
    adsWatchedCount: 0, isSpecialDay: isSaturday 
  };
};

export const saveTodayState = (state: TodayState) => {
  localStorage.setItem(STORAGE_KEYS.TODAY, JSON.stringify(state));
};

export const getAnalytics = (): AnalyticsData => {
  const data = localStorage.getItem(STORAGE_KEYS.ANALYTICS);
  const todayISO = new Date().toISOString().split('T')[0];
  if (data) return JSON.parse(data);
  const initial: AnalyticsData = {
    firstInstallDate: todayISO,
    loginHistory: [todayISO],
    eventCounts: {},
    experiments: { 'bonus_amount_exp': 'A', 'share_reward_exp': 'A' }
  };
  localStorage.setItem(STORAGE_KEYS.ANALYTICS, JSON.stringify(initial));
  return initial;
};

export const saveAnalytics = (data: AnalyticsData) => {
  localStorage.setItem(STORAGE_KEYS.ANALYTICS, JSON.stringify(data));
};

export const generateDailyChallenge = (history: HistoryItem[]): number => {
  const recentIds = history.slice(-7).map(h => h.challengeId);
  const pool = challenges.filter(c => !recentIds.includes(c.id)).length ? challenges.filter(c => !recentIds.includes(c.id)) : challenges;
  const dateStr = new Date().toISOString().split('T')[0];
  const seed = dateStr.split('-').reduce((acc, val) => acc + parseInt(val), 0);
  return pool[seed % pool.length].id;
};

export const exportFounderData = () => {
  const data = {
    settings: getSettings(),
    stats: getStats(),
    history: getHistory(),
    analytics: getAnalytics()
  };
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `founder_export_${new Date().toISOString().split('T')[0]}.json`;
  a.click();
};

export const resetAllData = () => {
  localStorage.clear();
  window.location.reload();
};
