
import { getAnalytics, saveAnalytics, getSettings, getStats } from './store';

export type GrowthEvent = 
  | 'app_open' | 'onboarding_complete' | 'open_box' | 'reveal_challenge'
  | 'start_challenge' | 'complete_challenge' | 'skip_challenge'
  | 'rewarded_ad_shown' | 'rewarded_ad_completed' | 'interstitial_shown'
  | 'daily_bonus_claimed' | 'share_clicked' | 'premium_viewed'
  | 'premium_purchased' | 'streak_saved' | 'streak_lost';

export const trackEvent = (name: GrowthEvent) => {
  const data = getAnalytics();
  const settings = getSettings();
  
  data.eventCounts[name] = (data.eventCounts[name] || 0) + 1;

  // Track daily activity
  const todayISO = new Date().toISOString().split('T')[0];
  if (!data.loginHistory.includes(todayISO)) {
    data.loginHistory.push(todayISO);
  }

  saveAnalytics(data);
};

export const calculateRetention = () => {
  const data = getAnalytics();
  const install = new Date(data.firstInstallDate);
  
  const checkDay = (dayOffset: number) => {
    const targetDate = new Date(install);
    targetDate.setDate(install.getDate() + dayOffset);
    const targetISO = targetDate.toISOString().split('T')[0];
    return data.loginHistory.includes(targetISO);
  };

  return {
    d1: checkDay(1),
    d3: checkDay(3),
    d7: checkDay(7)
  };
};

export const getFounderMetrics = () => {
  const data = getAnalytics();
  const settings = getSettings();
  const stats = getStats();

  const rewardedAds = data.eventCounts['rewarded_ad_completed'] || 0;
  const interstitials = data.eventCounts['interstitial_shown'] || 0;
  
  // Estimates based on $10 eCPM for Rewarded, $5 for Interstitial
  const estAdRev = (rewardedAds * 0.01) + (interstitials * 0.005);
  const premiumRev = settings.isPremium ? (settings.premiumType === 'yearly' ? 14.99 : 1.99) : 0;
  
  const totalDaysActive = data.loginHistory.length;

  return {
    dau: 1, // Locally, DAU is always 1 for this user
    estTotalRevenue: (estAdRev + premiumRev).toFixed(2),
    adsPerDay: (rewardedAds / (totalDaysActive || 1)).toFixed(1),
    retention: calculateRetention(),
    isHealthAlert: calculateRetention().d1 === false && totalDaysActive > 1
  };
};

export const runDailyOwnerChecks = () => {
  const metrics = getFounderMetrics();
  const alerts: string[] = [];

  if (metrics.retention.d1 === false && metrics.dau > 0) {
    alerts.push("CRITICAL: D1 Retention Drop. Check onboarding flow.");
  }
  if (parseFloat(metrics.adsPerDay) > 4) {
    alerts.push("WARNING: High Ad Fatigue. Users may churn.");
  }
  if (metrics.estTotalRevenue === "0.00") {
    alerts.push("GROWTH: No revenue yet. Encourage Premium upsell.");
  }

  return alerts;
};

export const getExperimentVariant = (name: string): 'A' | 'B' => {
  const data = getAnalytics();
  return data.experiments[name] || 'A';
};

export const getFunnelStats = () => {
  const { eventCounts: e } = getAnalytics();
  const totalOpen = e['app_open'] || 1;
  return {
    openToBox: ((e['open_box'] || 0) / totalOpen * 100).toFixed(1) + '%',
    boxToComplete: ((e['complete_challenge'] || 0) / (e['open_box'] || 1) * 100).toFixed(1) + '%'
  };
};
