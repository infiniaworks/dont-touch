# Don't Touch

A cute, simple hyper-casual portrait arcade game built for Web and Google Play (Android).

- **Live Download Homepage**: https://infiniaworks.github.io/dont-touch/
- **Play in Browser**: https://infiniaworks.github.io/dont-touch/play.html
- **Privacy Policy**: https://infiniaworks.github.io/dont-touch/privacy-policy.html
- **Direct APK (v1.1.0)**: `downloads/dont-touch.apk`

## Features
- Smooth touch-and-drag glowing orb controls with forgiving hitboxes and pastel sky transitions
- 5 progressive difficulty stages (`Easy`, `Normal`, `Medium`, `Hard`, `Expert`)
- Cute pastel monster obstacles (`Blob`, `Puffer`, `Candy Bat`, `Cyclops`) with animated alert, miss/sweat-drop, pout, and caught expressions
- Collectible power-ups: **Rainbow Star**, **Giant Ghost**, and **Sparkle Laser** (break obstacles for `+2` bonus points)
- Golden **Star Gates** (`+5` bonus points)
- Local **Leaderboard History** (`Top` & `Recent` tabs)
- Between-run ad slot hooks (**zero points awarded for ads**) & one-time **Buy a Coffee** ad-free option (see [`MONETIZATION_SETUP.md`](MONETIZATION_SETUP.md))
- Offline-first Android project (`targetSdk = 36`, `minSdk = 24`, R8 minified `.aab`, adaptive launcher icons, native haptics) — see [`GOOGLE_PLAY_GUIDE.md`](GOOGLE_PLAY_GUIDE.md)

## Local Development
Serve the project locally:
```bash
python -m http.server 8765
```
Build Android APK & Google Play App Bundle:
```powershell
cd android
.\gradlew.bat assembleDebug bundleRelease
```

## Contact
[InfiniaWorks](https://infiniaworks.id) — [contact@infiniaworks.id](mailto:contact@infiniaworks.id)
