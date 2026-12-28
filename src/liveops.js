/* Remote Live-Ops Content & Update Checker (Google Play Policy-Safe JSON Config) */
(function () {
  const REMOTE_URL = 'https://donttouch.infiniaworks.id/live-content.json';
  const CACHE_KEY = 'dont_touch_live_content_cache_v1';
  const SEEN_NOTIF_KEY = 'dont_touch_live_seen_notifs_v1';
  const CLAIMED_KEY = 'dont_touch_live_claimed_v1';
  const DISMISSED_UPDATE_KEY = 'dont_touch_update_dismissed_v1';
  const SNOOZE_MS = 24 * 60 * 60 * 1000;

  let cachedData = null;

  function loadJson(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (_) {
      return fallback;
    }
  }

  function saveJson(key, val) {
    try { localStorage.setItem(key, JSON.stringify(val)); } catch (_) {}
  }

  function applyCostumeOverrides(data) {
    if (!data || !data.costumeOverrides || !window.DT_Wardrobe) return;
    const overrides = data.costumeOverrides;
    const items = window.DT_Wardrobe.WARDROBE_ITEMS;
    if (!Array.isArray(items)) return;
    items.forEach((item) => {
      const ov = overrides[item.id];
      if (!ov || typeof ov !== 'object') return;
      if (typeof ov.price === 'number' && ov.price >= 0) item.price = Math.floor(ov.price);
      if (typeof ov.tier === 'string' && ov.tier) item.tier = ov.tier;
      if (typeof ov.name === 'string' && ov.name) item.name = ov.name;
      if (typeof ov.icon === 'string' && ov.icon) item.icon = ov.icon;
      if (typeof ov.event === 'string') item.event = ov.event;
    });
  }

  function getActiveLiveEvents(data) {
    const src = data || cachedData;
    if (!src || !Array.isArray(src.liveEvents)) return [];
    const now = Date.now();
    return src.liveEvents.filter((ev) => {
      if (!ev || !ev.id || !ev.enabled) return false;
      if (ev.startsAt && Date.parse(ev.startsAt) > now) return false;
      if (ev.endsAt && Date.parse(ev.endsAt) < now) return false;
      return true;
    });
  }

  function getSeenNotifs() {
    const arr = loadJson(SEEN_NOTIF_KEY, []);
    return new Set(Array.isArray(arr) ? arr : []);
  }

  function markAllLiveNotifsSeen() {
    const seen = getSeenNotifs();
    getActiveLiveEvents().forEach((ev) => {
      seen.add(String(ev.notifId || ev.id));
    });
    saveJson(SEEN_NOTIF_KEY, Array.from(seen).slice(-50));
  }

  function hasUnreadLiveEvents() {
    const seen = getSeenNotifs();
    return getActiveLiveEvents().some((ev) => !seen.has(String(ev.notifId || ev.id)));
  }

  function isEventClaimed(eventId) {
    const arr = loadJson(CLAIMED_KEY, []);
    return Array.isArray(arr) && arr.includes(String(eventId));
  }

  function markEventClaimed(eventId) {
    const arr = loadJson(CLAIMED_KEY, []);
    const set = new Set(Array.isArray(arr) ? arr : []);
    set.add(String(eventId));
    saveJson(CLAIMED_KEY, Array.from(set).slice(-80));
  }

  function getInstalledVersionCode() {
    try {
      if (window.AndroidBridge && typeof window.AndroidBridge.getAppVersionCode === 'function') {
        const v = Number(window.AndroidBridge.getAppVersionCode());
        if (Number.isFinite(v) && v > 0) return v;
      }
    } catch (_) {}
    return 0;
  }

  function getInstalledVersionName() {
    try {
      if (window.AndroidBridge && typeof window.AndroidBridge.getAppVersionName === 'function') {
        const v = String(window.AndroidBridge.getAppVersionName() || '').trim();
        if (v) return v;
      }
    } catch (_) {}
    return '';
  }

  function isUpdateSnoozed(versionCode) {
    const info = loadJson(DISMISSED_UPDATE_KEY, null);
    if (!info || Number(info.versionCode) !== Number(versionCode)) return false;
    return (Date.now() - (Number(info.ts) || 0)) < SNOOZE_MS;
  }

  function snoozeUpdate(versionCode) {
    saveJson(DISMISSED_UPDATE_KEY, { versionCode: Number(versionCode) || 0, ts: Date.now() });
  }

  async function fetchLiveContent() {
    // Immediately apply last cached live-ops data so startup stays instant & offline-safe
    const local = loadJson(CACHE_KEY, null);
    if (local) {
      cachedData = local;
      applyCostumeOverrides(local);
    }

    try {
      const url = `${REMOTE_URL}?t=${Date.now()}`;
      const res = await fetch(url, { cache: 'no-store' });
      if (!res.ok) return cachedData;
      const fresh = await res.json();
      if (fresh && typeof fresh === 'object') {
        cachedData = fresh;
        saveJson(CACHE_KEY, fresh);
        applyCostumeOverrides(fresh);
      }
    } catch (_) {
      // Offline or blocked — quietly keep cached/default data
    }
    return cachedData;
  }

  function checkRemoteVersion(data) {
    const src = data || cachedData;
    const installedCode = getInstalledVersionCode();
    if (!src || !src.version || !installedCode) return null;
    const v = src.version;
    const latestCode = Number(v.latestVersionCode) || 0;
    const minCode = Number(v.minSupportedVersionCode) || 0;
    if (latestCode <= installedCode) return null;
    const forced = Boolean(v.forceUpdate) || (minCode > 0 && installedCode < minCode);
    if (!forced && isUpdateSnoozed(latestCode)) return null;
    return {
      source: 'remote',
      availableVersionCode: latestCode,
      versionName: String(v.latestVersionName || `Build ${latestCode}`),
      title: String(v.title || 'New Update Available!'),
      notes: String(v.notes || "A fresh version of Don't Touch Cute is ready with new features & fixes!"),
      playStoreUrl: String(v.playStoreUrl || 'https://play.google.com/store/apps/details?id=id.infiniaworks.donttouch'),
      apkUrl: String(v.apkUrl || 'https://donttouch.infiniaworks.id/downloads/dont-touch.apk'),
      forceUpdate: forced,
    };
  }

  window.DT_LiveOps = {
    REMOTE_URL,
    fetchLiveContent,
    getActiveLiveEvents,
    hasUnreadLiveEvents,
    markAllLiveNotifsSeen,
    isEventClaimed,
    markEventClaimed,
    getInstalledVersionCode,
    getInstalledVersionName,
    checkRemoteVersion,
    isUpdateSnoozed,
    snoozeUpdate,
    getCachedData: () => cachedData,
  };
})();
