
# Launch & Growth Strategy

### Phase 1: Soft Launch (Days 1-7)
- Deploy PWA to a test group.
- Monitor LocalStorage usage and retention.
- Verify that users are using the "Share" feature.
- **Goal:** Bug-free core experience.

### Phase 2: Monetization Rollout (Days 8-14)
- Upload APK/AAB to Play Store "Internal Testing" track.
- Verify AdMob Native Bridge (Rewarded/Interstitial).
- Check if users are using "Streak Protection".
- **Goal:** Confirm Ad implementation is non-intrusive.

### Phase 3: Global Launch (Days 15+)
- Promote via social media using the share text: "Try the #MysteryBoxChallenge".
- Monitor "Best Streak" stats to identify power users.
- Review "Badges" unlock rates.

### Phase 4: Content Update (Monthly)
- Add 20-30 new challenges to `challenges.ts`.
- Update PWA Service Worker `CACHE_NAME` to force refresh new content for users.
