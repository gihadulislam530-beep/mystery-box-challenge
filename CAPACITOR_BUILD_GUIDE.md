
# Capacitor Android Build Guide

## 1. Setup Environment
Run these commands in your project root:
```bash
npm install @capacitor/core @capacitor/cli @capacitor-community/admob
npx cap init
# App Name: Mystery Box Challenge
# App ID: com.mysterybox.challenge

# Build your React app first (important!)
npm run build 

npx cap add android
```

## 2. Syncing Changes
Whenever you change your React/TS code:
```bash
npm run build
npx cap copy android
npx cap sync android
npx cap open android
```

## 3. Generating a Release AAB (Play Store)
In Android Studio:
1. Go to **Build > Generate Signed Bundle / APK**.
2. Select **Android App Bundle** (AAB).
3. **Key Store**: Create a new one. Save the `.jks` file and remember the password!
4. **Build Type**: Select `release`.
5. **Destination**: The output `.aab` file in `app/release/` is what you upload to the Play Console.

## 4. Troubleshooting AdMob
- **No Fill (Error 3)**: This is common for new apps. It means AdMob doesn't have an ad for you yet. Wait 24-48 hours after publishing.
- **App ID Missing**: Ensure `AndroidManifest.xml` has the `<meta-data>` tag inside `<application>`.
- **Test Ads**: Set `USE_TEST_ADS = true` in `adService.ts` to verify integration works without risking your AdMob account.
- **Privacy Policy**: Google Play requires a Privacy Policy URL if your app has ads. Use a free generator and host it on GitHub Pages or your domain.
