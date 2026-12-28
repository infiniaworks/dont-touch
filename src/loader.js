/* Don't Touch — Unified Pip Icon Loader (Web + Android APK)
 * Shows a cute bouncing Pip game-icon animation for:
 *  - Initial page load (with bfcache pageshow cleanup & safety timeout)
 *  - Page transitions (index.html <-> play.html <-> privacy-policy.html)
 *  - Image loading (soft pastel shimmer + smooth fade-in via MutationObserver)
 *  - In-game screen/world changes, Cloud Save, Versus room joins & Leaderboards
 */
(function () {
  if (window.DT_Loader) return;

  var ICON_SRC = 'assets/pip-icon.png';
  var STYLE_ID = 'dtLoaderStyles';
  var OVERLAY_ID = 'dtLoaderOverlay';
  var activeCount = 0;
  var safetyTimer = null;
  var hideTimer = null;
  var overlayEl = null;
  var msgEl = null;
  var shownAt = 0;

  var CSS = [
    '.dt-loader-overlay{',
    '  position:fixed;inset:0;z-index:9999;',
    '  display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;',
    '  background:radial-gradient(circle at 50% 42%,rgba(255,248,242,0.95) 0%,rgba(246,238,255,0.96) 55%,rgba(232,230,255,0.97) 100%);',
    '  backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);',
    '  font-family:"Fredoka",ui-rounded,"Nunito","Segoe UI",system-ui,sans-serif;',
    '  color:#493b5c;',
    '  opacity:1;visibility:visible;',
    '  transition:opacity 0.24s ease,visibility 0.24s ease;',
    '  pointer-events:auto;',
    '}',
    '.dt-loader-overlay.is-hidden{opacity:0;visibility:hidden;pointer-events:none;}',
    '.dt-loader-stage{position:relative;width:118px;height:112px;display:flex;align-items:center;justify-content:center;}',
    '.dt-loader-ring{',
    '  position:absolute;width:78px;height:78px;border-radius:26px;',
    '  border:3px solid rgba(255,127,156,0.48);',
    '  animation:dtPipRing 1.25s ease-out infinite;',
    '}',
    '.dt-loader-ring.is-delay{animation-delay:0.62s;border-color:rgba(167,146,242,0.42);}',
    '.dt-loader-mascot{',
    '  position:relative;z-index:2;width:78px;height:78px;border-radius:22px;overflow:hidden;',
    '  border:3.5px solid #ffffff;',
    '  background:#fff3eb;',
    '  box-shadow:0 12px 28px rgba(240,96,132,0.28),0 2px 6px rgba(73,59,92,0.12);',
    '  transform-origin:50% 88%;',
    '  animation:dtPipHop 0.92s cubic-bezier(0.36,0.02,0.34,1) infinite;',
    '}',
    '.dt-loader-mascot img{width:100%;height:100%;object-fit:cover;display:block;}',
    '.dt-loader-shadow{',
    '  position:absolute;bottom:8px;width:54px;height:11px;border-radius:50%;',
    '  background:radial-gradient(ellipse at center,rgba(105,81,138,0.28) 0%,rgba(105,81,138,0) 74%);',
    '  animation:dtPipShadow 0.92s cubic-bezier(0.36,0.02,0.34,1) infinite;',
    '}',
    '.dt-loader-spark{position:absolute;font-size:15px;line-height:1;pointer-events:none;animation:dtPipSpark 1.3s ease-in-out infinite;}',
    '.dt-loader-spark.s1{top:6px;left:10px;color:#ffcf5c;animation-delay:0s;}',
    '.dt-loader-spark.s2{top:10px;right:8px;color:#ff7f9c;font-size:13px;animation-delay:0.35s;}',
    '.dt-loader-spark.s3{bottom:20px;right:12px;color:#7cc4fa;font-size:12px;animation-delay:0.7s;}',
    '.dt-loader-text{display:inline-flex;align-items:center;gap:6px;font-size:15px;font-weight:700;letter-spacing:0.02em;color:#493b5c;text-align:center;padding:0 20px;}',
    '.dt-loader-dots{display:inline-flex;gap:4px;margin-left:2px;}',
    '.dt-loader-dots i{width:6px;height:6px;border-radius:50%;background:#ff7f9c;display:inline-block;animation:dtPipDot 1s ease-in-out infinite;}',
    '.dt-loader-dots i:nth-child(2){background:#ffcf5c;animation-delay:0.16s;}',
    '.dt-loader-dots i:nth-child(3){background:#a792f2;animation-delay:0.32s;}',
    /* Inline compact Pip loader (Leaderboards, Cloud panels, etc.) */
    '.dt-loader-inline{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;padding:18px 12px;color:#817194;font-size:13px;font-weight:700;text-align:center;}',
    '.dt-loader-inline-icon{',
    '  width:38px;height:38px;border-radius:12px;overflow:hidden;border:2.5px solid #fff;',
    '  box-shadow:0 6px 16px rgba(240,96,132,0.22);',
    '  transform-origin:50% 88%;',
    '  animation:dtPipHop 0.9s cubic-bezier(0.36,0.02,0.34,1) infinite;',
    '}',
    '.dt-loader-inline-icon img{width:100%;height:100%;object-fit:cover;display:block;}',
    /* Soft pastel shimmer while content images load */
    'img.dt-img-loading{',
    '  background:linear-gradient(100deg,#fdeee7 25%,#fff9f5 48%,#f2ebff 72%,#fdeee7 100%);',
    '  background-size:220% 100%;',
    '  animation:dtImgShimmer 1.2s ease-in-out infinite;',
    '  color:transparent;',
    '}',
    'img.dt-img-ready{animation:dtImgFade 0.25s ease;}',
    '@keyframes dtPipHop{',
    '  0%,100%{transform:translateY(4px) scale(1.09,0.9);}',
    '  18%{transform:translateY(-2px) scale(0.95,1.06);}',
    '  46%{transform:translateY(-19px) scale(0.97,1.04) rotate(-3deg);}',
    '  72%{transform:translateY(-4px) scale(1.02,0.98) rotate(2deg);}',
    '  88%{transform:translateY(5px) scale(1.11,0.88);}',
    '}',
    '@keyframes dtPipShadow{',
    '  0%,100%{transform:scaleX(1.08);opacity:0.95;}',
    '  46%{transform:scaleX(0.62);opacity:0.35;}',
    '  88%{transform:scaleX(1.12);opacity:1;}',
    '}',
    '@keyframes dtPipRing{',
    '  0%{transform:scale(0.88);opacity:0.7;}',
    '  100%{transform:scale(1.52);opacity:0;}',
    '}',
    '@keyframes dtPipSpark{',
    '  0%,100%{transform:scale(0.7) translateY(0);opacity:0.35;}',
    '  50%{transform:scale(1.2) translateY(-5px);opacity:1;}',
    '}',
    '@keyframes dtPipDot{',
    '  0%,80%,100%{transform:translateY(0);opacity:0.5;}',
    '  40%{transform:translateY(-5px);opacity:1;}',
    '}',
    '@keyframes dtImgShimmer{0%{background-position:120% 0;}100%{background-position:-100% 0;}}',
    '@keyframes dtImgFade{from{opacity:0.55;}to{opacity:1;}}',
    '@media (prefers-reduced-motion:reduce){',
    '  .dt-loader-mascot,.dt-loader-inline-icon,.dt-loader-shadow,.dt-loader-ring,.dt-loader-spark,.dt-loader-dots i,img.dt-img-loading{animation:none !important;}',
    '}',
  ].join('');

  function injectStyles() {
    if (document.getElementById(STYLE_ID)) return;
    var s = document.createElement('style');
    s.id = STYLE_ID;
    s.textContent = CSS;
    (document.head || document.documentElement).appendChild(s);
  }

  function ensureOverlay() {
    injectStyles();
    if (overlayEl && document.body && document.body.contains(overlayEl)) return overlayEl;
    overlayEl = document.getElementById(OVERLAY_ID);
    if (!overlayEl) {
      overlayEl = document.createElement('div');
      overlayEl.id = OVERLAY_ID;
      overlayEl.className = 'dt-loader-overlay is-hidden';
      overlayEl.setAttribute('role', 'status');
      overlayEl.setAttribute('aria-live', 'polite');
      overlayEl.innerHTML =
        '<div class="dt-loader-stage" aria-hidden="true">' +
        '<span class="dt-loader-ring"></span>' +
        '<span class="dt-loader-ring is-delay"></span>' +
        '<span class="dt-loader-spark s1">✦</span>' +
        '<span class="dt-loader-spark s2">✦</span>' +
        '<span class="dt-loader-spark s3">✦</span>' +
        '<span class="dt-loader-shadow"></span>' +
        '<div class="dt-loader-mascot"><img src="' + ICON_SRC + '" alt="Don\'t Touch Cute" /></div>' +
        '</div>' +
        '<div class="dt-loader-text">' +
        '<span class="dt-loader-msg">Loading</span>' +
        '<span class="dt-loader-dots" aria-hidden="true"><i></i><i></i><i></i></span>' +
        '</div>';
      var parent = document.body || document.documentElement;
      parent.appendChild(overlayEl);
    }
    msgEl = overlayEl.querySelector('.dt-loader-msg');
    return overlayEl;
  }

  function clearTimers() {
    if (safetyTimer) { clearTimeout(safetyTimer); safetyTimer = null; }
    if (hideTimer) { clearTimeout(hideTimer); hideTimer = null; }
  }

  function show(message, opts) {
    var options = opts || {};
    var maxMs = typeof options.timeoutMs === 'number' ? options.timeoutMs : 8000;
    activeCount += 1;
    clearTimers();
    var el = ensureOverlay();
    if (msgEl) msgEl.textContent = message || 'Loading';
    shownAt = Date.now();
    el.classList.remove('is-hidden');
    // Safety net: never leave the user trapped if an external request hangs
    safetyTimer = setTimeout(function () {
      activeCount = 0;
      if (overlayEl) overlayEl.classList.add('is-hidden');
    }, maxMs);
  }

  function hide(force) {
    if (force) {
      activeCount = 0;
    } else {
      activeCount = Math.max(0, activeCount - 1);
    }
    if (activeCount > 0) return;
    if (safetyTimer) { clearTimeout(safetyTimer); safetyTimer = null; }
    if (!overlayEl) return;
    var elapsed = Date.now() - shownAt;
    var minShow = force ? 0 : Math.max(0, 180 - elapsed);
    if (hideTimer) clearTimeout(hideTimer);
    hideTimer = setTimeout(function () {
      hideTimer = null;
      if (activeCount === 0 && overlayEl) {
        overlayEl.classList.add('is-hidden');
      }
    }, minShow);
  }

  function pulse(message, durationMs) {
    var ms = typeof durationMs === 'number' ? durationMs : 280;
    show(message || 'Loading', { timeoutMs: Math.max(ms + 500, 1500) });
    setTimeout(function () {
      hide(true);
    }, ms);
  }

  function withTask(task, message) {
    show(message || 'Loading');
    var p = typeof task === 'function' ? task() : task;
    return Promise.resolve(p).then(
      function (val) { hide(); return val; },
      function (err) { hide(); throw err; }
    );
  }

  function escapeHtml(s) {
    return String(s || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function inline(message) {
    injectStyles();
    return (
      '<div class="dt-loader-inline" role="status" aria-live="polite">' +
      '<div class="dt-loader-inline-icon" aria-hidden="true">' +
      '<img src="' + ICON_SRC + '" alt="" />' +
      '</div>' +
      '<span>' + escapeHtml(message || 'Loading…') + '</span>' +
      '</div>'
    );
  }

  // ---- Soft image-loading shimmer for every <img> across web & app ----
  function decorateImg(img) {
    if (!img || img.tagName !== 'IMG') return;
    if (img.getAttribute('data-dt-watched') === '1') return;
    if (img.closest && img.closest('#' + OVERLAY_ID)) return;
    if (img.closest && img.closest('.dt-loader-inline')) return;
    img.setAttribute('data-dt-watched', '1');
    if (img.complete) return;
    img.classList.add('dt-img-loading');
    var done = function () {
      img.classList.remove('dt-img-loading');
      img.classList.add('dt-img-ready');
      setTimeout(function () { img.classList.remove('dt-img-ready'); }, 300);
    };
    img.addEventListener('load', done, { once: true });
    img.addEventListener('error', function () { img.classList.remove('dt-img-loading'); }, { once: true });
  }

  function watchImages(root) {
    var scope = root || document;
    var imgs = scope.querySelectorAll ? scope.querySelectorAll('img') : [];
    for (var i = 0; i < imgs.length; i += 1) decorateImg(imgs[i]);
  }

  function bindNavTransitions() {
    document.addEventListener('click', function (e) {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      var a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
      if (!a) return;
      if (a.hasAttribute('download')) return;
      var target = a.getAttribute('target');
      if (target && target !== '_self') return;
      var rawHref = a.getAttribute('href') || '';
      if (!rawHref || rawHref.charAt(0) === '#' || rawHref.indexOf('mailto:') === 0 || rawHref.indexOf('tel:') === 0 || rawHref.indexOf('javascript:') === 0) return;
      try {
        var nextUrl = new URL(a.href, window.location.href);
        if (nextUrl.origin !== window.location.origin) return;
        if (nextUrl.pathname === window.location.pathname && nextUrl.search === window.location.search) return;
        var label = nextUrl.pathname.indexOf('play') !== -1
          ? 'Launching Don\'t Touch Cute'
          : nextUrl.pathname.indexOf('privacy') !== -1
            ? 'Opening Privacy Policy'
            : 'Heading Home';
        show(label, { timeoutMs: 4000 });
      } catch (_) {}
    }, true);
  }

  function boot() {
    injectStyles();
    watchImages(document);
    bindNavTransitions();

    // Subtle splash on initial page load (fades cleanly once DOM/load settles)
    show('Loading Don\'t Touch Cute', { timeoutMs: 1400 });
    var dismissInitial = function () { hide(true); };
    if (document.readyState === 'complete') {
      setTimeout(dismissInitial, 220);
    } else {
      window.addEventListener('load', function () { setTimeout(dismissInitial, 160); }, { once: true });
      setTimeout(dismissInitial, 1100);
    }

    // Never stay stuck after browser Back/Forward bfcache restore
    window.addEventListener('pageshow', function (e) {
      if (e.persisted) hide(true);
    });

    // Observe newly injected images (Wardrobe, Coin Shop, Leaderboard, Story cards)
    if (typeof MutationObserver === 'function' && document.body) {
      var obs = new MutationObserver(function (muts) {
        for (var i = 0; i < muts.length; i += 1) {
          var nodes = muts[i].addedNodes;
          for (var j = 0; j < nodes.length; j += 1) {
            var n = nodes[j];
            if (!n || n.nodeType !== 1) continue;
            if (n.tagName === 'IMG') decorateImg(n);
            else if (n.querySelectorAll) watchImages(n);
          }
        }
      });
      obs.observe(document.body, { childList: true, subtree: true });
    }
  }

  window.DT_Loader = {
    show: show,
    hide: hide,
    pulse: pulse,
    withTask: withTask,
    inline: inline,
    watchImages: watchImages,
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot, { once: true });
  } else {
    boot();
  }
})();
