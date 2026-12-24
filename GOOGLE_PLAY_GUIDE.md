# Publishing **Don't Touch** to Google Play

This project is already configured as a **Google Play–ready Android app** (`targetSdk = 36`, `minSdk = 24`, Kotlin + `WebViewAssetLoader`, zero permissions, offline-first, edge-to-edge portrait, adaptive launcher icon, native haptics, predictive back pause menu, and R8 resource shrinking).

## Project Structure
- `index.html`, `styles.css`, `src/` — Single source of truth for the game (automatically synced into the Android app on every build via Gradle's `syncWebAssets` task).
- `android/` — Android Studio / Gradle project producing `.apk` (for testing) and `.aab` (for Google Play).
- `store-assets/` — Ready-to-upload Play Console graphics:
  - `icon-512.png` (512 × 512 PNG app icon)
  - `feature-graphic-1024x500.png` (1024 × 500 PNG feature graphic)
- `privacy-policy.html` — Ready-to-host privacy policy page. Replace `REPLACE_WITH_YOUR_SUPPORT_EMAIL@example.com` and host it at a public HTTPS URL (e.g., GitHub Pages).

---

## 1. Set Your Package Name (Important!)
Before creating the app in Google Play Console, change `applicationId` in `android/app/build.gradle.kts` to your own unique reverse-domain ID (for example, `com.yourstudio.donttouch`). You cannot change it after your first upload.

Also update `versionCode` (increment by 1 on every upload) and `versionName` (e.g., `"1.0.1"`) for future updates.

---

## 2. Create Your Upload Keystore (One-Time)
Keep this file and its passwords backed up safely! Run from `c:\simple-game\`:

```powershell
& "C:\Program Files\Android\Android Studio\jbr\bin\keytool.exe" -genkey -v `
  -keystore "c:\simple-game\upload-keystore.jks" `
  -keyalg RSA -keysize 2048 -validity 10000 -alias upload
```

Then copy `android/keystore.properties.example` to `android/keystore.properties` and fill in your passwords:
```properties
storeFile=../upload-keystore.jks
storePassword=YOUR_STORE_PASSWORD
keyAlias=upload
keyPassword=YOUR_KEY_PASSWORD
```
> Never commit `upload-keystore.jks` or `keystore.properties` to Git (both are in `.gitignore`).

---

## 3. Build Signed Release App Bundle (`.aab`)
Open `c:\simple-game\android` in **Android Studio** and use **Build → Generate Signed App Bundle / APK → Android App Bundle**, OR run from PowerShell:

```powershell
$env:JAVA_HOME = "C:\Program Files\Android\Android Studio\jbr"
cd c:\simple-game\android
.\gradlew.bat bundleRelease
```

Your Google Play upload file will be at:
`android/app/build/outputs/bundle/release/app-release.aab`

For quick device testing, build the debug APK:
```powershell
.\gradlew.bat assembleDebug
```
Output: `android/app/build/outputs/apk/debug/app-debug.apk`

---

## 4. Google Play Console Checklist
1. **Create app**: Name `Don't Touch`, type **Game**, free.
2. **Privacy policy**: Host `privacy-policy.html` publicly (e.g. GitHub Pages) and paste the URL.
3. **Data safety**: Select **No** to data collection and **No** to data sharing (zero permissions, zero SDKs, zero ads).
4. **Ads**: Select **No, my app does not contain ads**.
5. **Content rating (IARC)**: Complete questionnaire (no violence, no user chat, no purchases → **Everyone / PEGI 3**).
6. **Target audience**: Safe for all ages (or 13+ if you prefer simpler family policy review).
7. **Store listing copy (suggested)**:
   - **Title (≤30 chars)**: `Don't Touch`
   - **Short description (≤80 chars)**: `Cute, simple arcade dodging! Guide your glowing orb and beat your best score.`
   - **Full description**:
     > Guide your cute glowing orb through a cozy pastel sky and dodge falling geometric shapes!
     >
     > Simple to play, tricky to master:
     > • Touch and drag anywhere to glide left and right
     > • +1 point for every second you survive
     > • +5 bonus points for passing golden Star Gates
     > • 5 smooth difficulty stages: Easy, Normal, Medium, Hard & Expert
     > • Instant one-tap restart & local personal best tracking
     > • Offline-friendly with no ads and no clutter
     >
     > How long can you survive without touching?
8. **Store graphics**:
   - App icon: `store-assets/icon-512.png`
   - Feature graphic: `store-assets/feature-graphic-1024x500.png`
   - Phone screenshots: Take 2–4 crisp portrait screenshots on your phone or the `Medium_Phone` Android emulator (Start screen, Easy/Normal gameplay, Golden Star Gate `+5`, Game Over card).
9. **Closed testing (new personal developer accounts)**: Google Play requires 12+ testers opted in for 14 days before opening production access.
10. **Play App Signing**: Upload `app-release.aab` and let Google Play manage the app signing key.
