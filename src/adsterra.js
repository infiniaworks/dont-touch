/* Don't Touch — Safe Isolated Adsterra Display Banner Loader
 * - Renders each ad inside its own <iframe srcdoc> so multiple `atOptions` banners
 *   on the same page NEVER collide and cannot hijack the parent page.
 * - Never loads inside the offline Android Play Store APK (window.AndroidBridge)
 *   or when the user has purchased Remove Ads (dont_touch_ads_removed_v1 === '1').
 * - Only injects banners whose container is actually visible at the current viewport size.
 */
(function () {
  var UNITS = {
    '320x50': {
      key: '063eb553deabf2141495964fee713eba',
      width: 320,
      height: 50,
      src: 'https://bauval.org/22/063eb553deabf2141495964fee713eba',
    },
    '468x60': {
      key: '0c510c5fcaa57b663cb608565124e125',
      width: 468,
      height: 60,
      src: 'https://bauval.org/22/0c510c5fcaa57b663cb608565124e125',
    },
    '728x90': {
      key: '24b773f87527b2d307411ba418a2d300',
      width: 728,
      height: 90,
      src: 'https://bauval.org/22/24b773f87527b2d307411ba418a2d300',
    },
  };

  function isBlocked() {
    if (window.AndroidBridge) return true;
    try {
      if (localStorage.getItem('dont_touch_ads_removed_v1') === '1') return true;
    } catch (_) {}
    if (document.documentElement.classList.contains('is-android-app')) return true;
    if (document.body && (document.body.classList.contains('is-android-app') || document.body.classList.contains('ads-removed'))) return true;
    return false;
  }

  function buildSrcDoc(u) {
    return (
      '<!DOCTYPE html><html><head><meta charset="utf-8" />' +
      '<style>html,body{margin:0;padding:0;overflow:hidden;background:transparent;display:flex;align-items:center;justify-content:center;width:' + u.width + 'px;height:' + u.height + 'px;}</style>' +
      '</head><body>' +
      '<script type="text/javascript">' +
      'atOptions = {' +
      "'key':'" + u.key + "'," +
      "'format':'iframe'," +
      "'height':" + u.height + ',' +
      "'width':" + u.width + ',' +
      "'params':{}" +
      '};' +
      '<\/script>' +
      '<script type="text/javascript" data-cfasync="false" src="' + u.src + '"><\/script>' +
      '</body></html>'
    );
  }

  function mountVisible() {
    if (isBlocked()) return;
    var slots = document.querySelectorAll('[data-adsterra]');
    for (var i = 0; i < slots.length; i += 1) {
      var el = slots[i];
      if (el.getAttribute('data-adsterra-loaded') === '1') continue;
      var unitId = el.getAttribute('data-adsterra');
      var u = UNITS[unitId];
      if (!u) continue;
      var rect = el.getBoundingClientRect();
      var visible = el.getClientRects().length > 0 && rect.width >= 100 && rect.height >= 30;
      if (!visible) continue;

      var iframe = document.createElement('iframe');
      iframe.width = String(u.width);
      iframe.height = String(u.height);
      iframe.style.width = u.width + 'px';
      iframe.style.height = u.height + 'px';
      iframe.style.border = '0';
      iframe.style.overflow = 'hidden';
      iframe.style.display = 'block';
      iframe.scrolling = 'no';
      iframe.loading = 'lazy';
      iframe.setAttribute('title', 'Advertisement');
      iframe.setAttribute('sandbox', 'allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox');
      iframe.srcdoc = buildSrcDoc(u);

      el.innerHTML = '';
      el.appendChild(iframe);
      el.setAttribute('data-adsterra-loaded', '1');
    }
  }

  var resizeTimer = null;
  window.addEventListener('resize', function () {
    if (resizeTimer) clearTimeout(resizeTimer);
    resizeTimer = setTimeout(mountVisible, 250);
  });

  if (document.readyState === 'complete') {
    mountVisible();
  } else {
    window.addEventListener('load', mountVisible);
  }
})();
