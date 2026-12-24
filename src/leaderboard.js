/* Don't Touch — Online Global Leaderboard Client (Supabase REST, zero dependencies)
 * To connect your free live database, paste your Supabase Project URL and anon public key below.
 * Full 2-minute setup instructions (including SQL table + Row-Level Security): SUPABASE_SETUP.md
 */
(function () {
  const DEFAULT_CONFIG = {
    supabaseUrl: '', // e.g. "https://abcdefghijkl.supabase.co"
    supabaseAnonKey: '', // e.g. "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
    table: 'leaderboard',
  };

  function getConfig() {
    const override = window.DT_LEADERBOARD_CONFIG || {};
    return {
      supabaseUrl: String(override.supabaseUrl || DEFAULT_CONFIG.supabaseUrl).replace(/\/+$/, ''),
      supabaseAnonKey: String(override.supabaseAnonKey || DEFAULT_CONFIG.supabaseAnonKey).trim(),
      table: String(override.table || DEFAULT_CONFIG.table).trim(),
    };
  }

  function isConfigured() {
    const cfg = getConfig();
    return Boolean(cfg.supabaseUrl && cfg.supabaseAnonKey && /^https:\/\//.test(cfg.supabaseUrl));
  }

  function sanitizeName(raw) {
    return String(raw || '')
      .replace(/[^\p{L}\p{N}\s._-]/gu, '')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 18);
  }

  async function fetchGlobalTop(limit = 25) {
    if (!isConfigured()) {
      return { configured: false, rows: [], error: null };
    }
    const cfg = getConfig();
    const url = `${cfg.supabaseUrl}/rest/v1/${encodeURIComponent(cfg.table)}?select=id,nickname,score,time_sec,bonus,stage_label,stage_color,created_at&order=score.desc,created_at.asc&limit=${Math.min(50, Math.max(1, limit))}`;

    const res = await fetch(url, {
      method: 'GET',
      headers: {
        apikey: cfg.supabaseAnonKey,
        Authorization: `Bearer ${cfg.supabaseAnonKey}`,
        Accept: 'application/json',
      },
    });

    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }
    const data = await res.json();
    const rows = Array.isArray(data)
      ? data.map((r) => ({
          id: r.id,
          nickname: sanitizeName(r.nickname) || 'Player',
          score: Number(r.score) || 0,
          time: Number(r.time_sec) || 0,
          bonus: Number(r.bonus) || 0,
          stageLabel: String(r.stage_label || 'Easy'),
          stageColor: String(r.stage_color || '#5dd8a8'),
          ts: r.created_at ? new Date(r.created_at).getTime() : Date.now(),
        }))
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
    const url = `${cfg.supabaseUrl}/rest/v1/${encodeURIComponent(cfg.table)}`;

    const payload = {
      nickname: cleanName,
      score: Math.max(0, Math.min(100000, Math.floor(Number(score) || 0))),
      time_sec: Math.max(0, Math.min(36000, Math.floor(Number(time) || 0))),
      bonus: Math.max(0, Math.min(100000, Math.floor(Number(bonus) || 0))),
      stage_label: String(stageLabel || 'Easy').slice(0, 16),
      stage_color: /^#[0-9a-fA-F]{6}$/.test(String(stageColor || '')) ? stageColor : '#5dd8a8',
    };

    const res = await fetch(url, {
      method: 'POST',
      headers: {
        apikey: cfg.supabaseAnonKey,
        Authorization: `Bearer ${cfg.supabaseAnonKey}`,
        'Content-Type': 'application/json',
        Prefer: 'return=representation',
      },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }
    const data = await res.json();
    const inserted = Array.isArray(data) ? data[0] : data;
    return {
      configured: true,
      savedOnline: true,
      nickname: cleanName,
      id: inserted && inserted.id ? inserted.id : null,
    };
  }

  window.DT_Leaderboard = {
    isConfigured,
    sanitizeName,
    fetchGlobalTop,
    submitScore,
  };
})();
