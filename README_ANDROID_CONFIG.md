
# Android Studio Configuration Instructions

To compile the Android app, follow these steps in Android Studio:

1. **Create Project**: Start a new "Empty Views Activity" project.
2. **Package Name**: Ensure it is `com.mysterybox.challenge`.
3. **Files**: 
   - Copy `android-app/build.gradle` content to your app's `build.gradle`.
   - Copy `android-app/src/main/AndroidManifest.xml` content (Verify the AdMob App ID is correct).
   - Copy `android-app/src/main/java/com/mysterybox/challenge/MainActivity.kt` (Update `WEB_APP_URL` to your live domain).
   - Copy `android-app/src/main/res/layout/activity_main.xml`.
   - Copy `android-app/proguard-rules.pro`.
4. **Sync Gradle**: Click "Sync Now" in Android Studio.
5. **Theme**: Use `Theme.AppCompat.Light.NoActionBar` or create a matching style.
6. **Live URL**: Don't forget to replace the `WEB_APP_URL` placeholder in `MainActivity.kt` with your actual hosted PWA link.
7. **AdMob Note**: The IDs provided are your REAL production IDs. For testing on a physical device, add your device ID to AdMob's test device list or use the standard test IDs.
