# Website Ads Integration Guide (Desktop Rails, Mobile Bottom & Rewarded Continue)

Your site already has every ad slot and callback wired cleanly:
- **Desktop (`>= 900px` on `play.html`, `>= 1380px` on `index.html`)**: Left & right `160×600` side rails (`#adSlotLeft`, `#adSlotRight`)
- **Mobile web**: Slim `320×50` bottom banner (`#adSlotBottom`)
- **Game Over Revive**: **Watch Ad to Continue** button (`window.adBreak` hook for rewarded video — **no bonus points awarded**, revives your exact run once with a 2.4s shield)
- **Hidden automatically** inside the Android native app (`body.is-android-app`) and when a player buys **Buy a Coffee (`adsRemoved === true`)**

---

## Option A — Google AdSense + H5 Games Ads (Best Long-Term)

### Important `github.io` Gotcha (`ads.txt`)
Google AdSense crawls `ads.txt` at your **root domain**. For `infiniaworks.github.io/dont-touch/`, project paths can't serve root `ads.txt` directly. Pick one:
1. **Recommended:** Point a custom subdomain you own (e.g., **`donttouch.infiniaworks.id`**) to GitHub Pages (`CNAME` record → `infiniaworks.github.io`, set in **Repo → Settings → Pages → Custom domain**), and commit `ads.txt` at the root of this repo.
2. **Or:** Create a repo named `infiniaworks.github.io` and place `ads.txt` in its root.

### Steps
1. Sign up & get approved at [Google AdSense](https://www.google.com/adsense/).
2. Create an `ads.txt` file at your site root:
   ```
   google.com, pub-XXXXXXXXXXXXXXXX, DIRECT, f08c47fec0942fa0
   ```
3. Paste your AdSense script inside `<head>` of `play.html` and `index.html`:
   ```html
   <script async
     src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-XXXXXXXXXXXXXXXX"
     crossorigin="anonymous"></script>
   <script>
     window.adsbygoogle = window.adsbygoogle || [];
     window.adBreak = window.adConfig = function (o) { adsbygoogle.push(o); };
     adConfig({ preloadAdBreaks: 'on' });
   </script>
   ```
4. Replace the `.web-ad-placeholder` inside `#adSlotLeft`, `#adSlotRight`, and `#adSlotBottom` with your AdSense `<ins>` unit:
   ```html
   <ins class="adsbygoogle"
        style="display:block"
        data-ad-client="ca-pub-XXXXXXXXXXXXXXXX"
        data-ad-slot="YYYYYYYYYY"
        data-ad-format="auto"
        data-full-width-responsive="true"></ins>
   <script>(adsbygoogle = window.adsbygoogle || []).push({});</script>
   ```
5. Once approved for **Google AdSense H5 Games Ads (Beta)**, `requestContinueRun()` in `src/game.js` automatically detects `window.adBreak` and triggers a real **rewarded video continue ad**!

---

## Option B — Fastest HTML5 Game Ad Networks (Easier While New)
If you want ads live while your domain is still new/low-traffic:
- **AppLixir** — Plug-and-play **rewarded video** widget for "Watch Ad to Continue".
- **Playgama Ad** — Single JS SDK aggregating multiple gaming ad demand partners (banners, interstitials, rewarded).
- **AdinPlay** — Built specifically for HTML5 games (sidebars, interstitials, rewarded).
- **Syndication Portals (CrazyGames, GameDistribution, Poki)** — Submit `play.html` + `src/` directly; they bring traffic and handle all rewarded/display ads with revenue sharing.
