/* 108 Power-Up Variants (12 Base Elements × 9 Elemental Tiers) + Mix-Together Fusion Engine */
(function () {
  const BASE_ELEMENTS = [
    { key: 'rainbow', name: 'Rainbow', icon: '🌈', color: '#ff7fb8', duration: 6.5, scoreMult: 1.5, desc: 'Smash all obstacles' },
    { key: 'giant', name: 'Giant', icon: '👻', color: '#b39af8', duration: 6.0, scoreMult: 1.5, desc: 'Huge unstoppable orb' },
    { key: 'laser', name: 'Laser', icon: '⚡', color: '#45d4f7', duration: 6.5, scoreMult: 1.4, desc: 'Auto-beam blasts ahead' },
    { key: 'magnet', name: 'Magnet', icon: '🧲', color: '#ff7676', duration: 7.5, scoreMult: 1.3, desc: 'Pulls stars & powers' },
    { key: 'shield', name: 'Shield', icon: '🛡️', color: '#5dd8a8', duration: 9.0, scoreMult: 1.2, desc: 'Blocks 1 hit & blasts' },
    { key: 'freeze', name: 'Freeze', icon: '❄️', color: '#78d8ff', duration: 6.8, scoreMult: 1.2, desc: 'Slows time & foes' },
    { key: 'nova', name: 'Nova', icon: '💥', color: '#ffa94d', duration: 7.0, scoreMult: 1.4, desc: 'Pulses smash waves' },
    { key: 'twin', name: 'Twin', icon: '👥', color: '#d48cff', duration: 8.0, scoreMult: 1.5, desc: 'Orbiting buddy smashes' },
    { key: 'shrink', name: 'Micro', icon: '🔬', color: '#6ee0b2', duration: 7.0, scoreMult: 1.6, desc: 'Tiny hitbox & grace' },
    { key: 'rocket', name: 'Rocket', icon: '🚀', color: '#ff8a5b', duration: 5.5, scoreMult: 1.8, desc: 'Blazing smash nose' },
    { key: 'gold', name: 'Midas', icon: '✨', color: '#ffcb47', duration: 8.5, scoreMult: 2.0, desc: 'Double all points' },
    { key: 'vortex', name: 'Vortex', icon: '🌀', color: '#64b8ff', duration: 7.0, scoreMult: 1.3, desc: 'Pushes foes away' },
  ];

  const TIER_STYLES = [
    { key: 'pastel', prefix: 'Pastel', tint: '#ffd6e6', durBonus: 0, multBonus: 0, badge: '' },
    { key: 'solar', prefix: 'Solar', tint: '#ffe38a', durBonus: 0.6, multBonus: 0.2, badge: '☀' },
    { key: 'lunar', prefix: 'Lunar', tint: '#cfd8ff', durBonus: 0.9, multBonus: 0.25, badge: '🌙' },
    { key: 'sakura', prefix: 'Sakura', tint: '#ffadd2', durBonus: 0.7, multBonus: 0.2, badge: '🌸' },
    { key: 'glacial', prefix: 'Glacial', tint: '#c2f7ff', durBonus: 1.0, multBonus: 0.3, badge: '❄' },
    { key: 'neon', prefix: 'Neon', tint: '#6ef2ff', durBonus: 0.8, multBonus: 0.35, badge: '⚡' },
    { key: 'honey', prefix: 'Honey', tint: '#ffce78', durBonus: 1.2, multBonus: 0.3, badge: '🍯' },
    { key: 'prism', prefix: 'Prism', tint: '#f3b8ff', durBonus: 1.4, multBonus: 0.45, badge: '💎' },
    { key: 'mythic', prefix: 'Mythic', tint: '#ffea80', durBonus: 1.8, multBonus: 0.6, badge: '👑' },
  ];

  // Generate exactly 12 × 9 = 108 unique named Power-Up Variants!
  const POWER_VARIANTS = [];
  for (let e = 0; e < BASE_ELEMENTS.length; e++) {
    const base = BASE_ELEMENTS[e];
    for (let t = 0; t < TIER_STYLES.length; t++) {
      const tier = TIER_STYLES[t];
      POWER_VARIANTS.push({
        id: `${tier.key}_${base.key}`,
        type: base.key,
        tier: tier.key,
        name: `${tier.prefix} ${base.name}`,
        shortName: base.name,
        icon: base.icon,
        badge: tier.badge,
        color: base.color,
        tint: tier.tint,
        duration: +(base.duration + tier.durBonus).toFixed(1),
        scoreMult: +(base.scoreMult + tier.multBonus).toFixed(2),
        desc: base.desc,
        tierIndex: t,
        effects: [base.key],
      });
    }
  }

  // Handcrafted legendary combo fusions (mixing any 2 elements unlocks dramatic hybrid outputs!)
  const SPECIAL_FUSIONS = {
    'giant+rainbow': { name: 'Titan Rainbow', icon: '🦄', color: '#ff70c8', bonusMult: 3.0, desc: 'Giant rainbow wrecking ball!' },
    'laser+rainbow': { name: 'Prismatic Hyperbeam', icon: '🌠', color: '#5ce6ff', bonusMult: 3.2, desc: 'Rainbow beam blasts everything!' },
    'giant+laser': { name: 'Colossus Cannon', icon: '🤖', color: '#a58aff', bonusMult: 3.0, desc: 'Giant ghost + auto-laser!' },
    'freeze+nova': { name: 'Blizzard Shatter', icon: '🥶', color: '#78e8ff', bonusMult: 2.8, desc: 'Freezes & shatters every wave!' },
    'magnet+gold': { name: 'Treasure Cyclone', icon: '💰', color: '#ffcb47', bonusMult: 3.5, desc: 'Pulls stars at 3.5× score!' },
    'laser+twin': { name: 'Orbital Twin Beam', icon: '🛸', color: '#c48aff', bonusMult: 3.0, desc: 'Double beam + smashing clone!' },
    'rocket+shield': { name: 'Aegis Meteor', icon: '☄️', color: '#ff9658', bonusMult: 3.0, desc: 'Armored unstoppable comet!' },
    'gold+rainbow': { name: 'Midas Supernova', icon: '👑', color: '#ffcb47', bonusMult: 4.0, desc: '4× Golden rainbow smash!' },
    'giant+vortex': { name: 'Galactic Leviathan', icon: '🐋', color: '#6cb8ff', bonusMult: 2.9, desc: 'Giant swirl smashes & deflects!' },
    'freeze+shrink': { name: 'Chrono Fairy', icon: '🦋', color: '#72f0c8', bonusMult: 2.6, desc: 'Slow-mo tiny nimble Pip!' },
    'nova+rainbow': { name: 'Starburst Festival', icon: '🎆', color: '#ff8da6', bonusMult: 3.2, desc: 'Rainbow shockwaves smash wide!' },
    'magnet+giant': { name: 'Gravity Titan', icon: '🕳️', color: '#a88cff', bonusMult: 3.1, desc: 'Giant vacuum orb pulls & crushes!' },
    'shield+twin': { name: 'Guardian Duo', icon: '💫', color: '#5dd8a8', bonusMult: 2.5, desc: 'Shielded Pip + smashing twin!' },
    'rocket+laser': { name: 'Solar Lance', icon: '🔥', color: '#ff7b4a', bonusMult: 3.3, desc: 'Rocket spear + blazing laser!' },
    'gold+twin': { name: 'Fortune Twins', icon: '🌟', color: '#ffd166', bonusMult: 3.2, desc: 'Twin orb double-point frenzy!' },
    'vortex+laser': { name: 'Tempest Coil', icon: '🌪️', color: '#45d4f7', bonusMult: 2.9, desc: 'Deflecting vortex + zap beam!' },
  };

  function pickPowerVariant(worldIndex = 0, level = 0) {
    // Higher worlds & higher levels unlock higher-tier variants more frequently!
    const progressBias = Math.min(TIER_STYLES.length - 1, Math.floor((worldIndex * 0.7 + level / 220)));
    const base = BASE_ELEMENTS[Math.floor(Math.random() * BASE_ELEMENTS.length)];
    // Weight tier around progressBias while keeping every variant possible
    let tierIdx = Math.floor(Math.random() * TIER_STYLES.length);
    if (Math.random() < 0.55) {
      tierIdx = Math.max(0, Math.min(TIER_STYLES.length - 1, progressBias + (Math.random() < 0.5 ? 0 : -1)));
    }
    const id = `${TIER_STYLES[tierIdx].key}_${base.key}`;
    return POWER_VARIANTS.find((v) => v.id === id) || POWER_VARIANTS[0];
  }

  function fusePowerVariants(activePower, incomingVariant) {
    if (!activePower) {
      return {
        ...incomingVariant,
        timer: incomingVariant.duration,
        effects: [incomingVariant.type],
        isFusion: false,
        fusionCount: 0,
        shieldCharges: incomingVariant.type === 'shield' ? 1 : 0,
      };
    }

    const combinedEffects = Array.from(new Set([...(activePower.effects || [activePower.type]), incomingVariant.type]));
    // Look up handcrafted fusion name if pair matches
    let special = null;
    const keys = [activePower.type, incomingVariant.type].sort();
    const pairKey = `${keys[0]}+${keys[1]}`;
    if (SPECIAL_FUSIONS[pairKey]) {
      special = SPECIAL_FUSIONS[pairKey];
    }

    const fusionCount = (activePower.fusionCount || 0) + 1;
    const newName = special
      ? special.name
      : `${activePower.shortName || activePower.name.split(' ').pop()} + ${incomingVariant.shortName}`;
    const newIcon = special ? special.icon : '⚗️';
    const newColor = special ? special.color : incomingVariant.color;
    // STRICT FINITE TIMER: Add at most +2.2s remaining time, capped at 8.5s total so powers never become everlasting!
    const remaining = Number.isFinite(activePower.timer) ? Math.max(0, activePower.timer) : 0;
    const newDuration = 8.5;
    const newTimer = Math.min(8.5, remaining + 2.2);
    const newMult = +(
      special
        ? Math.max(special.bonusMult, (activePower.scoreMult || 1) + 0.5)
        : Math.min(5.0, Math.max(activePower.scoreMult || 1, incomingVariant.scoreMult) + 0.55)
    ).toFixed(2);

    return {
      id: `${activePower.id}+${incomingVariant.id}`,
      type: combinedEffects.includes('rainbow')
        ? 'rainbow'
        : combinedEffects.includes('giant')
        ? 'giant'
        : incomingVariant.type,
      name: newName,
      shortName: newName,
      icon: newIcon,
      badge: '✦',
      color: newColor,
      tint: incomingVariant.tint,
      duration: newDuration,
      timer: newTimer,
      scoreMult: newMult,
      desc: special ? special.desc : `${combinedEffects.length}× Mixed Power!`,
      effects: combinedEffects,
      isFusion: true,
      fusionCount,
      shieldCharges:
        (activePower.shieldCharges || 0) + (incomingVariant.type === 'shield' ? 1 : 0),
    };
  }

  window.DT_PowerUps = {
    BASE_ELEMENTS,
    TIER_STYLES,
    POWER_VARIANTS,
    SPECIAL_FUSIONS,
    pickPowerVariant,
    fusePowerVariants,
  };
})();
