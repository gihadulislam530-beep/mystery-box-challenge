
import { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.mysterybox.challenge',
  appName: 'Mystery Box Challenge',
  webDir: 'dist',
  bundledWebRuntime: false,
  plugins: {
    AdMob: {
      initializeOnStartup: true
    }
  },
  android: {
    buildOptions: {
      keystorePath: 'release-key.jks',
      keystoreAlias: 'mysterybox',
    }
  }
};

export default config;
