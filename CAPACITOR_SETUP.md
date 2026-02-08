
# Capacitor + AdMob Setup Guide

### 1. Install Dependencies
Run these commands in your project terminal:
```bash
npm install @capacitor/core @capacitor/cli @capacitor-community/admob
npx cap init
# App ID: com.mysterybox.challenge
# App Name: Mystery Box Challenge
```

### 2. Add Android Platform
```bash
npx cap add android
```

### 3. Update AndroidManifest.xml
Open `android/app/src/main/AndroidManifest.xml`. Inside the `<application>` tag, add:
```xml
<meta-data
    android:name="com.google.android.gms.ads.APPLICATION_ID"
    android:value="ca-app-pub-3940256099942544~3347511713"/> <!-- TEST ID -->
```

### 4. Build and Sync
Every time you change your React code:
```bash
# 1. Build your React app (e.g., npm run build)
# 2. Sync to Android
npx cap copy android
npx cap sync android
```

### 5. Switching to Live IDs
1. Create an app in [AdMob Console](https://admob.google.com).
2. Get your **App ID** and replace it in `capacitor.config.ts` and `AndroidManifest.xml`.
3. Create **Rewarded** and **Interstitial** ad units.
4. Replace the constants in `adService.ts` with your live Unit IDs.

### 6. Common Rejection Reasons
* **Lack of Privacy Policy**: You must include a URL to your privacy policy in the Play Store listing.
* **Child Directed Treatment**: If your challenges are for kids, you must flag this in AdMob settings.
* **Ad Placement**: Don't force users to watch an ad to see the *first* challenge. The "Daily Bonus" approach used here is highly compliant.
