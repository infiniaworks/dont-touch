/* Don't Touch — 4-Player Versus Multiplayer Client (Google Firebase Firestore REST)
 * Uses conflict-free per-player docs (versus_players/{roomId}__{usernameKey}) so up to
 * 4 players can sync live position, score, KOs, and PvP clash push impulses simultaneously
 * with ZERO lost-update collisions on the free Firebase Spark tier.
 *
 * Required Firestore Rules: see CLOUD_SAVE_SETUP.md
 */
(function () {
  const DEFAULT_CONFIG = {
    projectId: 'donttouch-game',
    apiKey: '',
    roomsCol: 'versus_rooms',
    playersCol: 'versus_players',
    invitesCol: 'versus_invites',
    savesCol: 'player_saves',
  };

  function getConfig() {
    const override = window.DT_VERSUS_CONFIG || window.DT_LEADERBOARD_CONFIG || {};
    return {
      projectId: String(override.projectId || DEFAULT_CONFIG.projectId).trim(),
      apiKey: String(override.apiKey || DEFAULT_CONFIG.apiKey).trim(),
      roomsCol: DEFAULT_CONFIG.roomsCol,
      playersCol: DEFAULT_CONFIG.playersCol,
      invitesCol: DEFAULT_CONFIG.invitesCol,
      savesCol: DEFAULT_CONFIG.savesCol,
    };
  }

  function keyQuery(cfg) {
    return cfg.apiKey ? `?key=${encodeURIComponent(cfg.apiKey)}` : '';
  }

  function docUrl(collection, docId) {
    const cfg = getConfig();
    return `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(cfg.projectId)}/databases/(default)/documents/${encodeURIComponent(collection)}/${encodeURIComponent(docId)}${keyQuery(cfg)}`;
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

  function formatErr(status) {
    if (status === 403) return 'Versus Firestore rules need publishing (HTTP 403).';
    if (status === 404) return 'Room or player not found.';
    return `Versus network error (HTTP ${status}).`;
  }

  function makeRoomId() {
    const chars = 'abcdefghjkmnpqrstuvwxyz23456789';
    let s = '';
    for (let i = 0; i < 6; i += 1) {
      s += chars[Math.floor(Math.random() * chars.length)];
    }
    return `vs_${s}`;
  }

  function playerDocId(roomId, usernameKey) {
    return `${roomId}__${usernameKey}`;
  }

  function normalizeUser(raw) {
    return String(raw || '').trim().toLowerCase().replace(/[^a-z0-9._-]/g, '').slice(0, 20);
  }

  function parseRoom(doc) {
    if (!doc || !doc.fields) return null;
    const f = doc.fields;
    let memberKeys = [];
    let invitedKeys = [];
    let memberNames = {};
    try { memberKeys = JSON.parse(readField(f, 'memberKeysJson', '[]')); } catch (_) {}
    try { invitedKeys = JSON.parse(readField(f, 'invitedKeysJson', '[]')); } catch (_) {}
    try { memberNames = JSON.parse(readField(f, 'memberNamesJson', '{}')); } catch (_) {}
    return {
      roomId: String(readField(f, 'roomId', '')),
      hostKey: String(readField(f, 'hostKey', '')),
      hostName: String(readField(f, 'hostName', '')),
      worldIndex: Number(readField(f, 'worldIndex', 0)) || 0,
      worldId: String(readField(f, 'worldId', 'pastel_sky')),
      worldName: String(readField(f, 'worldName', 'Pastel Sky')),
      durationSec: Math.max(60, Math.min(120, Number(readField(f, 'durationSec', 60)) || 60)),
      status: String(readField(f, 'status', 'lobby')), // lobby | playing | finished
      startedAtMs: Number(readField(f, 'startedAtMs', 0)) || 0,
      endsAtMs: Number(readField(f, 'endsAtMs', 0)) || 0,
      memberKeys: Array.isArray(memberKeys) ? memberKeys : [],
      invitedKeys: Array.isArray(invitedKeys) ? invitedKeys : [],
      memberNames: memberNames && typeof memberNames === 'object' ? memberNames : {},
      updatedAtMs: Number(readField(f, 'updatedAtMs', 0)) || 0,
    };
  }

  function parsePlayer(doc) {
    if (!doc || !doc.fields) return null;
    const f = doc.fields;
    let pushEvent = null;
    try {
      const raw = readField(f, 'pushJson', '');
      if (raw) pushEvent = JSON.parse(raw);
    } catch (_) {}
    return {
      roomId: String(readField(f, 'roomId', '')),
      usernameKey: String(readField(f, 'usernameKey', '')),
      displayName: String(readField(f, 'displayName', 'Player')),
      colorHex: String(readField(f, 'colorHex', '#ff9dbb')),
      x: Number(readField(f, 'x', 200)) || 200,
      y: Number(readField(f, 'y', 560)) || 560,
      vx: Number(readField(f, 'vx', 0)) || 0,
      vy: Number(readField(f, 'vy', 0)) || 0,
      score: Number(readField(f, 'score', 0)) || 0,
      kos: Number(readField(f, 'kos', 0)) || 0,
      respawnMs: Number(readField(f, 'respawnMs', 0)) || 0,
      shieldMs: Number(readField(f, 'shieldMs', 0)) || 0,
      pushEvent,
      updatedAtMs: Number(readField(f, 'updatedAtMs', 0)) || 0,
    };
  }

  function parseInvite(doc) {
    if (!doc || !doc.fields) return null;
    const f = doc.fields;
    return {
      usernameKey: String(readField(f, 'usernameKey', '')),
      roomId: String(readField(f, 'roomId', '')),
      hostKey: String(readField(f, 'hostKey', '')),
      hostName: String(readField(f, 'hostName', '')),
      worldIndex: Number(readField(f, 'worldIndex', 0)) || 0,
      worldName: String(readField(f, 'worldName', 'Pastel Sky')),
      durationSec: Number(readField(f, 'durationSec', 60)) || 60,
      status: String(readField(f, 'status', 'pending')),
      updatedAtMs: Number(readField(f, 'updatedAtMs', 0)) || 0,
    };
  }

  async function writeRoom(room) {
    const cfg = getConfig();
    const payload = {
      fields: {
        roomId: { stringValue: room.roomId },
        hostKey: { stringValue: room.hostKey },
        hostName: { stringValue: room.hostName || room.hostKey },
        worldIndex: { integerValue: String(Math.max(0, Math.floor(Number(room.worldIndex) || 0))) },
        worldId: { stringValue: String(room.worldId || 'pastel_sky').slice(0, 40) },
        worldName: { stringValue: String(room.worldName || 'Pastel Sky').slice(0, 40) },
        durationSec: { integerValue: String(Math.max(60, Math.min(120, Math.floor(Number(room.durationSec) || 60)))) },
        status: { stringValue: String(room.status || 'lobby') },
        startedAtMs: { integerValue: String(Math.max(0, Math.floor(Number(room.startedAtMs) || 0))) },
        endsAtMs: { integerValue: String(Math.max(0, Math.floor(Number(room.endsAtMs) || 0))) },
        memberKeysJson: { stringValue: JSON.stringify((room.memberKeys || []).slice(0, 4)) },
        invitedKeysJson: { stringValue: JSON.stringify((room.invitedKeys || []).slice(0, 12)) },
        memberNamesJson: { stringValue: JSON.stringify(room.memberNames || {}) },
        updatedAtMs: { integerValue: String(Date.now()) },
      },
    };
    const res = await fetch(docUrl(cfg.roomsCol, room.roomId), {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) throw new Error(formatErr(res.status));
    return parseRoom(await res.json());
  }

  async function fetchRoom(roomId) {
    const cfg = getConfig();
    const res = await fetch(docUrl(cfg.roomsCol, roomId), { method: 'GET' });
    if (res.status === 404) return null;
    if (!res.ok) throw new Error(formatErr(res.status));
    return parseRoom(await res.json());
  }

  async function userExists(usernameKey) {
    const cfg = getConfig();
    const clean = normalizeUser(usernameKey);
    if (!clean || clean.length < 3) return null;
    const res = await fetch(docUrl(cfg.savesCol, clean), { method: 'GET' });
    if (res.status === 404) return null;
    if (!res.ok) throw new Error(formatErr(res.status));
    const doc = await res.json();
    const f = doc && doc.fields;
    return {
      usernameKey: clean,
      displayName: String(readField(f, 'displayName', clean)),
    };
  }

  async function sendInvite({ targetKey, room }) {
    const cfg = getConfig();
    const payload = {
      fields: {
        usernameKey: { stringValue: targetKey },
        roomId: { stringValue: room.roomId },
        hostKey: { stringValue: room.hostKey },
        hostName: { stringValue: room.hostName },
        worldIndex: { integerValue: String(room.worldIndex) },
        worldName: { stringValue: String(room.worldName || 'Pastel Sky').slice(0, 40) },
        durationSec: { integerValue: String(room.durationSec) },
        status: { stringValue: 'pending' },
        updatedAtMs: { integerValue: String(Date.now()) },
      },
    };
    const res = await fetch(docUrl(cfg.invitesCol, targetKey), {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) throw new Error(formatErr(res.status));
    return parseInvite(await res.json());
  }

  async function fetchMyInvite(myKey) {
    const cfg = getConfig();
    const clean = normalizeUser(myKey);
    if (!clean) return null;
    const res = await fetch(docUrl(cfg.invitesCol, clean), { method: 'GET' });
    if (res.status === 404) return null;
    if (!res.ok) return null;
    const inv = parseInvite(await res.json());
    if (!inv || inv.status !== 'pending') return null;
    // Ignore stale invites older than 10 minutes
    if (Date.now() - inv.updatedAtMs > 10 * 60 * 1000) return null;
    return inv;
  }

  async function respondInvite(myKey, inv, status) {
    const cfg = getConfig();
    const payload = {
      fields: {
        usernameKey: { stringValue: myKey },
        roomId: { stringValue: inv.roomId },
        hostKey: { stringValue: inv.hostKey },
        hostName: { stringValue: inv.hostName },
        worldIndex: { integerValue: String(inv.worldIndex || 0) },
        worldName: { stringValue: String(inv.worldName || 'Pastel Sky').slice(0, 40) },
        durationSec: { integerValue: String(inv.durationSec || 60) },
        status: { stringValue: status },
        updatedAtMs: { integerValue: String(Date.now()) },
      },
    };
    await fetch(docUrl(cfg.invitesCol, myKey), {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    }).catch(() => {});
  }

  async function createRoom({ hostKey, hostName, world, durationSec, colorHex }) {
    const room = {
      roomId: makeRoomId(),
      hostKey,
      hostName: hostName || hostKey,
      worldIndex: world.index,
      worldId: world.id,
      worldName: world.name,
      durationSec: Math.max(60, Math.min(120, Math.floor(Number(durationSec) || 60))),
      status: 'lobby',
      startedAtMs: 0,
      endsAtMs: 0,
      memberKeys: [hostKey],
      invitedKeys: [],
      memberNames: { [hostKey]: hostName || hostKey },
    };
    const saved = await writeRoom(room);
    await writePlayerState({
      roomId: saved.roomId,
      usernameKey: hostKey,
      displayName: hostName || hostKey,
      colorHex: colorHex || '#ff9dbb',
      x: 200,
      y: 560,
      vx: 0,
      vy: 0,
      score: 0,
      kos: 0,
      respawnMs: 0,
      shieldMs: 0,
      pushEvent: null,
    });
    return saved;
  }

  async function joinRoom({ roomId, myKey, myName, colorHex }) {
    const room = await fetchRoom(roomId);
    if (!room) throw new Error('Room not found or expired.');
    if (room.status === 'finished') throw new Error('This match has already ended.');
    if (!room.memberKeys.includes(myKey)) {
      if (room.memberKeys.length >= 4) throw new Error('Room is full (max 4 players).');
      room.memberKeys.push(myKey);
    }
    room.memberNames[myKey] = myName || myKey;
    room.invitedKeys = room.invitedKeys.filter((k) => k !== myKey);
    const saved = await writeRoom(room);
    await writePlayerState({
      roomId: saved.roomId,
      usernameKey: myKey,
      displayName: myName || myKey,
      colorHex: colorHex || '#8cd0ff',
      x: 200,
      y: 560,
      vx: 0,
      vy: 0,
      score: 0,
      kos: 0,
      respawnMs: 0,
      shieldMs: 0,
      pushEvent: null,
    });
    return saved;
  }

  async function leaveRoom(roomId, myKey) {
    const room = await fetchRoom(roomId);
    if (!room) return;
    room.memberKeys = room.memberKeys.filter((k) => k !== myKey);
    delete room.memberNames[myKey];
    if (room.memberKeys.length > 0 && room.hostKey === myKey) {
      room.hostKey = room.memberKeys[0];
      room.hostName = room.memberNames[room.hostKey] || room.hostKey;
    }
    if (room.memberKeys.length === 0) {
      room.status = 'finished';
    }
    await writeRoom(room).catch(() => {});
  }

  async function fetchWithTimeout(url, opts, timeoutMs = 4000) {
    if (typeof AbortController === 'undefined') {
      return fetch(url, opts);
    }
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), timeoutMs);
    try {
      return await fetch(url, { ...(opts || {}), signal: ctrl.signal });
    } finally {
      clearTimeout(timer);
    }
  }

  async function writePlayerState(p) {
    const cfg = getConfig();
    const id = playerDocId(p.roomId, p.usernameKey);
    const safeColor = /^#[0-9a-fA-F]{6}$/.test(String(p.colorHex || '')) ? p.colorHex : '#ff9dbb';
    const payload = {
      fields: {
        roomId: { stringValue: p.roomId },
        usernameKey: { stringValue: p.usernameKey },
        displayName: { stringValue: String(p.displayName || p.usernameKey).slice(0, 20) },
        colorHex: { stringValue: safeColor },
        x: { doubleValue: Math.round((Number(p.x) || 200) * 10) / 10 },
        y: { doubleValue: Math.round((Number(p.y) || 560) * 10) / 10 },
        vx: { doubleValue: Math.round((Number(p.vx) || 0) * 10) / 10 },
        vy: { doubleValue: Math.round((Number(p.vy) || 0) * 10) / 10 },
        score: { integerValue: String(Math.max(0, Math.floor(Number(p.score) || 0))) },
        kos: { integerValue: String(Math.max(0, Math.floor(Number(p.kos) || 0))) },
        respawnMs: { integerValue: String(Math.max(0, Math.floor(Number(p.respawnMs) || 0))) },
        shieldMs: { integerValue: String(Math.max(0, Math.floor(Number(p.shieldMs) || 0))) },
        pushJson: { stringValue: p.pushEvent ? JSON.stringify(p.pushEvent).slice(0, 400) : '' },
        updatedAtMs: { integerValue: String(Date.now()) },
      },
    };
    const res = await fetchWithTimeout(docUrl(cfg.playersCol, id), {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    }, 3500);
    if (!res.ok) throw new Error(formatErr(res.status));
  }

  async function fetchPlayers(roomId, memberKeys, skipKey) {
    const cfg = getConfig();
    const keys = (memberKeys || []).slice(0, 4).filter((k) => !skipKey || k !== skipKey);
    const results = await Promise.all(
      keys.map(async (k) => {
        try {
          const res = await fetchWithTimeout(docUrl(cfg.playersCol, playerDocId(roomId, k)), { method: 'GET' }, 3500);
          if (!res.ok) return null;
          return parsePlayer(await res.json());
        } catch (_) {
          return null;
        }
      })
    );
    return results.filter(Boolean);
  }

  window.DT_Versus = {
    normalizeUser,
    createRoom,
    writeRoom,
    fetchRoom,
    joinRoom,
    leaveRoom,
    userExists,
    sendInvite,
    fetchMyInvite,
    respondInvite,
    writePlayerState,
    fetchPlayers,
  };
})();
