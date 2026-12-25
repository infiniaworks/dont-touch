/* Difficulty stages & fair geometric obstacle pattern generator for Don't Touch */
(function () {
  const PASTEL_PALETTES = {
    coral: { fill: '#ff8da6', shade: '#f06787', shine: '#ffc5d2', eye: '#733146' },
    butter: { fill: '#ffd166', shade: '#eab137', shine: '#ffeaad', eye: '#7a5200' },
    mint: { fill: '#6ee0b2', shade: '#43bf8f', shine: '#b8f4db', eye: '#185e43' },
    sky: { fill: '#7bc6ff', shade: '#4da3eb', shine: '#c2e4ff', eye: '#1a4c78' },
    lilac: { fill: '#b39af8', shade: '#8d72db', shine: '#dfd3ff', eye: '#423073' },
    peach: { fill: '#ffab85', shade: '#ec8256', shine: '#ffd6c2', eye: '#75391e' },
  };

  const PALETTE_LIST = Object.values(PASTEL_PALETTES);

  const SPECIAL_GOLD = {
    fill: '#ffcb57',
    shade: '#e8a21d',
    shine: '#fff0bd',
    eye: '#7a4d00',
  };

  const STAGES = [
    {
      id: 'easy',
      label: 'Easy',
      minTime: 0,
      dotColor: '#5dd8a8',
      skyTop: '#fff3eb',
      skyBottom: '#e7f5ff',
      speed: 175,
      interval: 1.55,
      gapMin: 132,
      gapMax: 162,
      specialChance: 0.08, // Rare early bonus so players discover +5 gently
    },
    {
      id: 'normal',
      label: 'Normal',
      minTime: 10,
      dotColor: '#7bc6ff',
      skyTop: '#eef6ff',
      skyBottom: '#f2ecff',
      speed: 225,
      interval: 1.28,
      gapMin: 118,
      gapMax: 146,
      specialChance: 0.16,
    },
    {
      id: 'medium',
      label: 'Medium',
      minTime: 20,
      dotColor: '#ffcb57',
      skyTop: '#fff7e8',
      skyBottom: '#fcebf5',
      speed: 268,
      interval: 1.12,
      gapMin: 106,
      gapMax: 130,
      specialChance: 0.24,
    },
    {
      id: 'hard',
      label: 'Hard',
      minTime: 40,
      dotColor: '#ff9671',
      skyTop: '#ffefe8',
      skyBottom: '#ede4ff',
      speed: 315,
      interval: 0.98,
      gapMin: 95,
      gapMax: 116,
      specialChance: 0.28,
    },
    {
      id: 'expert',
      label: 'Expert',
      minTime: 60,
      dotColor: '#ff6f96',
      skyTop: '#ffe9f0',
      skyBottom: '#e2dcff',
      speed: 365,
      interval: 0.86,
      gapMin: 86,
      gapMax: 105,
      specialChance: 0.32,
    },
  ];

  function rand(min, max) {
    return min + Math.random() * (max - min);
  }

  function pick(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
  }

  function getStageForTime(elapsed) {
    let stage = STAGES[0];
    for (let i = 0; i < STAGES.length; i++) {
      if (elapsed >= STAGES[i].minTime) {
        stage = STAGES[i];
      }
    }
    return stage;
  }

  const TOWN_PALETTES = {
    peach: [PASTEL_PALETTES.peach, PASTEL_PALETTES.butter, PASTEL_PALETTES.mint],
    sakura: [
      { fill: '#ffa6c6', shade: '#e878a1', shine: '#ffd9e8', eye: '#6b2841' },
      { fill: '#e6b8ff', shade: '#c28de0', shine: '#f5e4ff', eye: '#4f286b' },
      PASTEL_PALETTES.coral,
    ],
    mint: [
      PASTEL_PALETTES.mint,
      PASTEL_PALETTES.sky,
      { fill: '#7ce2df', shade: '#48b8b8', shine: '#cbf7f6', eye: '#18595c' },
    ],
    candy: [
      PASTEL_PALETTES.lilac,
      { fill: '#ff96d5', shade: '#e565b3', shine: '#ffd4f0', eye: '#692550' },
      PASTEL_PALETTES.sky,
    ],
    honey: [
      PASTEL_PALETTES.butter,
      { fill: '#ffb35c', shade: '#e0892f', shine: '#ffe2ba', eye: '#6e3f08' },
      PASTEL_PALETTES.peach,
    ],
    aurora: [
      { fill: '#9cb0ff', shade: '#7388e0', shine: '#d9e2ff', eye: '#2a3775' },
      { fill: '#79e8d4', shade: '#49bda8', shine: '#ccfaf1', eye: '#16594d' },
      { fill: '#c8b4ff', shade: '#9b83e0', shine: '#ebe2ff', eye: '#3c2a70' },
    ],
    heartlight: [
      SPECIAL_GOLD,
      { fill: '#ffa3c4', shade: '#e6739d', shine: '#ffdbe9', eye: '#6b243f' },
      { fill: '#b8e8ff', shade: '#76c1e8', shine: '#e6f7ff', eye: '#1d4f6e' },
    ],
  };

  function getTownIdForLevel(lv) {
    if (lv >= 900) return 'heartlight';
    if (lv >= 700) return 'aurora';
    if (lv >= 500) return 'honey';
    if (lv >= 300) return 'candy';
    if (lv >= 150) return 'mint';
    if (lv >= 50) return 'sakura';
    return 'peach';
  }

  function getLevelProfile(level) {
    const lv = Math.max(0, Math.min(1999, Math.floor(level || 0)));
    let seed = (lv * 2654435761 + 1597334677) >>> 0;
    const rng = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    };

    const townId = getTownIdForLevel(lv);
    const townMonsters = {
      peach: ['blob_monster', 'puffer_monster', 'cyclops_monster', 'bat_monster'],
      sakura: ['kitsune_monster', 'blob_monster', 'bat_monster', 'cyclops_monster'],
      mint: ['jelly_monster', 'puffer_monster', 'bat_monster', 'blob_monster'],
      candy: ['slime_king_monster', 'blob_monster', 'cyclops_monster', 'jelly_monster'],
      honey: ['kitsune_monster', 'puffer_monster', 'bat_monster', 'slime_king_monster'],
      aurora: ['yeti_monster', 'jelly_monster', 'bat_monster', 'slime_king_monster'],
      heartlight: ['slime_king_monster', 'kitsune_monster', 'yeti_monster', 'jelly_monster', 'blob_monster', 'bat_monster'],
    };

    const monsterTypes = townMonsters[townId] || townMonsters.peach;
    const monsterNames = {
      blob_monster: 'Blobs',
      puffer_monster: 'Puffers',
      bat_monster: 'Bats',
      cyclops_monster: 'Cyclops',
      kitsune_monster: 'Foxes',
      jelly_monster: 'Jellies',
      slime_king_monster: 'Royal Slimes',
      yeti_monster: 'Frost Yetis',
    };

    // Always feature town-signature monster(s) + a distinct level-specific partner!
    const m1 = monsterTypes[0];
    const m2 = monsterTypes[1 + (lv % (monsterTypes.length - 1))];
    const m3 = monsterTypes[(lv + 2) % monsterTypes.length];

    const shapePool = ['single_block', 'single_orb', 'single_triangle', 'spinning_diamond', 'gate', 'twin_blocks', 'swaying_pill', 'stagger_pair', 'double_gate', 'diamond_cascade', 'pendulum_pair', 'monster_duo'];
    const pool = [m1, m1, m2, m2, m3];
    const shapeCount = lv === 0 ? 3 : 4 + (lv % 3);
    for (let i = 0; i < shapeCount; i++) {
      const idx = Math.floor(rng() * (lv < 3 ? 6 : shapePool.length));
      pool.push(shapePool[idx]);
    }
    if (lv >= 2) pool.push('gate');
    if (lv >= 5) pool.push('monster_duo');

    // Gentle difficulty scaling from level (keeps Lv.0 super friendly, higher levels livelier!)
    const speedBoost = 1 + Math.min(0.42, lv * 0.008);
    const intervalMult = Math.max(0.76, 1 - Math.min(0.24, lv * 0.0045));
    const gapShrink = Math.min(26, lv * 0.35);

    return {
      level: lv,
      townId,
      pool,
      palette: TOWN_PALETTES[townId] || TOWN_PALETTES.peach,
      featuredLabel: `${monsterNames[m1]} & ${monsterNames[m2]}`,
      speedBoost,
      intervalMult,
      gapShrink,
    };
  }

  function getSmoothSpeed(elapsed, level = 0) {
    const stage = getStageForTime(elapsed);
    const idx = STAGES.indexOf(stage);
    let base;
    if (idx < STAGES.length - 1) {
      const next = STAGES[idx + 1];
      const t = clamp((elapsed - stage.minTime) / (next.minTime - stage.minTime), 0, 1);
      base = stage.speed + (next.speed - stage.speed) * t * 0.72;
    } else {
      base = Math.min(485, stage.speed + Math.log1p((elapsed - 60) / 14) * 58);
    }
    const profile = getLevelProfile(level);
    return Math.min(500, base * profile.speedBoost);
  }

  function getSmoothInterval(elapsed, level = 0) {
    const stage = getStageForTime(elapsed);
    const idx = STAGES.indexOf(stage);
    let base;
    if (idx < STAGES.length - 1) {
      const next = STAGES[idx + 1];
      const t = clamp((elapsed - stage.minTime) / (next.minTime - stage.minTime), 0, 1);
      base = stage.interval + (next.interval - stage.interval) * t * 0.65;
    } else {
      base = Math.max(0.68, stage.interval - Math.log1p((elapsed - 60) / 25) * 0.11);
    }
    const profile = getLevelProfile(level);
    return Math.max(0.58, base * profile.intervalMult);
  }

  /*
   * Each pattern returns:
   * {
   *   obstacles: [ { kind: 'pill'|'circle'|'diamond'|'triangle', x, y, w, h, r, speed, ... } ],
   *   gate: null | { patternId, y, gapX, gapW, bonusValue, awardTriggered },
   *   cooldownMult: number
   * }
   * Coordinates use logical arena space (width = 400).
   */
  class PatternSpawner {
    constructor(arenaWidth, orbRadius) {
      this.W = arenaWidth;
      this.orbRadius = orbRadius;
      this.nextGroupId = 1;
      this.lastGapX = arenaWidth * 0.5;
      this.lastKind = '';
    }

    _pickSafeGapX(gapW, margin = 24) {
      const minX = margin + gapW * 0.5;
      const maxX = this.W - margin - gapW * 0.5;
      // Avoid impossible instant cross-screen teleport jumps
      const maxJump = 185;
      const low = Math.max(minX, this.lastGapX - maxJump);
      const high = Math.min(maxX, this.lastGapX + maxJump);
      let gx = rand(low, high);
      // Encourage gentle horizontal variety instead of camping center
      if (Math.abs(gx - this.lastGapX) < 36) {
        const pushLeft = this.lastGapX > this.W * 0.5;
        gx = clamp(this.lastGapX + (pushLeft ? -rand(58, 120) : rand(58, 120)), minX, maxX);
      }
      this.lastGapX = gx;
      return gx;
    }

    _makeColor(except, paletteOverride = null) {
      const list = paletteOverride && paletteOverride.length
        ? paletteOverride
        : this._activePalette && this._activePalette.length
        ? this._activePalette
        : PALETTE_LIST;
      let c = pick(list);
      if (except && c === except) c = pick(list);
      return c;
    }

    _createGroupId() {
      return this.nextGroupId++;
    }

    spawn(elapsed, level = 0) {
      const stage = getStageForTime(elapsed);
      const profile = getLevelProfile(level);
      this._activePalette = profile.palette;
      const speed = getSmoothSpeed(elapsed, level);
      const gapW = clamp(
        rand(stage.gapMin - profile.gapShrink, stage.gapMax - profile.gapShrink),
        this.orbRadius * 2 * 2.15,
        190
      );
      const wantSpecial = Math.random() < Math.min(0.36, stage.specialChance + Math.min(0.08, level * 0.002));

      if (wantSpecial && elapsed >= 5) {
        return this._spawnSpecialPattern(stage, speed, gapW);
      }

      const pool = profile.pool;
      let kind = pick(pool);
      if (kind === this.lastKind && pool.length > 1) {
        kind = pick(pool);
      }
      this.lastKind = kind;

      switch (kind) {
        case 'single_block':
          return this._singleBlock(speed);
        case 'single_orb':
          return this._singleCircle(speed);
        case 'single_triangle':
          return this._singleTriangle(speed);
        case 'gate':
          return this._gate(speed, gapW, false);
        case 'twin_blocks':
          return this._twinBlocks(speed, gapW);
        case 'spinning_diamond':
          return this._spinningDiamond(speed);
        case 'swaying_pill':
          return this._swayingPill(speed, stage.id);
        case 'stagger_pair':
          return this._staggerPair(speed, gapW);
        case 'double_gate':
          return this._doubleGate(speed, gapW, stage.id === 'expert');
        case 'diamond_cascade':
          return this._diamondCascade(speed, gapW);
        case 'pendulum_pair':
          return this._pendulumPair(speed, gapW);
        case 'blob_monster':
          return this._blobMonster(speed);
        case 'bat_monster':
          return this._batMonster(speed, stage.id);
        case 'puffer_monster':
          return this._pufferMonster(speed);
        case 'cyclops_monster':
          return this._cyclopsMonster(speed, stage.id);
        case 'kitsune_monster':
          return this._kitsuneMonster(speed, stage.id);
        case 'jelly_monster':
          return this._jellyMonster(speed);
        case 'slime_king_monster':
          return this._slimeKingMonster(speed);
        case 'yeti_monster':
          return this._yetiMonster(speed, stage.id);
        case 'monster_duo':
          return this._monsterDuo(speed, gapW);
        default:
          return this._singleBlock(speed);
      }
    }

    _getPoolForStage(id) {
      if (id === 'easy') {
        return ['single_block', 'single_orb', 'blob_monster', 'single_triangle', 'gate', 'cyclops_monster'];
      }
      if (id === 'normal') {
        return ['single_block', 'blob_monster', 'bat_monster', 'puffer_monster', 'cyclops_monster', 'spinning_diamond', 'gate', 'twin_blocks'];
      }
      if (id === 'medium') {
        return ['gate', 'twin_blocks', 'blob_monster', 'bat_monster', 'puffer_monster', 'cyclops_monster', 'swaying_pill', 'monster_duo', 'stagger_pair'];
      }
      if (id === 'hard') {
        return ['gate', 'double_gate', 'swaying_pill', 'bat_monster', 'puffer_monster', 'monster_duo', 'stagger_pair', 'pendulum_pair', 'cyclops_monster'];
      }
      return ['double_gate', 'swaying_pill', 'bat_monster', 'puffer_monster', 'monster_duo', 'diamond_cascade', 'pendulum_pair', 'cyclops_monster', 'stagger_pair'];
    }

    // ---- Standard patterns ----

    _singleBlock(speed) {
      const w = rand(76, 128);
      const h = rand(30, 38);
      // Place biased away from the last gap center or randomly
      const x = rand(w * 0.5 + 22, this.W - w * 0.5 - 22);
      return {
        obstacles: [
          {
            kind: 'pill',
            x,
            y: -48,
            w,
            h,
            speed,
            color: this._makeColor(),
            cuteFace: Math.random() < 0.72,
            faceStyle: Math.random() < 0.5 ? 'sleepy' : 'cheeky',
            angle: 0,
            rotSpeed: 0,
            swayAmp: 0,
          },
        ],
        gate: null,
        cooldownMult: 0.9,
      };
    }

    _singleCircle(speed) {
      const r = rand(24, 34);
      const x = rand(r + 24, this.W - r - 24);
      return {
        obstacles: [
          {
            kind: 'circle',
            x,
            y: -r - 20,
            r,
            speed,
            color: this._makeColor(),
            cuteFace: true,
            faceStyle: Math.random() < 0.5 ? 'happy' : 'surprised',
            pulsePhase: rand(0, Math.PI * 2),
            pulseAmp: 0.04,
          },
        ],
        gate: null,
        cooldownMult: 0.85,
      };
    }

    _singleTriangle(speed) {
      const r = rand(28, 36);
      const x = rand(r + 26, this.W - r - 26);
      return {
        obstacles: [
          {
            kind: 'triangle',
            x,
            y: -r - 26,
            r,
            speed,
            color: this._makeColor(),
            cuteFace: true,
            faceStyle: 'cheeky',
            angle: rand(-0.2, 0.2),
            rotSpeed: pick([-1, 1]) * rand(0.45, 0.9),
          },
        ],
        gate: null,
        cooldownMult: 0.9,
      };
    }

    _spinningDiamond(speed) {
      const size = rand(48, 60);
      const x = rand(size * 0.85 + 22, this.W - size * 0.85 - 22);
      return {
        obstacles: [
          {
            kind: 'diamond',
            x,
            y: -size - 16,
            w: size,
            h: size,
            r: size * 0.5,
            speed,
            color: this._makeColor(),
            cuteFace: Math.random() < 0.7,
            faceStyle: 'sleepy',
            angle: Math.PI * 0.25,
            rotSpeed: pick([-1, 1]) * rand(0.9, 1.5),
          },
        ],
        gate: null,
        cooldownMult: 0.92,
      };
    }

    _swayingPill(speed, stageId) {
      const w = stageId === 'expert' ? rand(108, 134) : rand(88, 118);
      const h = 32;
      const maxAmp = (this.W - w) * 0.5 - 22;
      const amp = clamp(rand(62, maxAmp), 45, maxAmp);
      const centerX = this.W * 0.5;
      const swaySpeed = stageId === 'expert' ? rand(2.1, 2.75) : rand(1.5, 2.1);
      return {
        obstacles: [
          {
            kind: 'pill',
            x: centerX,
            baseX: centerX,
            y: -48,
            w,
            h,
            speed: speed * 0.96,
            color: this._makeColor(),
            cuteFace: true,
            faceStyle: 'cheeky',
            swayAmp: amp,
            swaySpeed,
            swayPhase: rand(0, Math.PI * 2),
          },
        ],
        gate: null,
        cooldownMult: 1.02,
      };
    }

    _gate(speed, gapW, isSpecial) {
      const gapX = this._pickSafeGapX(gapW, 20);
      const leftW = gapX - gapW * 0.5;
      const rightX = gapX + gapW * 0.5;
      const rightW = this.W - rightX;
      const h = isSpecial ? 34 : 30;
      const color = isSpecial ? SPECIAL_GOLD : this._makeColor();
      const groupId = this._createGroupId();
      const y = -50;
      const obstacles = [];

      if (leftW > 20) {
        obstacles.push({
          kind: 'pill',
          x: leftW * 0.5,
          y,
          w: leftW,
          h,
          speed,
          color,
          isSpecial,
          cuteFace: leftW > 68,
          faceStyle: isSpecial ? 'wink' : 'sleepy',
          groupId,
        });
      }
      if (rightW > 20) {
        obstacles.push({
          kind: 'pill',
          x: rightX + rightW * 0.5,
          y,
          w: rightW,
          h,
          speed,
          color,
          isSpecial,
          cuteFace: rightW > 68,
          faceStyle: isSpecial ? 'wink' : 'happy',
          groupId,
        });
      }

      const gate = isSpecial
        ? {
            groupId,
            y,
            speed,
            gapX,
            gapW,
            bonusValue: 5,
            awarded: false,
            starPulse: 0,
            label: 'STAR GATE',
          }
        : null;

      return {
        obstacles,
        gate,
        cooldownMult: 1.05,
      };
    }

    _twinBlocks(speed, gapW) {
      const color = this._makeColor();
      const r = rand(23, 30);
      const effectiveGap = Math.max(gapW, 108);
      const centerX = rand(110, this.W - 110);
      const leftX = clamp(centerX - effectiveGap * 0.5 - r, r + 14, this.W * 0.5 - 32);
      const rightX = clamp(centerX + effectiveGap * 0.5 + r, this.W * 0.5 + 32, this.W - r - 14);
      const y = -48;
      return {
        obstacles: [
          { kind: 'circle', x: leftX, y, r, speed, color, cuteFace: true, faceStyle: 'happy', pulsePhase: 0, pulseAmp: 0.03 },
          { kind: 'circle', x: rightX, y, r, speed, color, cuteFace: true, faceStyle: 'wink', pulsePhase: 1.5, pulseAmp: 0.03 },
        ],
        gate: null,
        cooldownMult: 0.98,
      };
    }

    _staggerPair(speed, gapW) {
      const colorA = this._makeColor();
      const colorB = this._makeColor(colorA);
      const leftSide = Math.random() < 0.5;
      const barW = rand(135, 178);
      const h = 28;
      const x1 = leftSide ? barW * 0.5 - 8 : this.W - barW * 0.5 + 8;
      const x2 = leftSide ? this.W - barW * 0.5 + 8 : barW * 0.5 - 8;
      const vSpacing = Math.max(158, gapW + 58);

      return {
        obstacles: [
          { kind: 'pill', x: x1, y: -44, w: barW, h, speed, color: colorA, cuteFace: true, faceStyle: 'cheeky' },
          { kind: 'pill', x: x2, y: -44 - vSpacing, w: barW, h, speed, color: colorB, cuteFace: true, faceStyle: 'sleepy' },
        ],
        gate: null,
        cooldownMult: 1.52,
      };
    }

    _doubleGate(speed, gapW, isExpert) {
      const g1 = this._pickSafeGapX(gapW, 20);
      const offset = pick([-1, 1]) * rand(95, 138);
      const g2 = clamp(g1 + offset, gapW * 0.5 + 22, this.W - gapW * 0.5 - 22);
      this.lastGapX = g2;
      const vSpacing = isExpert ? 205 : 230;

      const colorA = this._makeColor();
      const colorB = this._makeColor(colorA);
      const obs = [];

      const pushGateRow = (gx, y, color) => {
        const lW = gx - gapW * 0.5;
        const rX = gx + gapW * 0.5;
        const rW = this.W - rX;
        if (lW > 18) obs.push({ kind: 'pill', x: lW * 0.5, y, w: lW, h: 28, speed, color, cuteFace: lW > 70, faceStyle: 'sleepy' });
        if (rW > 18) obs.push({ kind: 'pill', x: rX + rW * 0.5, y, w: rW, h: 28, speed, color, cuteFace: rW > 70, faceStyle: 'happy' });
      };

      pushGateRow(g1, -44, colorA);
      pushGateRow(g2, -44 - vSpacing, colorB);

      return {
        obstacles: obs,
        gate: null,
        cooldownMult: 1.75,
      };
    }

    _pendulumPair(speed, gapW) {
      const color = this._makeColor();
      const r = 24;
      const centerGap = Math.max(gapW * 0.9, 98);
      const y = -48;
      return {
        obstacles: [
          {
            kind: 'circle',
            x: this.W * 0.5 - centerGap * 0.5 - r,
            baseX: this.W * 0.5 - centerGap * 0.5 - r - 24,
            y,
            r,
            speed: speed * 0.95,
            color,
            cuteFace: true,
            faceStyle: 'happy',
            swayAmp: 36,
            swaySpeed: 2.0,
            swayPhase: 0,
            pulsePhase: 0,
            pulseAmp: 0,
          },
          {
            kind: 'circle',
            x: this.W * 0.5 + centerGap * 0.5 + r,
            baseX: this.W * 0.5 + centerGap * 0.5 + r + 24,
            y,
            r,
            speed: speed * 0.95,
            color,
            cuteFace: true,
            faceStyle: 'happy',
            swayAmp: 36,
            swaySpeed: 2.0,
            swayPhase: Math.PI, // Moves synchronously opposite so middle stays fair!
            pulsePhase: 0,
            pulseAmp: 0,
          },
        ],
        gate: null,
        cooldownMult: 1.1,
      };
    }

    _diamondCascade(speed, gapW) {
      const color = this._makeColor();
      const leftToRight = Math.random() < 0.5;
      const obs = [];
      const size = 46;
      const count = 3;
      for (let i = 0; i < count; i++) {
        const t = i / (count - 1);
        const x = leftToRight
          ? 70 + t * (this.W - 140)
          : this.W - 70 - t * (this.W - 140);
        obs.push({
          kind: 'diamond',
          x,
          y: -50 - i * 112,
          w: size,
          h: size,
          r: size * 0.5,
          speed,
          color,
          cuteFace: i === 1,
          faceStyle: 'cheeky',
          angle: Math.PI * 0.25,
          rotSpeed: (leftToRight ? 1 : -1) * 1.4,
        });
      }
      return {
        obstacles: obs,
        gate: null,
        cooldownMult: 1.65,
      };
    }

    // ---- Cute Monster Obstacles (fair inner hitboxes!) ----

    _blobMonster(speed) {
      const r = rand(26, 33);
      const x = rand(r + 28, this.W - r - 28);
      return {
        obstacles: [
          {
            kind: 'monster_blob',
            x,
            y: -r - 28,
            r,
            speed: speed * 0.96,
            color: this._makeColor(),
            cuteFace: true,
            faceStyle: 'cheeky',
            monsterPhase: rand(0, Math.PI * 2),
            horned: Math.random() < 0.6,
          },
        ],
        gate: null,
        cooldownMult: 0.94,
      };
    }

    _pufferMonster(speed) {
      const r = rand(23, 29);
      const x = rand(r + 30, this.W - r - 30);
      return {
        obstacles: [
          {
            kind: 'monster_puffer',
            x,
            y: -r - 30,
            r,
            speed: speed * 0.94,
            color: this._makeColor(),
            cuteFace: true,
            faceStyle: 'chompy',
            angle: 0,
            rotSpeed: pick([-1, 1]) * rand(0.55, 1.05),
            nubCount: pick([8, 10]),
            monsterPhase: rand(0, Math.PI * 2),
          },
        ],
        gate: null,
        cooldownMult: 0.95,
      };
    }

    _batMonster(speed, stageId) {
      const r = 21;
      const maxAmp = this.W * 0.5 - 64;
      const amp = clamp(rand(52, Math.min(maxAmp, 105)), 42, maxAmp);
      const centerX = clamp(rand(amp + 52, this.W - amp - 52), 92, this.W - 92);
      const swaySpeed = stageId === 'expert' ? rand(2.3, 3.0) : rand(1.6, 2.2);
      return {
        obstacles: [
          {
            kind: 'monster_bat',
            x: centerX,
            baseX: centerX,
            y: -48,
            r,
            speed: speed * 0.92,
            color: this._makeColor(PASTEL_PALETTES.butter),
            cuteFace: true,
            faceStyle: 'cheeky',
            swayAmp: amp,
            swaySpeed,
            swayPhase: rand(0, Math.PI * 2),
            wingPhase: rand(0, Math.PI * 2),
          },
        ],
        gate: null,
        cooldownMult: 1.0,
      };
    }

    _cyclopsMonster(speed, stageId) {
      const w = rand(46, 56);
      const h = rand(52, 62);
      const x = rand(w * 0.6 + 24, this.W - w * 0.6 - 24);
      const swayAmp = stageId === 'easy' ? 0 : rand(0, 48);
      return {
        obstacles: [
          {
            kind: 'monster_cyclops',
            x,
            baseX: x,
            y: -h - 14,
            w,
            h,
            r: w * 0.5,
            speed: speed * 0.95,
            color: this._makeColor(),
            cuteFace: true,
            faceStyle: 'cyclops',
            monsterPhase: rand(0, Math.PI * 2),
            swayAmp: clamp(swayAmp, 0, Math.min(x - 42, this.W - x - 42)),
            swaySpeed: rand(1.3, 1.9),
            swayPhase: rand(0, Math.PI * 2),
          },
        ],
        gate: null,
        cooldownMult: 0.96,
      };
    }

    _kitsuneMonster(speed, stageId) {
      const r = rand(23, 27);
      const x = clamp(this._pickSafeGapX(r * 2 + 24, 34), 60, this.W - 60);
      const swayAmp = stageId === 'easy' ? 28 : rand(38, 68);
      return {
        obstacles: [
          {
            kind: 'monster_kitsune',
            x,
            baseX: x,
            y: -r - 22,
            r,
            speed: speed * 1.04,
            color: this._makeColor(),
            cuteFace: true,
            faceStyle: 'cheeky',
            monsterPhase: rand(0, Math.PI * 2),
            swayAmp: clamp(swayAmp, 0, Math.min(x - 36, this.W - x - 36)),
            swaySpeed: rand(2.2, 3.0),
            swayPhase: rand(0, Math.PI * 2),
          },
        ],
        gate: null,
        cooldownMult: 0.9,
      };
    }

    _jellyMonster(speed) {
      const r = rand(23, 28);
      const x = clamp(this._pickSafeGapX(r * 2 + 20, 32), 54, this.W - 54);
      return {
        obstacles: [
          {
            kind: 'monster_jelly',
            x,
            baseX: x,
            y: -r - 24,
            r,
            speed: speed * 0.92,
            color: this._makeColor(),
            cuteFace: true,
            faceStyle: 'surprised',
            monsterPhase: rand(0, Math.PI * 2),
            pulseAmp: 0.08,
            pulsePhase: rand(0, Math.PI * 2),
            swayAmp: rand(18, 42),
            swaySpeed: rand(1.4, 2.1),
            swayPhase: rand(0, Math.PI * 2),
          },
        ],
        gate: null,
        cooldownMult: 0.92,
      };
    }

    _slimeKingMonster(speed) {
      const r = rand(25, 31);
      const x = clamp(this._pickSafeGapX(r * 2 + 20, 36), 54, this.W - 54);
      return {
        obstacles: [
          {
            kind: 'monster_slime_king',
            x,
            y: -r - 24,
            r,
            speed: speed * 0.96,
            color: this._makeColor(),
            cuteFace: true,
            faceStyle: 'wink',
            monsterPhase: rand(0, Math.PI * 2),
            pulseAmp: 0.1,
            pulsePhase: rand(0, Math.PI * 2),
          },
        ],
        gate: null,
        cooldownMult: 0.94,
      };
    }

    _yetiMonster(speed, stageId) {
      const r = rand(25, 30);
      const x = clamp(this._pickSafeGapX(r * 2 + 20, 34), 56, this.W - 56);
      const swayAmp = stageId === 'easy' ? 16 : rand(26, 54);
      return {
        obstacles: [
          {
            kind: 'monster_yeti',
            x,
            baseX: x,
            y: -r - 22,
            r,
            speed: speed * 1.06,
            color: this._makeColor(),
            cuteFace: true,
            faceStyle: 'chompy',
            monsterPhase: rand(0, Math.PI * 2),
            swayAmp: clamp(swayAmp, 0, Math.min(x - 38, this.W - x - 38)),
            swaySpeed: rand(1.8, 2.5),
            swayPhase: rand(0, Math.PI * 2),
          },
        ],
        gate: null,
        cooldownMult: 0.92,
      };
    }

    _monsterDuo(speed, gapW) {
      const colorA = this._makeColor();
      const colorB = this._makeColor(colorA);
      const r = 24;
      const effectiveGap = Math.max(gapW, 114);
      const centerX = rand(116, this.W - 116);
      const leftX = clamp(centerX - effectiveGap * 0.5 - r, r + 24, this.W * 0.5 - 38);
      const rightX = clamp(centerX + effectiveGap * 0.5 + r, this.W * 0.5 + 38, this.W - r - 24);
      const y = -52;
      return {
        obstacles: [
          {
            kind: 'monster_blob',
            x: leftX,
            y,
            r,
            speed,
            color: colorA,
            cuteFace: true,
            faceStyle: 'cheeky',
            monsterPhase: 0,
            horned: true,
          },
          {
            kind: 'monster_puffer',
            x: rightX,
            y: y - 10,
            r: r - 2,
            speed,
            color: colorB,
            cuteFace: true,
            faceStyle: 'chompy',
            angle: 0,
            rotSpeed: -0.9,
            nubCount: 8,
            monsterPhase: 1.8,
          },
        ],
        gate: null,
        cooldownMult: 1.05,
      };
    }

    // ---- Special Bonus Patterns (+5 points!) ----

    _spawnSpecialPattern(stage, speed, gapW) {
      // Slightly more generous sparkle gate, rewarding precision & joy
      const bonusGap = clamp(gapW * 0.96, this.orbRadius * 2 * 2.15, 138);
      if (stage.id === 'easy' || stage.id === 'normal' || Math.random() < 0.55) {
        return this._gate(speed * 0.97, bonusGap, true);
      }

      // Special Star Tunnel: a glowing moving narrow gap framed by golden diamonds
      const groupId = this._createGroupId();
      const gapX = this._pickSafeGapX(bonusGap, 28);
      const y = -56;
      const leftW = gapX - bonusGap * 0.5;
      const rightX = gapX + bonusGap * 0.5;
      const rightW = this.W - rightX;
      const obs = [];

      if (leftW > 22) {
        obs.push({
          kind: 'pill',
          x: leftW * 0.5,
          y,
          w: leftW,
          h: 32,
          speed: speed * 0.95,
          color: SPECIAL_GOLD,
          isSpecial: true,
          cuteFace: leftW > 64,
          faceStyle: 'wink',
          groupId,
        });
      }
      if (rightW > 22) {
        obs.push({
          kind: 'pill',
          x: rightX + rightW * 0.5,
          y,
          w: rightW,
          h: 32,
          speed: speed * 0.95,
          color: SPECIAL_GOLD,
          isSpecial: true,
          cuteFace: rightW > 64,
          faceStyle: 'wink',
          groupId,
        });
      }
      // Cute floating mini diamond guards higher up framing the star lane
      const guardOffset = bonusGap * 0.5 + 32;
      if (gapX - guardOffset > 26) {
        obs.push({
          kind: 'diamond',
          x: gapX - guardOffset,
          y: y - 92,
          w: 36,
          h: 36,
          r: 18,
          speed: speed * 0.95,
          color: SPECIAL_GOLD,
          isSpecial: true,
          angle: Math.PI * 0.25,
          rotSpeed: 1.6,
          groupId,
        });
      }
      if (gapX + guardOffset < this.W - 26) {
        obs.push({
          kind: 'diamond',
          x: gapX + guardOffset,
          y: y - 92,
          w: 36,
          h: 36,
          r: 18,
          speed: speed * 0.95,
          color: SPECIAL_GOLD,
          isSpecial: true,
          angle: Math.PI * 0.25,
          rotSpeed: -1.6,
          groupId,
        });
      }

      return {
        obstacles: obs,
        gate: {
          groupId,
          y,
          speed: speed * 0.95,
          gapX,
          gapW: bonusGap,
          bonusValue: 5,
          awarded: false,
          starPulse: 0,
          label: 'STAR TUNNEL',
        },
        cooldownMult: 1.48,
      };
    }
  }

  window.DT_Patterns = {
    STAGES,
    getStageForTime,
    getLevelProfile,
    getSmoothSpeed,
    getSmoothInterval,
    PatternSpawner,
  };
})();
