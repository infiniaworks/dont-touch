# Google Play Monetization Setup (AdMob + Buy Me a Coffee)

**Don't Touch** already includes the complete in-game monetization UI and `AndroidBridge` hooks:
- **Between-run interstitial ads** only (every 3rd Game Over, **zero points awarded** for ads, never during gameplay).
- **One-time "Buy a Coffee · Remove Ads" purchase** (`remove_ads_coffee`, e.g., `$2.99`) with Restore Purchase button and persistent ad-free badge.
- In offline/debug builds, both hooks gracefully fall back to safe preview flows so you can test the entire UX right away without crashing or violating ad policies.

---

- **App ID (already wired in `AndroidManifest.xml`)**: `ca-app-pub-9045780182822407~5204943683` *(note the `~` — this is the App ID, not an Ad Unit ID!)*
- **SDK (already wired in `android/app/build.gradle.kts` & `MainActivity.kt`)**: `com.google.android.gms:play-services-ads:23.6.0`
- **Debug builds** automatically use Google's official **test Ad Unit IDs** so you can see real test ads right away without risking invalid traffic!

### Replace With Your Two Live Ad Unit IDs (with `/` instead of `~`)
In **AdMob → Apps → Don't Touch → Ad units**, create:
1. An **Interstitial** ad unit → `ca-app-pub-9045780182822407/XXXXXXXXXX`
2. A **Rewarded** ad unit (for *Watch Ad to Continue*) → `ca-app-pub-9045780182822407/YYYYYYYYYY`

Then pass them when building your release `.aab` (or add them to `android/gradle.properties`):
```properties
ADMOB_INTERSTITIAL_ID=ca-app-pub-9045780182822407/XXXXXXXXXX
ADMOB_REWARDED_ID=ca-app-pub-9045780182822407/YYYYYYYYYY
```

## 2. Enable Google Play Billing (`remove_ads_coffee`)
1. In **Google Play Console → Monetize → Products → In-app products**, create a one-time non-consumable product:
   - **Product ID**: `remove_ads_coffee`
   - **Name**: `Buy a Coffee (Remove Ads)`
   - **Price**: `$2.99` (or your preferred tier)
2. Add the dependency to `android/app/build.gradle.kts`:
   ```kotlin
   implementation("com.android.billingclient:billing-ktx:7.1.1")
   ```
3. In `MainActivity`, connect `BillingClient`, handle `PurchasesUpdatedListener`, acknowledge the purchase, store `ads_removed = true`, and call:
   ```kotlin
   webView.evaluateJavascript("window.__dontTouchSetAdsRemoved(true);", null)
   ```
   Wire `purchaseRemoveAds()` to launch the billing flow and return `true`, and `restorePurchases()` to query `ProductType.INAPP`.

## 3. Update Play Console Disclosures
Once live AdMob & Billing SDKs are added:
- **Ads**: Mark **Yes, my app contains ads**.
- **Data Safety**: Disclose AdMob device/advertising ID collection and crash/diagnostic data per Google's AdMob Data Safety guide.
- **Privacy Policy**: Update `privacy-policy.html` to mention Google AdMob and Google Play Billing before publishing.
