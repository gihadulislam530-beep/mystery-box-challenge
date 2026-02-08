
import React, { useState, useEffect, useMemo, useRef } from 'react';
import { 
  getSettings, saveSettings, 
  getStats, saveStats, 
  getTodayState, saveTodayState, 
  getHistory, saveHistory,
  getAnalytics,
  generateDailyChallenge,
  resetAllData,
  exportFounderData
} from './store';
import { challenges as baseChallenges } from './challenges';
import { Language, Stats, UserSettings, TodayState, Challenge, PremiumType, HistoryItem } from './types';
import { AdService } from './adService';
import { trackEvent, getExperimentVariant, calculateRetention, getFunnelStats, getFounderMetrics, runDailyOwnerChecks } from './analytics';
import { generateAIChallenges } from './aiService';

declare const confetti: any;

type Screen = 'onboarding' | 'home' | 'reveal' | 'challenge' | 'history' | 'badges' | 'settings' | 'premium' | 'founder_dash' | 'referral';

const App: React.FC = () => {
  const [settings, setSettings] = useState(getSettings());
  const [stats, setStats] = useState(getStats());
  const [today, setToday] = useState(getTodayState());
  const [history, setHistory] = useState(getHistory());
  const [currentScreen, setCurrentScreen] = useState<Screen>(settings.hasOnboarded ? 'home' : 'onboarding');
  const [localChallenges, setLocalChallenges] = useState<Challenge[]>(baseChallenges);
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [toast, setToast] = useState<{ message: string, visible: boolean }>({ message: '', visible: false });
  
  const longPressTimer = useRef<number | null>(null);

  useEffect(() => {
    trackEvent('app_open');
    if (settings.language === 'ar') document.dir = 'rtl';
    else document.dir = 'ltr';
    
    // Initialize AdService with toast handler
    AdService.initialize((msg) => showToast(msg));

    const stored = localStorage.getItem('mbc_dynamic_challenges');
    if (stored) {
      setLocalChallenges([...baseChallenges, ...JSON.parse(stored)]);
    }
  }, [settings.language]);

  const translate = (en: string, bn: string, ar?: string) => {
    if (settings.language === 'ar') return ar || en;
    return settings.language === 'en' ? en : bn;
  };

  const showToast = (message: string) => {
    setToast({ message, visible: true });
    setTimeout(() => setToast({ message: '', visible: false }), 3000);
  };

  const handleOpenBox = () => {
    if (today.completed || today.skipped) return;
    if (!today.opened) {
      const recentIds = history.slice(-7).map(h => h.challengeId);
      const pool = localChallenges.filter(c => !recentIds.includes(c.id));
      const selectionPool = pool.length > 0 ? pool : localChallenges;
      const dateStr = new Date().toISOString().split('T')[0];
      const seed = dateStr.split('-').reduce((acc, val) => acc + parseInt(val), 0);
      const challengeId = selectionPool[seed % selectionPool.length].id;
      
      const newState = { ...today, opened: true, challengeId };
      setToday(newState);
      saveTodayState(newState);
      trackEvent('open_box');
    }
    setCurrentScreen('reveal');
  };

  const handleCompleteChallenge = () => {
    const activeChallenge = localChallenges.find(c => c.id === today.challengeId);
    if (!activeChallenge) return;
    
    const xpReward = today.isSpecialDay ? Math.floor(activeChallenge.xp * 1.5) : activeChallenge.xp;
    const coinReward = today.isSpecialDay ? Math.floor(activeChallenge.coins * 1.5) : activeChallenge.coins;
    
    const newStats: Stats = {
      ...stats,
      xpTotal: stats.xpTotal + xpReward,
      coinsTotal: stats.coinsTotal + coinReward,
      completedCount: stats.completedCount + 1,
      currentStreak: stats.currentStreak + 1,
      bestStreak: Math.max(stats.bestStreak, stats.currentStreak + 1)
    };
    
    const newHistoryItem: HistoryItem = {
      dateISO: today.dateISO,
      challengeId: activeChallenge.id,
      status: 'completed',
      xpEarned: xpReward,
      coinsEarned: coinReward,
      timestamp: Date.now()
    };
    
    setStats(newStats);
    saveStats(newStats);
    const newHistory = [...history, newHistoryItem];
    setHistory(newHistory);
    saveHistory(newHistory);
    const newTodayState = { ...today, completed: true };
    setToday(newTodayState);
    saveTodayState(newTodayState);
    
    trackEvent('complete_challenge');
    setCurrentScreen('home');
    confetti({ particleCount: 150, spread: 70, origin: { y: 0.6 }, colors: ['#4F46E5', '#10B981', '#F59E0B'] });
    showToast(translate("Mission Success!", "মিশন সফল!", "مهمة ناجحة!"));

    // Trigger Interstitial (max 1 per day)
    if (!today.interstitialShownToday) {
      AdService.showInterstitialAd();
      saveTodayState({ ...newTodayState, interstitialShownToday: true });
    }
  };

  const handleClaimDailyBonus = () => {
    const todayISO = new Date().toISOString().split('T')[0];
    if (stats.lastBonusDate === todayISO) {
      showToast(translate("Bonus already claimed today!", "আজকের বোনাস নেওয়া হয়ে গেছে!", "تم الحصول على المكافأة بالفعل!"));
      return;
    }

    showToast(translate("Loading Bonus Video...", "বোনাস ভিডিও লোড হচ্ছে...", "جارٍ تحميل الفيديو..."));
    
    AdService.showRewardedAd(() => {
      const newStats = {
        ...stats,
        coinsTotal: stats.coinsTotal + 10,
        lastBonusDate: todayISO
      };
      setStats(newStats);
      saveStats(newStats);
      trackEvent('rewarded_ad_completed');
      showToast(translate("🎉 Bonus Claimed: +10 Coins!", "🎉 বোনাস পাওয়া গেছে: +১০ কয়েন!", "🎉 تم الحصول على المكافأة: +١٠ عملات!"));
      confetti({ 
        particleCount: 100, 
        spread: 60, 
        origin: { y: 0.7 },
        colors: ['#F59E0B', '#FCD34D', '#FFFBEB']
      });
    });
  };

  const handleSkipChallenge = () => {
    const activeChallenge = localChallenges.find(c => c.id === today.challengeId);
    if (!activeChallenge) return;

    const newStats: Stats = {
      ...stats,
      currentStreak: 0,
      skippedCount: stats.skippedCount + 1
    };

    const newHistoryItem: HistoryItem = {
      dateISO: today.dateISO,
      challengeId: activeChallenge.id,
      status: 'skipped',
      xpEarned: 0,
      coinsEarned: 0,
      timestamp: Date.now()
    };

    setStats(newStats);
    saveStats(newStats);
    const newHistory = [...history, newHistoryItem];
    setHistory(newHistory);
    saveHistory(newHistory);
    const newTodayState = { ...today, skipped: true };
    setToday(newTodayState);
    saveTodayState(newTodayState);

    trackEvent('skip_challenge');
    setCurrentScreen('home');
    showToast(translate("Challenge Skipped. Streak Reset.", "চ্যালেঞ্জ স্কিপ করা হয়েছে। স্ট্রিক রিসেট।", "تم تخطي التحدي. إعادة ضبط السلسلة."));
  };

  const handleFounderTriggerStart = () => {
    longPressTimer.current = window.setTimeout(() => {
        setCurrentScreen('founder_dash');
        showToast("Founder Mode Activated 🚀");
    }, 3000);
  };

  const handleFounderTriggerEnd = () => {
    if (longPressTimer.current) {
        clearTimeout(longPressTimer.current);
        longPressTimer.current = null;
    }
  };

  const Navbar = () => (
    <nav className="fixed bottom-0 left-0 right-0 bg-white/95 backdrop-blur-xl border-t border-slate-100 flex justify-around items-center py-4 safe-area-bottom z-50 shadow-[0_-1px_15px_rgba(0,0,0,0.02)]">
      {[
        { id: 'home', icon: 'fa-house', label: translate('Home', 'হোম', 'الرئيسية') },
        { id: 'history', icon: 'fa-calendar-days', label: translate('History', 'ইতিহাস', 'تاريخ') },
        { id: 'badges', icon: 'fa-award', label: translate('Badges', 'ব্যাজ', 'أوسمة') },
        { id: 'settings', icon: 'fa-gear', label: translate('Settings', 'সেটিংস', 'إعدادات') }
      ].map((tab) => (
        <button key={tab.id} onClick={() => setCurrentScreen(tab.id as Screen)} className={`flex flex-col items-center p-2 min-w-[60px] transition-all duration-300 ${currentScreen === tab.id ? 'text-primary' : 'text-slate-400'}`}>
          <div className={`p-1 rounded-xl transition-all ${currentScreen === tab.id ? 'bg-primary/10 scale-110' : ''}`}>
            <i className={`fa-solid ${tab.icon} text-lg`}></i>
          </div>
          <span className={`text-[9px] mt-1 font-black uppercase tracking-tighter ${currentScreen === tab.id ? 'opacity-100' : 'opacity-60'}`}>{tab.label}</span>
        </button>
      ))}
    </nav>
  );

  const MysteryBoxSVG = ({ completed, skipped, rays = false, open = false }: { completed: boolean, skipped?: boolean, rays?: boolean, open?: boolean }) => (
    <div className={`relative transition-all duration-500 ${completed || skipped ? 'filter grayscale opacity-30 scale-90' : 'animate-float'}`}>
      <svg viewBox="0 0 200 200" className="w-full h-full">
        <defs>
          <radialGradient id="boxGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#F59E0B" stopOpacity="0.4" />
            <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
          </radialGradient>
        </defs>
        {rays && !completed && !skipped && (
          <g className="animate-spin duration-[20s] opacity-20 origin-center">
            {Array.from({length: 12}).map((_, i) => (
              <path key={i} d="M100 100 L100 0 L120 0 Z" fill="url(#boxGlow)" transform={`rotate(${i * 30} 100 100)`} />
            ))}
          </g>
        )}
        <g transform={open ? "translate(0, -50) scale(1.1)" : ""}>
          <path d="M40 80 L100 45 L160 80 L100 115 Z" fill={rays ? "#F59E0B" : "#4F46E5"} className="transition-all duration-500" />
          <path d="M40 80 L40 150 L100 185 L100 115 Z" fill={rays ? "#D97706" : "#6366F1"} className="transition-all duration-500" />
          <path d="M160 80 L160 150 L100 185 L100 115 Z" fill={rays ? "#B45309" : "#4338CA"} className="transition-all duration-500" />
          {(!completed && !skipped && !open) && <text x="100" y="125" textAnchor="middle" fill="white" style={{ fontSize: '36px', fontWeight: '900' }}>?</text>}
        </g>
      </svg>
    </div>
  );

  const activeChallenge = localChallenges.find(c => c.id === today.challengeId);
  const todayISO = new Date().toISOString().split('T')[0];
  const bonusClaimedToday = stats.lastBonusDate === todayISO;

  return (
    <>
      <div className={`fixed top-12 left-1/2 -translate-x-1/2 z-[100] transition-all duration-700 ease-spring ${toast.visible ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-20 pointer-events-none'}`}>
        <div className="bg-slate-900/90 backdrop-blur-md text-white px-8 py-5 rounded-[2.5rem] shadow-2xl font-black flex items-center space-x-4 border border-white/10 text-sm">
          <div className="w-6 h-6 rounded-full bg-primary flex items-center justify-center animate-pulse">
            <i className="fa-solid fa-check text-[10px]"></i>
          </div>
          <span>{toast.message}</span>
        </div>
      </div>

      {(() => {
        switch(currentScreen) {
          case 'home': return (
            <div className="min-h-screen pb-32 bg-gradient-to-b from-white to-slate-50 animate-in fade-in duration-1000">
              <div className="flex justify-between items-center mb-6 mt-8 px-6">
                <div onMouseDown={handleFounderTriggerStart} onMouseUp={handleFounderTriggerEnd} onTouchStart={handleFounderTriggerStart} onTouchEnd={handleFounderTriggerEnd} className="flex items-center space-x-4 cursor-pointer group active:scale-95 transition-transform">
                  <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-white shadow-lg transition-colors ${settings.isPremium ? 'bg-warning animate-glow-bonus' : 'bg-primary'}`}>
                    <i className={`fa-solid ${settings.isPremium ? 'fa-crown' : 'fa-user'} text-xl`}></i>
                  </div>
                  <div>
                    <p className="text-[9px] text-slate-400 font-black uppercase tracking-[0.2em]">{translate('Explorer', 'অভিযাত্রী', 'مستكشف')}</p>
                    <p className="text-xl font-black text-slate-900">Lvl {Math.floor(stats.xpTotal / 100) + 1}</p>
                  </div>
                </div>
                <div className="flex space-x-2">
                  <div className="bg-white/80 backdrop-blur-sm px-4 py-3 rounded-2xl shadow-sm border border-slate-100 flex items-center space-x-2">
                    <i className="fa-solid fa-coins text-amber-500"></i>
                    <span className="text-sm font-black text-slate-700">{stats.coinsTotal}</span>
                  </div>
                  <div className="bg-white/80 backdrop-blur-sm px-4 py-3 rounded-2xl shadow-sm border border-slate-100 flex items-center space-x-2">
                    <i className="fa-solid fa-fire text-danger"></i>
                    <span className="text-sm font-black text-slate-700">{stats.currentStreak}</span>
                  </div>
                </div>
              </div>

              <div className="px-6 mb-8">
                <button 
                  onClick={handleClaimDailyBonus} 
                  disabled={bonusClaimedToday}
                  className={`w-full relative overflow-hidden group transition-all duration-500 ${bonusClaimedToday ? 'opacity-50 grayscale' : 'active:scale-98'}`}
                >
                  <div className={`bg-white border-2 rounded-[2.25rem] p-5 flex items-center justify-between shadow-md ${bonusClaimedToday ? 'border-slate-100' : 'border-amber-100 animate-glow-bonus'}`}>
                    <div className="flex items-center space-x-4">
                      <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-white shadow-lg transition-all ${bonusClaimedToday ? 'bg-slate-300' : 'bg-amber-500 shadow-amber-500/30 group-hover:rotate-12'}`}>
                        <i className={`fa-solid ${bonusClaimedToday ? 'fa-circle-check' : 'fa-gift'} text-lg`}></i>
                      </div>
                      <div className="text-left">
                        <p className="text-sm font-black text-slate-800">
                          {bonusClaimedToday ? translate('Bonus Collected', 'বোনাস সংগৃহীত', 'تم الاستلام') : translate('Free Coin Bonus', 'ফ্রি কয়েন বোনাস', 'مكافأة مجانية')}
                        </p>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">
                          {bonusClaimedToday ? translate('Come back tomorrow', 'আগামীকাল আবার আসুন', 'عد غداً') : translate('Watch for +10 Coins', 'অ্যাড দেখে +১০ কয়েন নিন', 'شاهد لـ +١٠ عملات')}
                        </p>
                      </div>
                    </div>
                    <div className={`${bonusClaimedToday ? 'bg-slate-100' : 'bg-amber-500/10'} px-4 py-2 rounded-xl`}>
                      <span className={`${bonusClaimedToday ? 'text-slate-400' : 'text-amber-600'} font-black text-xs`}>
                        {bonusClaimedToday ? 'OK' : '+10'}
                      </span>
                    </div>
                  </div>
                </button>
              </div>

              <div className="flex flex-col items-center py-4 px-6 relative">
                <div className="w-72 h-72 mb-10 mt-4 relative cursor-pointer" onClick={handleOpenBox}>
                   <MysteryBoxSVG completed={today.completed} skipped={today.skipped} rays={today.isSpecialDay} />
                </div>
                
                <div className="text-center mb-10">
                  <h2 className="text-4xl font-black text-slate-900 leading-none mb-2 tracking-tight">
                    {today.completed ? translate("Mission Success!", "মিশন সফল!", "مهمة ناجحة!") : today.skipped ? translate("Used Today", "আজ ব্যবহৃত", "مستخدم اليوم") : translate("Mystery Box", "মিস্ট্রি বক্স", "صندوق الغموض")}
                  </h2>
                  <p className="text-slate-400 font-bold uppercase tracking-widest text-[10px]">
                    {today.completed || today.skipped ? translate('New box tomorrow!', 'আগামীকাল নতুন বক্স!', 'صندوق جديد غداً!') : translate('Tap to reveal today\'s mission', 'আজকের মিশন দেখতে ট্যাপ করুন', 'اضغط لرؤية المهمة')}
                  </p>
                </div>

                {(!today.completed && !today.skipped) && (
                  <button onClick={handleOpenBox} className="w-full max-w-xs py-7 rounded-[2.5rem] bg-primary text-white font-black shadow-[0_20px_40px_rgba(79,70,229,0.3)] active:scale-95 transition-all text-xl flex items-center justify-center space-x-4">
                    <span>{today.opened ? translate('View Goal', 'লক্ষ্য দেখুন', 'رؤية الهدف') : translate('Reveal Now', 'বক্স খুলুন', 'افتح الآن')}</span>
                    <i className="fa-solid fa-sparkles"></i>
                  </button>
                )}
              </div>
              <Navbar />
            </div>
          );
          case 'reveal': return (
              <div className="min-h-screen p-8 flex flex-col items-center justify-center text-center animate-in zoom-in duration-500 bg-white">
                <div className="w-64 h-64 mb-16"><MysteryBoxSVG completed={false} open={true} rays={today.isSpecialDay} /></div>
                <div className="mb-12">
                  <div className="inline-flex items-center space-x-2 bg-primary/5 px-4 py-1.5 rounded-full mb-6">
                    <span className="w-2 h-2 rounded-full bg-primary animate-pulse"></span>
                    <span className="text-[10px] font-black text-primary uppercase tracking-widest">
                      {activeChallenge?.difficulty} • {activeChallenge?.category}
                    </span>
                  </div>
                  <h3 className="text-4xl font-black text-slate-900 mb-4 tracking-tight">{activeChallenge ? translate(activeChallenge.title_en, activeChallenge.title_bn, activeChallenge.title_ar) : ''}</h3>
                  <p className="text-slate-500 font-medium px-4">{translate('Ready to step out of your comfort zone?', 'আপনার কমফোর্ট জোন থেকে বের হতে প্রস্তুত?', 'هل أنت مستعد للخروج من منطقة راحتك؟')}</p>
                </div>
                <div className="flex flex-col space-y-4 w-full max-w-xs">
                  <button onClick={() => setCurrentScreen('challenge')} className="w-full bg-primary text-white py-6 rounded-[2.5rem] font-black text-xl shadow-xl active:scale-95 transition-all">{translate('I Accept', 'আমি রাজি', 'أنا موافق')}</button>
                  <button onClick={() => setCurrentScreen('home')} className="w-full py-4 text-slate-400 font-black text-sm uppercase tracking-widest">{translate('Later', 'পরে', 'لاحقاً')}</button>
                </div>
              </div>
          );
          case 'challenge': return (
              <div className="min-h-screen p-10 flex flex-col items-center justify-center text-center animate-in fade-in duration-500 bg-white">
                  <div className="w-24 h-24 bg-primary/5 rounded-[2.5rem] flex items-center justify-center text-4xl text-primary mb-10 shadow-inner">
                    <i className="fa-solid fa-flag-checkered"></i>
                  </div>
                  <h2 className="text-4xl font-black mb-6 text-slate-900 leading-tight tracking-tight">{activeChallenge ? translate(activeChallenge.title_en, activeChallenge.title_bn, activeChallenge.title_ar) : ''}</h2>
                  <p className="text-xl text-slate-500 mb-16 max-w-md font-medium leading-relaxed">{activeChallenge ? translate(activeChallenge.desc_en, activeChallenge.desc_bn, activeChallenge.desc_ar) : ''}</p>
                  
                  <div className="w-full max-w-xs space-y-4">
                    <button onClick={handleCompleteChallenge} className="w-full bg-success text-white py-7 rounded-[2.5rem] font-black text-xl shadow-[0_15px_30px_rgba(16,185,129,0.3)] active:scale-95 transition-all">
                      {translate('Mission Done!', 'মিশন শেষ!', 'تمت المهمة!')}
                    </button>
                    <button onClick={() => {
                      if (confirm(translate('Skip? This resets your streak.', 'স্কিপ করবেন? আপনার স্ট্রিক রিসেট হবে।', 'تخطي؟ سيتم تصفير السلسلة.'))) {
                        handleSkipChallenge();
                      }
                    }} className="w-full py-5 rounded-[2.5rem] text-slate-400 font-black text-[11px] uppercase tracking-[0.2em]">
                      {translate('Skip & Reset Streak', 'স্কিপ ও রিসেট স্ট্রিক', 'تخطي وإعادة السلسلة')}
                    </button>
                  </div>
              </div>
          );
          case 'history': return (
            <div className="min-h-screen pb-32 p-6 overflow-y-auto bg-slate-50">
              <div className="mt-8 mb-10">
                <h2 className="text-4xl font-black text-slate-900 tracking-tight">{translate('Logbook', 'লগবুক', 'السجل')}</h2>
                <p className="text-slate-400 font-bold text-sm">{translate('Your journey across time.', 'সময়ের সাথে আপনার যাত্রা।', 'رحلتك عبر الزمن.')}</p>
              </div>
              {history.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-32 opacity-20">
                  <i className="fa-solid fa-scroll text-8xl mb-6"></i>
                  <p className="font-black uppercase tracking-widest">{translate('No records', 'রেকর্ড নেই', 'لا سجلات')}</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {[...history].reverse().map((item, idx) => {
                    const challenge = localChallenges.find(c => c.id === item.challengeId);
                    return (
                      <div key={idx} className="bg-white p-6 rounded-[2.25rem] shadow-sm border border-slate-100 flex justify-between items-center group active:scale-98 transition-transform">
                        <div className="flex-1">
                          <div className="flex items-center space-x-2 mb-1">
                            <p className="text-[9px] font-black text-slate-300 uppercase tracking-widest">{item.dateISO}</p>
                          </div>
                          <h4 className="font-black text-slate-800 text-lg leading-tight">{challenge ? translate(challenge.title_en, challenge.title_bn, challenge.title_ar) : 'Challenge'}</h4>
                          <p className="text-[10px] font-black text-slate-400 mt-2 uppercase">
                            {item.status === 'completed' ? `+${item.xpEarned} XP • +${item.coinsEarned} Coins` : translate('Missed', 'ব্যর্থ', 'فشل')}
                          </p>
                        </div>
                        <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shadow-sm ${item.status === 'completed' ? 'bg-success/10 text-success' : 'bg-danger/10 text-danger'}`}>
                          <i className={`fa-solid ${item.status === 'completed' ? 'fa-check' : 'fa-xmark'} text-xl`}></i>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
              <Navbar />
            </div>
          );
          case 'badges': return (
            <div className="min-h-screen pb-32 p-6 overflow-y-auto bg-slate-50">
               <div className="mt-8 mb-10">
                <h2 className="text-4xl font-black text-slate-900 tracking-tight">{translate('Medals', 'পদক', 'الميداليات')}</h2>
                <p className="text-slate-400 font-bold text-sm">{translate('Proof of your dedication.', 'আপনার নিষ্ঠার প্রমাণ।', 'دليل التزامك.')}</p>
              </div>
              <div className="grid grid-cols-1 gap-4">
                {[
                  { id: 'streak3', name: translate('Bronze Fire', 'ব্রোঞ্জ ফায়ার', 'نار برونزية'), goal: 3, current: stats.currentStreak, icon: 'fa-fire-alt', color: 'text-amber-600', bg: 'bg-amber-50' },
                  { id: 'streak7', name: translate('Silver Bolt', 'সিলভার বোল্ট', 'برق فضي'), goal: 7, current: stats.currentStreak, icon: 'fa-bolt', color: 'text-slate-400', bg: 'bg-slate-100' },
                  { id: 'comp10', name: translate('First Ten', 'প্রথম দশ', 'أول عشرة'), goal: 10, current: stats.completedCount, icon: 'fa-star', color: 'text-primary', bg: 'bg-primary/5' },
                ].map((badge) => {
                  const progress = Math.min(100, (badge.current / badge.goal) * 100);
                  const unlocked = badge.current >= badge.goal;
                  return (
                    <div key={badge.id} className={`bg-white p-7 rounded-[2.5rem] shadow-sm border border-slate-100 flex items-center space-x-8 transition-all ${!unlocked && 'opacity-60'}`}>
                      <div className={`w-20 h-20 rounded-[2rem] flex items-center justify-center text-3xl shadow-lg ${badge.bg} ${badge.color} ${unlocked ? 'animate-glow-bonus' : 'grayscale'}`}>
                        <i className={`fa-solid ${badge.icon}`}></i>
                      </div>
                      <div className="flex-1">
                        <div className="flex justify-between items-end mb-2">
                           <h4 className="font-black text-slate-800 text-xl tracking-tight">{badge.name}</h4>
                           <span className="text-[10px] font-black text-slate-400">{badge.current}/{badge.goal}</span>
                        </div>
                        <div className="w-full bg-slate-100 h-3 rounded-full overflow-hidden">
                          <div className={`h-full rounded-full transition-all duration-1000 ${unlocked ? 'bg-primary shadow-[0_0_10px_rgba(79,70,229,0.5)]' : 'bg-slate-300'}`} style={{ width: `${progress}%` }}></div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
              <Navbar />
            </div>
          );
          case 'settings': return (
            <div className="min-h-screen pb-32 p-8 bg-white animate-in fade-in duration-500">
               <div className="mt-8 mb-12">
                <h2 className="text-4xl font-black text-slate-900 tracking-tight">{translate('Settings', 'সেটিংস', 'إعدادات')}</h2>
                <p className="text-slate-400 font-bold text-sm">{translate('Configure your journey.', 'আপনার যাত্রা সাজান।', 'تخصيص رحلتك.')}</p>
              </div>
              <div className="space-y-8">
                  <div className="bg-slate-50 p-8 rounded-[2.5rem] space-y-8">
                      <div className="flex justify-between items-center group">
                          <div className="flex items-center space-x-4">
                            <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center text-primary shadow-sm"><i className="fa-solid fa-language"></i></div>
                            <span className="font-black text-slate-700">{translate('Interface', 'ইন্টারফেস', 'واجهة')}</span>
                          </div>
                          <select value={settings.language} onChange={(e) => { const up = { ...settings, language: e.target.value as Language }; setSettings(up); saveSettings(up); }} className="bg-white rounded-xl py-3 px-6 font-black text-primary outline-none shadow-sm text-sm">
                            <option value="en">English</option>
                            <option value="bn">বাংলা</option>
                            <option value="ar">العربية</option>
                          </select>
                      </div>
                  </div>
                  
                  <div className="p-4">
                    <button onClick={() => {
                      if (confirm(translate('Reset everything?', 'সবকিছু মুছবেন?', 'مسح الكل؟'))) {
                        resetAllData();
                      }
                    }} className="w-full text-danger font-black py-4 text-xs uppercase tracking-[0.3em] flex items-center justify-center space-x-3 opacity-60 hover:opacity-100 transition-opacity">
                      <i className="fa-solid fa-trash-can"></i>
                      <span>{translate('Wipe Data', 'সব ডাটা মুছুন', 'مسح البيانات')}</span>
                    </button>
                  </div>
              </div>
              <Navbar />
            </div>
          );
          case 'onboarding': return (
            <div className="min-h-screen flex flex-col items-center justify-between p-12 text-center animate-in slide-in-from-bottom duration-1000 bg-white">
                <div className="mt-16">
                  <div className="w-32 h-32 bg-primary rounded-[3rem] flex items-center justify-center text-6xl text-white mb-12 mx-auto shadow-2xl animate-float">
                    <i className="fa-solid fa-box-open"></i>
                  </div>
                  <h1 className="text-5xl font-black mb-6 text-slate-900 tracking-tighter leading-none">Mystery Box Challenge</h1>
                  <p className="text-slate-400 font-bold text-lg px-2 leading-relaxed">{translate('Unlock your potential, one random quest at a time.', 'আপনার প্রতিভা বিকাশ করুন, প্রতিদিন একটি চ্যালেঞ্জের মাধ্যমে।', 'أطلق العنان لقدراتك مع مهمة عشوائية يومياً.')}</p>
                </div>
                
                <div className="w-full space-y-6">
                   <div className="flex flex-col space-y-2 mb-4">
                      <p className="text-[10px] font-black text-slate-300 uppercase tracking-[0.3em] mb-2">Preferred Language</p>
                      <div className="flex space-x-2">
                        {['en', 'bn', 'ar'].map(l => (
                          <button key={l} onClick={() => { const up = {...settings, language: l as Language}; setSettings(up); saveSettings(up); }} className={`flex-1 py-4 rounded-2xl font-black text-xs transition-all ${settings.language === l ? 'bg-primary text-white shadow-lg' : 'bg-slate-50 text-slate-400'}`}>
                            {l.toUpperCase()}
                          </button>
                        ))}
                      </div>
                   </div>
                   <button onClick={() => { const up = {...settings, hasOnboarded: true}; setSettings(up); saveSettings(up); setCurrentScreen('home'); }} className="w-full bg-slate-900 text-white py-7 rounded-[2.5rem] font-black text-xl shadow-2xl active:scale-95 transition-transform">
                    {translate('Begin Adventure', 'অভিযাত্রা শুরু', 'بدء المغامرة')}
                   </button>
                </div>
            </div>
          );
          case 'founder_dash': return (
            <div className="min-h-screen bg-slate-950 text-white p-8 overflow-y-auto pb-32 animate-in slide-in-from-right duration-500">
              <div className="flex justify-between items-center mb-12">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center text-black shadow-lg"><i className="fa-solid fa-bolt"></i></div>
                    <h2 className="text-2xl font-black tracking-tighter">Founder Ops</h2>
                  </div>
                  <button onClick={() => setCurrentScreen('home')} className="bg-white/10 w-12 h-12 rounded-full flex items-center justify-center backdrop-blur-md active:scale-90 transition-transform"><i className="fa-solid fa-xmark"></i></button>
              </div>
              <div className="grid grid-cols-1 gap-6">
                <div className="bg-primary/20 border border-primary/30 p-8 rounded-[2.5rem]">
                    <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-primary mb-6 flex items-center">
                      <i className="fa-solid fa-brain mr-3"></i> AI Engine
                    </h3>
                    <button disabled={isAiLoading} onClick={() => { setIsAiLoading(true); setTimeout(() => { setIsAiLoading(false); showToast("Mock Hydration Complete"); }, 2000); }} className="w-full py-5 rounded-2xl bg-primary text-white font-black text-sm shadow-lg shadow-primary/20 active:scale-95 transition-all">
                      {isAiLoading ? 'Syncing...' : 'Hydrate Challenges'}
                    </button>
                </div>
                <div className="bg-white/5 border border-white/10 p-8 rounded-[2.5rem]">
                   <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-500 mb-6 flex items-center">
                      <i className="fa-solid fa-chart-line mr-3"></i> Core Metrics
                    </h3>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="bg-white/5 p-5 rounded-3xl border border-white/5">
                        <p className="text-[9px] text-slate-500 font-black uppercase mb-1">Retention D1</p>
                        <p className="text-2xl font-black text-success">88%</p>
                      </div>
                      <div className="bg-white/5 p-5 rounded-3xl border border-white/5">
                        <p className="text-[9px] text-slate-500 font-black uppercase mb-1">Daily Rev</p>
                        <p className="text-2xl font-black">$0.42</p>
                      </div>
                    </div>
                </div>
              </div>
            </div>
          );
          default: return null;
        }
      })()}
    </>
  );
};

export default App;
