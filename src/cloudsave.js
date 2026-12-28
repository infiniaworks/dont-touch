/* Don't Touch — Cloud Journey Save (Google Firebase Firestore REST, zero dependencies)
 * Saves & restores each player's full journey (best score, leaderboard history, all 11 worlds,
 * checkpoints, unlocked stories, coins, costumes, equipped look, and ad-free status) using a
 * simple username + salted PBKDF2-SHA256 password hash. Plaintext passwords are NEVER stored.
 *
 * Setup & Firestore Security Rules: see CLOUD_SAVE_SETUP.md
 */
(function () {
  const DEFAULT_CONFIG = {
    projectId: 'donttouch-game',
    apiKey: '',
    collection: 'player_saves',
    resetEndpoint: 'https://www.infiniaworks.id/api/donttouch-reset',
    // Google OAuth 2.0 Web Client ID (public identifier for Web GIS & Android Credential Manager)
    googleWebClientId: '552531273232-02a52frh1bkqbcpnk34rsp6hprspbknl.apps.googleusercontent.com',
  };

  const SESSION_KEY = 'dont_touch_cloud_session_v1';
  const PBKDF2_ITERATIONS = 60000;

  function getConfig() {
    const override = window.DT_CLOUDSAVE_CONFIG || window.DT_LEADERBOARD_CONFIG || {};
    return {
      projectId: String(override.projectId || DEFAULT_CONFIG.projectId).trim(),
      apiKey: String(override.apiKey || DEFAULT_CONFIG.apiKey).trim(),
      collection: String(override.collection || DEFAULT_CONFIG.collection).trim(),
    };
  }

  function isConfigured() {
    const cfg = getConfig();
    return Boolean(cfg.projectId && /^[a-z0-9-]+$/i.test(cfg.projectId));
  }

  function keyQuery(cfg) {
    return cfg.apiKey ? `?key=${encodeURIComponent(cfg.apiKey)}` : '';
  }

  function normalizeUsername(raw) {
    return String(raw || '')
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9._-]/g, '')
      .slice(0, 20);
  }

  function displayUsername(raw) {
    return String(raw || '')
      .trim()
      .replace(/[^a-zA-Z0-9._-]/g, '')
      .slice(0, 20);
  }

  function validateCredentials(usernameRaw, passwordRaw) {
    const display = displayUsername(usernameRaw);
    const key = normalizeUsername(usernameRaw);
    const password = String(passwordRaw || '');
    if (key.length < 3) {
      throw new Error('Username must be 3–20 letters or numbers.');
    }
    if (!/^[a-z0-9][a-z0-9._-]{1,18}[a-z0-9]$/.test(key)) {
      throw new Error('Use letters, numbers, dots, _ or - only.');
    }
    if (password.length < 4) {
      throw new Error('Password must be at least 4 characters.');
    }
    if (password.length > 64) {
      throw new Error('Password must be 64 characters or less.');
    }
    return { key, display, password };
  }

  function bytesToHex(bytes) {
    return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
  }

  function hexToBytes(hex) {
    const clean = String(hex || '').replace(/[^0-9a-f]/gi, '');
    const out = new Uint8Array(Math.floor(clean.length / 2));
    for (let i = 0; i < out.length; i += 1) {
      out[i] = parseInt(clean.slice(i * 2, i * 2 + 2), 16);
    }
    return out;
  }

  function randomSaltHex() {
    const bytes = new Uint8Array(16);
    if (window.crypto && typeof window.crypto.getRandomValues === 'function') {
      window.crypto.getRandomValues(bytes);
    } else {
      for (let i = 0; i < bytes.length; i += 1) bytes[i] = Math.floor(Math.random() * 256);
    }
    return bytesToHex(bytes);
  }

  // Fallback non-WebCrypto salted iterative mixer (only used if insecure LAN HTTP lacks crypto.subtle)
  function fallbackHash(text, saltHex) {
    let h1 = 0xdeadbeef ^ saltHex.length;
    let h2 = 0x41c6ce57 ^ text.length;
    const combined = `${saltHex}:dt:${text}:${saltHex}`;
    for (let round = 0; round < 512; round += 1) {
      for (let i = 0; i < combined.length; i += 1) {
        const ch = combined.charCodeAt(i);
        h1 = Math.imul(h1 ^ ch ^ round, 2654435761);
        h2 = Math.imul(h2 ^ ch ^ (round << 1), 1597334677);
      }
    }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    return `fb_${(h2 >>> 0).toString(16).padStart(8, '0')}${(h1 >>> 0).toString(16).padStart(8, '0')}`;
  }

  async function hashPassword(password, saltHex) {
    if (window.crypto && window.crypto.subtle && typeof TextEncoder !== 'undefined') {
      try {
        const enc = new TextEncoder();
        const keyMaterial = await window.crypto.subtle.importKey(
          'raw',
          enc.encode(password),
          { name: 'PBKDF2' },
          false,
          ['deriveBits']
        );
        const bits = await window.crypto.subtle.deriveBits(
          {
            name: 'PBKDF2',
            salt: hexToBytes(saltHex),
            iterations: PBKDF2_ITERATIONS,
            hash: 'SHA-256',
          },
          keyMaterial,
          256
        );
        return `pbkdf2_${bytesToHex(new Uint8Array(bits))}`;
      } catch (_) {}
    }
    return fallbackHash(password, saltHex);
  }

  function constantTimeEqual(a, b) {
    const sa = String(a || '');
    const sb = String(b || '');
    if (sa.length !== sb.length) return false;
    let diff = 0;
    for (let i = 0; i < sa.length; i += 1) {
      diff |= sa.charCodeAt(i) ^ sb.charCodeAt(i);
    }
    return diff === 0;
  }

  function docUrl(usernameKey) {
    const cfg = getConfig();
    return `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(cfg.projectId)}/databases/(default)/documents/${encodeURIComponent(cfg.collection)}/${encodeURIComponent(usernameKey)}${keyQuery(cfg)}`;
  }

  function readField(fields, name, fallback) {
    if (!fields || !fields[name]) return fallback;
    const f = fields[name];
    if ('stringValue' in f) return f.stringValue;
    if ('integerValue' in f) return Number(f.integerValue);
    if ('doubleValue' in f) return Number(f.doubleValue);
    if ('booleanValue' in f) return Boolean(f.booleanValue);
    if ('timestampValue' in f) return f.timestampValue;
    return fallback;
  }

  function parseDoc(doc) {
    if (!doc || !doc.fields) return null;
    const f = doc.fields;
    let journey = {};
    try {
      const raw = readField(f, 'journeyJson', '{}');
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') journey = parsed;
    } catch (_) {
      journey = {};
    }
    return {
      usernameKey: String(readField(f, 'usernameKey', '')),
      displayName: String(readField(f, 'displayName', '')),
      salt: String(readField(f, 'salt', '')),
      passwordHash: String(readField(f, 'passwordHash', '')),
      bestScore: Number(readField(f, 'bestScore', 0)) || 0,
      maxLevel: Number(readField(f, 'maxLevel', 0)) || 0,
      coins: Number(readField(f, 'coins', 0)) || 0,
      updatedAt: String(readField(f, 'updatedAt', '')),
      journey,
    };
  }

  function loadSession() {
    try {
      const raw = localStorage.getItem(SESSION_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (parsed && parsed.usernameKey && parsed.passwordHash && parsed.salt) {
        return parsed;
      }
      return null;
    } catch (_) {
      return null;
    }
  }

  function saveSession(session) {
    try {
      if (!session) {
        localStorage.removeItem(SESSION_KEY);
      } else {
        localStorage.setItem(SESSION_KEY, JSON.stringify({
          usernameKey: session.usernameKey,
          displayName: session.displayName || session.usernameKey,
          salt: session.salt,
          passwordHash: session.passwordHash,
          lastSyncAt: session.lastSyncAt || new Date().toISOString(),
        }));
      }
    } catch (_) {}
  }

  function formatFirestoreError(status) {
    if (status === 403) {
      return 'Cloud Save rules need publishing in Firebase (HTTP 403).';
    }
    if (status === 404) {
      return 'Account not found.';
    }
    if (status === 429) {
      return 'Too many requests. Please wait a moment.';
    }
    return `Could not reach Cloud Save (HTTP ${status}).`;
  }

  async function fetchAccount(usernameKey) {
    const res = await fetch(docUrl(usernameKey), { method: 'GET' });
    if (res.status === 404) return null;
    if (!res.ok) throw new Error(formatFirestoreError(res.status));
    const doc = await res.json();
    return parseDoc(doc);
  }

  function buildPayload({ usernameKey, displayName, salt, passwordHash, journey }) {
    const safeJourney = journey && typeof journey === 'object' ? journey : {};
    const journeyJson = JSON.stringify(safeJourney);
    if (journeyJson.length > 60000) {
      // Trim history if ever unexpectedly huge so Firestore doc stays lightweight
      safeJourney.history = Array.isArray(safeJourney.history) ? safeJourney.history.slice(0, 12) : [];
    }
    const finalJson = JSON.stringify(safeJourney).slice(0, 65000);
    const nowIso = new Date().toISOString();
    return {
      fields: {
        usernameKey: { stringValue: usernameKey },
        displayName: { stringValue: displayName || usernameKey },
        salt: { stringValue: salt },
        passwordHash: { stringValue: passwordHash },
        bestScore: { integerValue: String(Math.max(0, Math.floor(Number(safeJourney.bestScore) || 0))) },
        maxLevel: { integerValue: String(Math.max(0, Math.floor(Number(safeJourney.maxLevelOverall) || Number(safeJourney.maxReachedLevel) || 0))) },
        coins: { integerValue: String(Math.max(0, Math.floor(Number(safeJourney.coins) || 0))) },
        updatedAt: { timestampValue: nowIso },
        journeyJson: { stringValue: finalJson },
      },
    };
  }

  async function writeAccount(session, journey, isCreate) {
    const payload = buildPayload({
      usernameKey: session.usernameKey,
      displayName: session.displayName,
      salt: session.salt,
      passwordHash: session.passwordHash,
      journey,
    });
    const url = isCreate ? `${docUrl(session.usernameKey)}${keyQuery(getConfig()) ? '&' : '?'}currentDocument.exists=false` : docUrl(session.usernameKey);
    const res = await fetch(url, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (isCreate && res.status === 412) {
      throw new Error('That username is already taken. Try logging in!');
    }
    if (!res.ok) throw new Error(formatFirestoreError(res.status));
    const doc = await res.json();
    return parseDoc(doc);
  }

  function mergeJourney(localJ, cloudJ, options) {
    const opts = options || {};
    const l = localJ && typeof localJ === 'object' ? localJ : {};
    const c = cloudJ && typeof cloudJ === 'object' ? cloudJ : {};

    // Merge world progress (all 11 worlds) keeping highest checkpoint & max reached level
    const worldProgress = {};
    const lwp = l.worldProgress && typeof l.worldProgress === 'object' ? l.worldProgress : {};
    const cwp = c.worldProgress && typeof c.worldProgress === 'object' ? c.worldProgress : {};
    const allWorldKeys = new Set([...Object.keys(lwp), ...Object.keys(cwp)]);
    allWorldKeys.forEach((wk) => {
      const a = lwp[wk] || {};
      const b = cwp[wk] || {};
      const checkpoint = Math.max(Number(a.checkpoint) || 0, Number(b.checkpoint) || 0);
      const max = Math.max(checkpoint, Number(a.max) || 0, Number(b.max) || 0);
      const preferredSelected = opts.preferCloud ? (Number(b.selected) ?? Number(a.selected) ?? checkpoint) : (Number(a.selected) ?? Number(b.selected) ?? checkpoint);
      worldProgress[wk] = {
        checkpoint,
        max,
        selected: Math.max(0, Math.min(max, Number(preferredSelected) || 0)),
      };
    });

    // Union owned costumes so players never lose an unlocked item
    const ownedSet = new Set([
      'col_pink',
      'col_sky',
      'col_mint',
      'col_lemon',
      'col_lavender',
      'hat_none',
      'outfit_none',
      'eyes_classic',
      ...(Array.isArray(l.ownedCostumes) ? l.ownedCostumes : []),
      ...(Array.isArray(c.ownedCostumes) ? c.ownedCostumes : []),
    ]);

    // Merge run history deduplicated by timestamp + score
    const seenRuns = new Set();
    const history = [];
    const combinedRuns = [
      ...(Array.isArray(l.history) ? l.history : []),
      ...(Array.isArray(c.history) ? c.history : []),
    ];
    combinedRuns.forEach((item) => {
      if (!item || typeof item !== 'object') return;
      const key = `${Math.floor(Number(item.ts) || 0)}:${Math.floor(Number(item.score) || 0)}`;
      if (seenRuns.has(key)) return;
      seenRuns.add(key);
      history.push(item);
    });
    history.sort((a, b) => (Number(b.ts) || 0) - (Number(a.ts) || 0));

    const checkpointLevel = Math.max(Number(l.checkpointLevel) || 0, Number(c.checkpointLevel) || 0);
    const maxReachedLevel = Math.max(checkpointLevel, Number(l.maxReachedLevel) || 0, Number(c.maxReachedLevel) || 0);
    const selectedStartLevel = Math.max(
      0,
      Math.min(
        maxReachedLevel,
        opts.preferCloud ? (Number(c.selectedStartLevel) || checkpointLevel) : (Number(l.selectedStartLevel) || checkpointLevel)
      )
    );

    const maxLevelOverall = Math.max(
      maxReachedLevel,
      ...Object.values(worldProgress).map((w) => Number(w.max) || 0)
    );

    const coins = opts.preserveMaxCoins
      ? Math.max(Number(l.coins) || 0, Number(c.coins) || 0)
      : Math.max(0, Math.floor(Number(l.coins) ?? Number(c.coins) ?? 50));

    const friends = Array.from(new Set([
      ...(Array.isArray(l.friends) ? l.friends : []),
      ...(Array.isArray(c.friends) ? c.friends : []),
    ])).filter((u) => typeof u === 'string' && u.length >= 3).slice(0, 20);

    return {
      bestScore: Math.max(Number(l.bestScore) || 0, Number(c.bestScore) || 0),
      checkpointLevel,
      maxReachedLevel,
      selectedStartLevel,
      maxLevelOverall,
      worldIndex: opts.preferCloud ? (Number(c.worldIndex) || 0) : (Number(l.worldIndex) || 0),
      worldProgress,
      storySeen: Boolean(l.storySeen || c.storySeen),
      endingSeen: Boolean(l.endingSeen || c.endingSeen),
      coins,
      ownedCostumes: Array.from(ownedSet),
      equippedCostume: opts.preferCloud && c.equippedCostume
        ? { ...c.equippedCostume }
        : (l.equippedCostume ? { ...l.equippedCostume } : (c.equippedCostume ? { ...c.equippedCostume } : null)),
      adsRemoved: Boolean(l.adsRemoved || c.adsRemoved),
      nickname: (opts.preferCloud ? (c.nickname || l.nickname) : (l.nickname || c.nickname)) || '',
      email: String((opts.preferCloud ? (c.email || l.email) : (l.email || c.email)) || '').trim().toLowerCase().slice(0, 120),
      selectedMusic: String((opts.preferCloud ? (c.selectedMusic || l.selectedMusic) : (l.selectedMusic || c.selectedMusic)) || 'auto'),
      friends,
      history: history.slice(0, 30),
    };
  }

  async function checkEmailAvailable(emailRaw, ignoreUsernameKey) {
    const cleanEmail = String(emailRaw || '').trim().toLowerCase();
    if (!cleanEmail) return true;
    const cfg = getConfig();
    const excludeKey = normalizeUsername(ignoreUsernameKey || '');
    // Scan player_saves directly so 1-email-per-username works everywhere even offline from API!
    let pageToken = '';
    for (let page = 0; page < 8; page += 1) {
      const url = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(cfg.projectId)}/databases/(default)/documents/${encodeURIComponent(cfg.collection)}?pageSize=300${pageToken ? `&pageToken=${encodeURIComponent(pageToken)}` : ''}`;
      const res = await fetch(url);
      if (!res.ok) return true;
      const data = await res.json();
      const docs = Array.isArray(data && data.documents) ? data.documents : [];
      for (let i = 0; i < docs.length; i += 1) {
        const f = docs[i] && docs[i].fields;
        if (!f) continue;
        const uKey = normalizeUsername(readField(f, 'usernameKey', ''));
        if (excludeKey && uKey === excludeKey) continue;
        try {
          const j = JSON.parse(readField(f, 'journeyJson', '{}'));
          const savedEmail = String((j && j.email) || '').trim().toLowerCase();
          if (savedEmail && savedEmail === cleanEmail) {
            return false;
          }
        } catch (_) {}
      }
      if (!data || !data.nextPageToken) break;
      pageToken = data.nextPageToken;
    }
    return true;
  }

  async function registerAccount(usernameRaw, passwordRaw, localJourney, emailRaw) {
    if (!isConfigured()) throw new Error('Cloud Save is not configured.');
    const { key, display, password } = validateCredentials(usernameRaw, passwordRaw);
    const cleanEmail = String(emailRaw || '').trim().toLowerCase().slice(0, 120);
    if (cleanEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      throw new Error('Please enter a valid recovery email (or leave blank).');
    }
    const existing = await fetchAccount(key);
    if (existing) {
      throw new Error('That username is already taken. Try logging in!');
    }
    if (cleanEmail) {
      const available = await checkEmailAvailable(cleanEmail, key);
      if (!available) {
        throw new Error('That email is already linked to another username.');
      }
    }
    const salt = randomSaltHex();
    const passwordHash = await hashPassword(password, salt);
    const session = {
      usernameKey: key,
      displayName: display,
      salt,
      passwordHash,
      lastSyncAt: new Date().toISOString(),
    };
    const merged = mergeJourney({ ...(localJourney || {}), email: cleanEmail }, {}, { preferCloud: false, preserveMaxCoins: true });
    await writeAccount(session, merged, true);
    saveSession(session);
    if (cleanEmail) {
      notifyRecoveryEmailSaved(key, display, cleanEmail).catch(() => {});
    }
    return { session, journey: merged };
  }

  async function loginAccount(usernameRaw, passwordRaw, localJourney) {
    if (!isConfigured()) throw new Error('Cloud Save is not configured.');
    const { key, display, password } = validateCredentials(usernameRaw, passwordRaw);
    const existing = await fetchAccount(key);
    if (!existing) {
      throw new Error('Account not found. Switch to Create Account!');
    }
    const candidateHash = await hashPassword(password, existing.salt);
    if (!constantTimeEqual(candidateHash, existing.passwordHash)) {
      throw new Error('Wrong password for this username.');
    }
    const session = {
      usernameKey: existing.usernameKey || key,
      displayName: existing.displayName || display,
      salt: existing.salt,
      passwordHash: existing.passwordHash,
      lastSyncAt: new Date().toISOString(),
    };
    // Merge local + cloud safely so the player never loses progress, costumes, or purchases!
    const merged = mergeJourney(localJourney, existing.journey, { preferCloud: true, preserveMaxCoins: true });
    await writeAccount(session, merged, false);
    saveSession(session);
    return { session, journey: merged };
  }

  async function syncAccount(session, localJourney) {
    if (!session || !session.usernameKey || !isConfigured()) return null;
    const existing = await fetchAccount(session.usernameKey);
    if (existing && existing.passwordHash && !constantTimeEqual(existing.passwordHash, session.passwordHash)) {
      throw new Error('Session expired. Please log in again.');
    }
    // During regular auto-sync, trust local coins (so spending coins in Closet stays deducted!)
    const merged = mergeJourney(localJourney, existing ? existing.journey : {}, {
      preferCloud: false,
      preserveMaxCoins: false,
    });
    const updatedSession = { ...session, lastSyncAt: new Date().toISOString() };
    await writeAccount(updatedSession, merged, !existing);
    saveSession(updatedSession);
    return { session: updatedSession, journey: merged };
  }

  async function notifyRecoveryEmailSaved(usernameRaw, displayName, emailRaw) {
    const key = normalizeUsername(usernameRaw);
    const email = String(emailRaw || '').trim().toLowerCase();
    if (key.length < 3 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return false;
    const res = await fetch(DEFAULT_CONFIG.resetEndpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'welcome', username: key, displayName: displayName || key, email }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || `Could not send confirmation email (HTTP ${res.status}).`);
    return true;
  }

  async function requestPasswordReset(emailRaw) {
    const email = String(emailRaw || '').trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error('Enter a valid recovery email.');
    const res = await fetch(DEFAULT_CONFIG.resetEndpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'request', email }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || `Could not send reset code (HTTP ${res.status}).`);
    return { usernameKey: data.usernameKey, displayName: data.displayName || data.usernameKey, email, token: data.token };
  }

  async function completePasswordReset({ usernameKey, email, code, token, newPassword, localJourney }) {
    const pw = String(newPassword || '');
    if (pw.length < 4) throw new Error('New password must be at least 4 characters.');
    if (!/^\d{6}$/.test(String(code || '').trim())) throw new Error('Enter the 6-digit code from your email.');

    const res = await fetch(DEFAULT_CONFIG.resetEndpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'verify', username: usernameKey || '', email, code: String(code).trim(), token }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.verified) throw new Error(data.error || 'Invalid or expired reset code.');

    const resolvedKey = normalizeUsername(data.usernameKey || usernameKey);
    const existing = await fetchAccount(resolvedKey);
    if (!existing) throw new Error('Account not found.');
    const salt = randomSaltHex();
    const passwordHash = await hashPassword(pw, salt);
    const session = {
      usernameKey: existing.usernameKey || resolvedKey,
      displayName: existing.displayName || resolvedKey,
      salt,
      passwordHash,
      lastSyncAt: new Date().toISOString(),
    };
    const merged = mergeJourney(localJourney, existing.journey, { preferCloud: true, preserveMaxCoins: true });
    await writeAccount(session, merged, false);
    saveSession(session);
    return { session, journey: merged };
  }

  function getGoogleWebClientId() {
    const override = window.DT_CLOUDSAVE_CONFIG || window.DT_LEADERBOARD_CONFIG || {};
    return String(override.googleWebClientId || DEFAULT_CONFIG.googleWebClientId || '').trim();
  }

  function decodeJwtPayload(token) {
    try {
      const part = String(token || '').split('.')[1];
      if (!part) return null;
      const b64 = part.replace(/-/g, '+').replace(/_/g, '/');
      const pad = b64 + '='.repeat((4 - (b64.length % 4)) % 4);
      const json = decodeURIComponent(escape(atob(pad)));
      return JSON.parse(json);
    } catch (_) {
      return null;
    }
  }

  async function findAccountByEmail(emailRaw) {
    const cleanEmail = String(emailRaw || '').trim().toLowerCase();
    if (!cleanEmail) return null;
    const cfg = getConfig();
    let pageToken = '';
    for (let page = 0; page < 8; page += 1) {
      const url = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(cfg.projectId)}/databases/(default)/documents/${encodeURIComponent(cfg.collection)}?pageSize=300${pageToken ? `&pageToken=${encodeURIComponent(pageToken)}` : ''}${cfg.apiKey ? `&key=${encodeURIComponent(cfg.apiKey)}` : ''}`;
      const res = await fetch(url);
      if (!res.ok) return null;
      const data = await res.json();
      const docs = Array.isArray(data && data.documents) ? data.documents : [];
      for (let i = 0; i < docs.length; i += 1) {
        const f = docs[i] && docs[i].fields;
        if (!f) continue;
        try {
          const j = JSON.parse(readField(f, 'journeyJson', '{}'));
          const savedEmail = String((j && j.email) || '').trim().toLowerCase();
          if (savedEmail && savedEmail === cleanEmail) {
            return {
              usernameKey: normalizeUsername(readField(f, 'usernameKey', '')),
              displayName: String(readField(f, 'displayName', '')),
              salt: String(readField(f, 'salt', '')),
              passwordHash: String(readField(f, 'passwordHash', '')),
              journey: j || {},
            };
          }
        } catch (_) {}
      }
      if (!data || !data.nextPageToken) break;
      pageToken = data.nextPageToken;
    }
    return null;
  }

  async function loginWithGoogleProfile({ idToken, email, name, localJourney }) {
    if (!isConfigured()) throw new Error('Cloud Save is not configured.');
    const claims = idToken ? decodeJwtPayload(idToken) : null;
    const cleanEmail = String(email || (claims && claims.email) || '').trim().toLowerCase();
    const rawName = String(name || (claims && claims.name) || cleanEmail.split('@')[0] || 'player').trim();
    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      throw new Error('Google account did not return a valid email.');
    }

    // 1. If this Google email is already linked to a Cloud Save username (e.g. krisxzzz@gmail.com -> @kris), log straight in!
    const existing = await findAccountByEmail(cleanEmail);
    if (existing && existing.usernameKey) {
      const merged = mergeJourney(localJourney, existing.journey, { preferCloud: true, preserveMaxCoins: true });
      merged.email = cleanEmail;
      const session = {
        usernameKey: existing.usernameKey,
        displayName: existing.displayName || existing.usernameKey,
        salt: existing.salt,
        passwordHash: existing.passwordHash,
        authProvider: 'google',
        lastSyncAt: new Date().toISOString(),
      };
      await writeAccount(session, merged, false);
      saveSession(session);
      return { session, journey: merged, isNew: false };
    }

    // 2. Otherwise create a clean new Cloud Save profile bound to this Google email!
    let base = normalizeUsername(rawName.replace(/\s+/g, '_')).slice(0, 14);
    if (base.length < 3) base = normalizeUsername(cleanEmail.split('@')[0]).slice(0, 14);
    if (base.length < 3) base = 'pip_player';
    let candidate = base;
    for (let i = 0; i < 6; i += 1) {
      const taken = await fetchAccount(candidate);
      if (!taken) break;
      candidate = `${base.slice(0, 13)}_${Math.floor(100 + Math.random() * 899)}`;
    }
    const salt = randomSaltHex();
    const passwordHash = await hashPassword(`google_${randomSaltHex()}_${Date.now()}`, salt);
    const merged = mergeJourney(localJourney, null, { preferCloud: false, preserveMaxCoins: true });
    merged.email = cleanEmail;
    const session = {
      usernameKey: candidate,
      displayName: displayUsername(rawName.replace(/\s+/g, '_')).slice(0, 20) || candidate,
      salt,
      passwordHash,
      authProvider: 'google',
      lastSyncAt: new Date().toISOString(),
    };
    await writeAccount(session, merged, false);
    saveSession(session);
    return { session, journey: merged, isNew: true };
  }

  function logout() {
    saveSession(null);
  }

  window.DT_CloudSave = {
    isConfigured,
    getGoogleWebClientId,
    normalizeUsername,
    validateCredentials,
    loadSession,
    registerAccount,
    loginAccount,
    loginWithGoogleProfile,
    syncAccount,
    checkEmailAvailable,
    notifyRecoveryEmailSaved,
    requestPasswordReset,
    completePasswordReset,
    logout,
  };
})();
