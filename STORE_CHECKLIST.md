
# Play Store Final Checklist

### 1. Assets
- [ ] **App Icon:** 512x512 PNG (32-bit with alpha).
- [ ] **Feature Graphic:** 1024x500 PNG/JPG.
- [ ] **Screenshots:** At least 4 (Phone, 7-inch tablet, 10-inch tablet).
- [ ] **Store Listing:** Copy English/Bangla descriptions from the provided documentation.

### 2. Compliance & Settings
- [ ] **Content Rating:** Safe for all ages (PEGI 3 / ESRB Everyone). No violence, gambling, or adult content.
- [ ] **Ads Declaration:** Select "Yes, my app contains ads".
- [ ] **Data Safety:** 
    - Declare that you do NOT collect personal data.
    - Declare that data is stored locally.
- [ ] **Privacy Policy:** Use the generated HTML link/text in the Play Console.

### 3. Monetization Policies
- [ ] Ensure "Rewarded Ads" are only triggered by user action (never forced).
- [ ] Ensure no real-money earning claims are made.
- [ ] Frequency capping for Interstitials (already handled in App.tsx: 1 per day).
