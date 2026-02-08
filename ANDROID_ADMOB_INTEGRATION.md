
# AdMob Native Integration (Android Studio)

## 1. Add Dependencies
In `build.gradle` (Module: App):
```gradle
dependencies {
    implementation 'com.google.android.gms:play-services-ads:22.6.0'
}
```

## 2. Add App ID
In `AndroidManifest.xml`:
```xml
<meta-data
    android:name="com.google.android.gms.ads.APPLICATION_ID"
    android:value="ca-app-pub-XXXXXXXXXXXXXXXX~XXXXXXXXXX"/>
```

## 3. Create JavaScript Interface
Add this class to your Android project:

```java
public class WebAppInterface {
    Context mContext;
    WebView mWebView;
    RewardedAd mRewardedAd;

    WebAppInterface(Context c, WebView w) {
        mContext = c;
        mWebView = w;
        loadRewardedAd();
    }

    private void loadRewardedAd() {
        AdRequest adRequest = new AdRequest.Builder().build();
        RewardedAd.load(mContext, "ca-app-pub-3940256099942544/5224354917", // TEST ID
            adRequest, new RewardedAdLoadCallback() {
                @Override
                public void onAdLoaded(@NonNull RewardedAd ad) {
                    mRewardedAd = ad;
                }
            });
    }

    @JavascriptInterface
    public void showRewardedAd(final String rewardType) {
        ((Activity)mContext).runOnUiThread(() -> {
            if (mRewardedAd != null) {
                mRewardedAd.show((Activity)mContext, rewardItem -> {
                    // Reward the user!
                    mWebView.loadUrl("javascript:onAdRewardSuccess('" + rewardType + "')");
                    loadRewardedAd(); // Preload next one
                });
            } else {
                Toast.makeText(mContext, "Ad not ready yet.", Toast.LENGTH_SHORT).show();
                loadRewardedAd();
            }
        });
    }

    @JavascriptInterface
    public void showInterstitialAd() {
        // Implement InterstitialAd.load and show here
    }
}
```

## 4. Register Interface in Activity
In `MainActivity.java`:
```java
webView.addJavascriptInterface(new WebAppInterface(this, webView), "AndroidAdInterface");
```

## Play Store Compliance
1.  **Ads Declaration:** Set "My app contains ads" to YES in Google Play Console.
2.  **Target Audience:** If targeting kids under 13, you MUST use `setTagForChildDirectedTreatment(TAG_FOR_CHILD_DIRECTED_TREATMENT_TRUE)`.
3.  **Data Safety:** Mention you use AdMob which collects device identifiers for advertising.
