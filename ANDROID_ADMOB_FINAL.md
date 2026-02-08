
# Android Studio: WebView + AdMob Implementation

## 1. WebAppInterface Class
Add this Java class to your project to handle JS communication.

```java
public class WebAppInterface {
    private Activity mActivity;
    private WebView mWebView;
    private RewardedAd mRewardedAd;
    private final String TAG = "AdMobBridge";

    WebAppInterface(Activity activity, WebView webView) {
        this.mActivity = activity;
        this.mWebView = webView;
        loadRewardedAd();
    }

    private void loadRewardedAd() {
        AdRequest adRequest = new AdRequest.Builder().build();
        // USE REAL ID IN PRODUCTION
        RewardedAd.load(mActivity, "ca-app-pub-3940256099942544/5224354917", 
            adRequest, new RewardedAdLoadCallback() {
                @Override
                public void onAdLoaded(@NonNull RewardedAd ad) {
                    mRewardedAd = ad;
                }
            });
    }

    @JavascriptInterface
    public void showRewardedAd(final String rewardType) {
        mActivity.runOnUiThread(() -> {
            if (mRewardedAd != null) {
                mRewardedAd.show(mActivity, rewardItem -> {
                    // Success! Call the JS function back
                    mWebView.loadUrl("javascript:window.onAdRewardSuccess('" + rewardType + "')");
                    loadRewardedAd(); // Load next one
                });
            } else {
                Toast.makeText(mActivity, "Video not ready. Please try again.", Toast.LENGTH_SHORT).show();
                loadRewardedAd();
            }
        });
    }

    @JavascriptInterface
    public void showInterstitialAd() {
        // Implementation for Interstitial loading/showing
    }
}
```

## 2. Activity Configuration
In your `MainActivity.java`:

```java
webView.getSettings().setJavaScriptEnabled(true);
webView.getSettings().setDomStorageEnabled(true); // REQUIRED for LocalStorage
webView.getSettings().setDatabaseEnabled(true);
webView.setWebChromeClient(new WebChromeClient());

// Attach the Bridge
webView.addJavascriptInterface(new WebAppInterface(this, webView), "AndroidAdInterface");

// Load the PWA URL
webView.loadUrl("https://your-app-url.com");
```

## 3. Play Store Compliance Checklist
1. **Ads Declaration:** "My app contains ads" -> YES.
2. **In-App Purchases:** "My app has digital purchases" -> YES.
3. **Data Safety:** Declare that no personal data is shared; app uses unique identifiers for ads only.
4. **Ratings:** Set to everyone (3+) as challenges are safe and family-friendly.
