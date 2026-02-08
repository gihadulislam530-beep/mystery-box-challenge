
# Android Publication Guide (Mystery Box Challenge)

## RECOMMENDED: Trusted Web Activity (TWA)
TWA is the official way to package PWAs for Google Play. It provides the best performance and adheres to Play Store policies.

### 1. Setup Android Studio
1. Open Android Studio and create a new project with "No Activity".
2. Use the **Bubblewrap CLI** (recommended) to generate the TWA project:
   `npx @bubblewrap/cli init --manifest=https://your-url.com/pwa/manifest.json`

### 2. Digital Asset Links (MANDATORY)
To remove the URL bar in your app, you must prove ownership of the domain:
1. Generate a `SHA256` fingerprint from your Android signing key.
2. Create a file at `https://your-url.com/.well-known/assetlinks.json`.
3. Content example:
   ```json
   [{
     "relation": ["delegate_permission/common.handle_all_urls"],
     "target": {
       "namespace": "android_app",
       "package_name": "com.mysterybox.challenge",
       "sha256_cert_fingerprints": ["YOUR_SHA256_HERE"]
     }
   }]
   ```

### 3. Native Ad Implementation
To use real AdMob ads, you need a **JavaScript Bridge**.
In your Android `Activity`:
```java
webView.addJavascriptInterface(new Object() {
    @JavascriptInterface
    public void showRewardedAd() {
        runOnUiThread(() -> {
            // Load and show AdMob Rewarded Ad here
            // On completion, call back JS: webView.loadUrl("javascript:onAdSuccess()");
        });
    }
}, "AndroidAdInterface");
```

---

## ALTERNATIVE: WebView Wrapper
Easier to setup, but sometimes prone to stricter Play Store review.

1. Create a project with an "Empty Activity".
2. Add a `WebView` to your layout.
3. Enable JS and DOM storage:
   ```java
   WebSettings settings = webView.getSettings();
   settings.setJavaScriptEnabled(true);
   settings.setDomStorageEnabled(true);
   webView.loadUrl("https://your-url.com");
   ```
