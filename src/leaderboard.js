/* Don't Touch — Online Global Leaderboard Client (Google Firebase Firestore REST, zero dependencies)
 * To connect your free Google Firebase database, paste your Firebase projectId (and web apiKey) below.
 * Full 2-minute setup instructions + Firestore Security Rules: FIREBASE_SETUP.md
 */
(function () {
  const DEFAULT_CONFIG = {
    projectId: 'donttouch-game',
    apiKey: '', // Not required for Firestore REST with public Security Rules (avoids GitHub secret-scanning alerts)
    collection: 'leaderboard',
  };

  function getConfig() {
    const override = window.DT_LEADERBOARD_CONFIG || {};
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

  function sanitizeName(raw) {
    return String(raw || '')
      .replace(/[^\p{L}\p{N}\s._-]/gu, '')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 18);
  }

  function keyQuery(cfg) {
    return cfg.apiKey ? `?key=${encodeURIComponent(cfg.apiKey)}` : '';
  }

  function readField(fields, name, fallback) {
    if (!fields || !fields[name]) return fallback;
    const f = fields[name];
    if ('stringValue' in f) return f.stringValue;
    if ('integerValue' in f) return Number(f.integerValue);
    if ('doubleValue' in f) return Number(f.doubleValue);
    if ('timestampValue' in f) return f.timestampValue;
    return fallback;
  }

  async function fetchGlobalTop(limit = 25) {
    if (!isConfigured()) {
      return { configured: false, rows: [], error: null };
    }
    const cfg = getConfig();
    const url = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(cfg.projectId)}/databases/(default)/documents:runQuery${keyQuery(cfg)}`;

    const body = {
      structuredQuery: {
        from: [{ collectionId: cfg.collection }],
        // Single-field orderBy works immediately with NO composite index needed!
        orderBy: [{ field: { fieldPath: 'score' }, direction: 'DESCENDING' }],
        limit: Math.min(50, Math.max(1, limit)),
      },
    };

    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });

    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }
    const data = await res.json();
    const rows = Array.isArray(data)
      ? data
          .filter((item) => item && item.document && item.document.fields)
          .map((item) => {
            const doc = item.document;
            const f = doc.fields;
            const parts = String(doc.name || '').split('/');
            const createdRaw = readField(f, 'createdAt', null);
            return {
              id: parts[parts.length - 1] || '',
              nickname: sanitizeName(readField(f, 'nickname', 'Player')) || 'Player',
              score: Number(readField(f, 'score', 0)) || 0,
              time: Number(readField(f, 'timeSec', 0)) || 0,
              bonus: Number(readField(f, 'bonus', 0)) || 0,
              stageLabel: String(readField(f, 'stageLabel', 'Easy')),
              stageColor: String(readField(f, 'stageColor', '#5dd8a8')),
              ts: createdRaw ? new Date(createdRaw).getTime() : Date.now(),
            };
          })
          .sort((a, b) => b.score - a.score || a.ts - b.ts)
          .slice(0, limit)
      : [];
    return { configured: true, rows, error: null };
  }

  async function submitScore({ nickname, score, time, bonus, stageLabel, stageColor }) {
    const cleanName = sanitizeName(nickname);
    if (!cleanName) {
      throw new Error('Please enter a nickname.');
    }
    if (!isConfigured()) {
      return { configured: false, savedOnline: false, nickname: cleanName };
    }
    const cfg = getConfig();
    const url = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(cfg.projectId)}/databases/(default)/documents/${encodeURIComponent(cfg.collection)}${keyQuery(cfg)}`;

    const safeColor = /^#[0-9a-fA-F]{6}$/.test(String(stageColor || '')) ? stageColor : '#5dd8a8';
    const payload = {
      fields: {
        nickname: { stringValue: cleanName },
        score: { integerValue: String(Math.max(0, Math.min(100000, Math.floor(Number(score) || 0)))) },
        timeSec: { integerValue: String(Math.max(0, Math.min(36000, Math.floor(Number(time) || 0)))) },
        bonus: { integerValue: String(Math.max(0, Math.min(100000, Math.floor(Number(bonus) || 0)))) },
        stageLabel: { stringValue: String(stageLabel || 'Easy').slice(0, 16) },
        stageColor: { stringValue: safeColor },
        createdAt: { timestampValue: new Date().toISOString() },
      },
    };

    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }
    const doc = await res.json();
    const parts = String(doc.name || '').split('/');
    return {
      configured: true,
      savedOnline: true,
      nickname: cleanName,
      id: parts[parts.length - 1] || null,
    };
  }

  window.DT_Leaderboard = {
    isConfigured,
    sanitizeName,
    fetchGlobalTop,
    submitScore,
  };
})();
