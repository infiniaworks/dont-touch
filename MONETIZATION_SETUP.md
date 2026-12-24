# Google Play Monetization Setup (AdMob + Buy Me a Coffee)

**Don't Touch** already includes the complete in-game monetization UI and `AndroidBridge` hooks:
- **Between-run interstitial ads** only (every 3rd Game Over, **zero points awarded** for ads, never during gameplay).
- **One-time "Buy a Coffee · Remove Ads" purchase** (`remove_ads_coffee`, e.g., `$2.99`) with Restore Purchase button and persistent ad-free badge.
- In offline/debug builds, both hooks gracefully fall back to safe preview flows so you can test the entire UX right away without crashing or violating ad policies.

---

## 1. Enable Google AdMob (Interstitial Ads)
1. Create an **AdMob** account and register **Don't Touch** (Android).
2. Copy your **App ID** (`ca-app-pub-xxxxxxxxxxxxxxxx~yyyyyyyyyy`) and create an **Interstitial** Ad Unit (`ca-app-pub-xxxxxxxxxxxxxxxx/zzzzzzzzzz`).
3. Add the dependency to `android/app/build.gradle.kts`:
   ```kotlin
   implementation("com.google.android.gms:play-services-ads:23.6.0")
   ```
4. Add permissions and App ID to `android/app/src/main/AndroidManifest.xml`:
   ```xml
   <uses-permission android:name="android.permission.INTERNET" />
   <uses-permission android:name="com.google.android.gms.permission.AD_ID" />

   <application ...>
       <meta-data
           android:name="com.google.android.gms.ads.APPLICATION_ID"
           android:value="ca-app-pub-3940256099942544~3347511713" /> <!-- Replace with live App ID -->
   </application>
   ```
   *(Google's official test interstitial unit during development is `ca-app-pub-3940256099942544/1033173712`.)*
5. Initialize `MobileAds.initialize(this)` in `MainActivity.onCreate()`, preload an `InterstitialAd`, and trigger it inside `AndroidBridge.showInterstitialAd()`.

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
