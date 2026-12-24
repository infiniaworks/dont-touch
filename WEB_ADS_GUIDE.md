# Website Ads Integration Guide (Desktop Rails, Mobile Bottom & Rewarded Continue)

Your site already has every ad slot and callback wired cleanly:
- **Desktop (`>= 900px` on `play.html`, `>= 1380px` on `index.html`)**: Left & right `160×600` side rails (`#adSlotLeft`, `#adSlotRight`)
- **Mobile web**: Slim `320×50` bottom banner (`#adSlotBottom`)
- **Game Over Revive**: **Watch Ad to Continue** button (`window.adBreak` hook for rewarded video — **no bonus points awarded**, revives your exact run once with a 2.4s shield)
- **Hidden automatically** inside the Android native app (`body.is-android-app`) and when a player buys **Buy a Coffee (`adsRemoved === true`)**

---

## Option A — Google AdSense + H5 Games Ads (`ca-pub-9045780182822407`)

Already wired:
- `index.html`: Exact AdSense verification / Auto Ads `<script>` tag in `<head>`
- `play.html`: Web-only AdSense loader + `adBreak` shim (automatically skipped inside offline Android APK & for Coffee ad-free users)
- `ads.txt`: Added at repo root with `pub-9045780182822407`

### Important `github.io` Gotcha (`ads.txt`)
Google AdSense crawls `ads.txt` at your **root domain**. For `infiniaworks.github.io/dont-touch/`, project paths can't serve root `ads.txt` directly. Pick one:
1. **Recommended:** Point a custom subdomain you own (e.g., **`donttouch.infiniaworks.id`**) to GitHub Pages (`CNAME` record → `infiniaworks.github.io`, set in **Repo → Settings → Pages → Custom domain**), so `https://donttouch.infiniaworks.id/ads.txt` resolves directly.
2. **Or:** Create a repo named `infiniaworks.github.io` and copy `ads.txt` into its root.

### Remaining Steps After AdSense Approval
1. In **AdSense → Ads → By ad unit**, create 3 Display units (`160×600` Left, `160×600` Right, and responsive `320×50` Mobile Bottom).
2. Replace `.web-ad-placeholder` inside `#adSlotLeft`, `#adSlotRight`, and `#adSlotBottom` in `play.html` (and `index.html` if desired) with each `<ins class="adsbygoogle">` snippet using `data-ad-client="ca-pub-9045780182822407"` and your real `data-ad-slot` IDs.
3. Once approved for **Google AdSense H5 Games Ads (Beta)**, set `window.DT_ENABLE_H5_REWARDED = true;` inside `play.html` so `requestContinueRun()` triggers live rewarded video ads!

---

## Option B — Fastest HTML5 Game Ad Networks (Easier While New)
If you want ads live while your domain is still new/low-traffic:
- **AppLixir** — Plug-and-play **rewarded video** widget for "Watch Ad to Continue".
- **Playgama Ad** — Single JS SDK aggregating multiple gaming ad demand partners (banners, interstitials, rewarded).
- **AdinPlay** — Built specifically for HTML5 games (sidebars, interstitials, rewarded).
- **Syndication Portals (CrazyGames, GameDistribution, Poki)** — Submit `play.html` + `src/` directly; they bring traffic and handle all rewarded/display ads with revenue sharing.
