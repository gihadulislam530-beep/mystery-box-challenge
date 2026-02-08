
import { 
  AdMob, 
  AdOptions, 
  RewardAdOptions, 
  RewardAdPluginEvents 
} from '@capacitor-community/admob';

export const ADMOB_CONFIG = {
  appId: "ca-app-pub-4114538684115451~9073477876",
  rewardedUnitId: "ca-app-pub-4114538684115451/7805472124",
  interstitialUnitId: "ca-app-pub-4114538684115451/6180565119",
  // Standard Google Test IDs (Use for local debugging only)
  testRewardedId: "ca-app-pub-3940256099942544/5224354917",
  testInterstitialId: "ca-app-pub-3940256099942544/1033173712"
};

const USE_PRODUCTION_ADS = true; // Set to true for Cloud/Play Store builds

export const AdService = {
  async initialize(toastHandler: (msg: string) => void) {
    try {
      await AdMob.initialize({
        requestTrackingAuthorization: true,
        testingDevices: [], 
        initializeForTesting: !USE_PRODUCTION_ADS,
      });
      console.log("AdMob Initialized");
    } catch (e) {
      console.error("AdMob Init Failed", e);
    }
  },

  async showRewardedAd(onSuccess: () => void) {
    const adId = USE_PRODUCTION_ADS ? ADMOB_CONFIG.rewardedUnitId : ADMOB_CONFIG.testRewardedId;
    try {
      await AdMob.prepareRewardVideoAd({ adId });
      
      const rewardListener = AdMob.addListener(RewardAdPluginEvents.Rewarded, (reward) => {
        onSuccess();
        rewardListener.remove();
      });

      await AdMob.showRewardVideoAd();
    } catch (error) {
      console.error("Rewarded Ad Error", error);
      // Fallback for non-native environments
      if (!(window as any).Capacitor) {
         setTimeout(onSuccess, 1000);
      }
    }
  },

  async showInterstitialAd() {
    const adId = USE_PRODUCTION_ADS ? ADMOB_CONFIG.interstitialUnitId : ADMOB_CONFIG.testInterstitialId;
    try {
      await AdMob.prepareInterstitial({ adId });
      await AdMob.showInterstitial();
    } catch (error) {
      console.error("Interstitial Ad Error", error);
    }
  }
};
