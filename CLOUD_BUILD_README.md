
# Cloud Build Configuration Guide

To build this app in the cloud (e.g., Codemagic), use the following settings.

## 1. Repository Files
Ensure these files/folders are uploaded to your GitHub repo:
- `android/` folder (The native project)
- `src/` (Your React source)
- `package.json`
- `capacitor.config.ts`
- `adService.ts`

## 2. Environment Variables
If you use a `.env` file for the Gemini API key, add it to your CI/CD Environment Variables as:
`API_KEY` = `your_gemini_api_key`

## 3. Build Scripts (Post-clone)
Run these commands in the build pipeline:
```bash
# Install dependencies
npm install

# Build web assets and sync to Android
npm run build:android

# Navigate to android folder and build APK
cd android && ./gradlew assembleRelease
```

## 4. Keystore (Cloud Signing)
1. Generate a keystore locally using `keytool`.
2. Upload the `.jks` file to your build provider.
3. Provide the password and alias in the build provider's "Code Signing" section.

## 5. AdMob Verification
Ensure the `AndroidManifest.xml` in `android/app/src/main/` contains:
`<meta-data android:name="com.google.android.gms.ads.APPLICATION_ID" android:value="ca-app-pub-4114538684115451~9073477876"/>`
