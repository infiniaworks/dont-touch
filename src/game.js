/* Don't Touch — Cute & Simple Hyper-Casual Arcade Game */
(function () {
  const { STAGES, getStageForTime, getLevelProfile, getSmoothInterval, PatternSpawner } = window.DT_Patterns;
  const { WORLDS, ROUTE_LABELS, CREATURE_STYLES, WORLD_STORIES, getWorldByIndex, getWorldWeather, getWorldCheckpointStory, drawWorldPlanet } = window.DT_Worlds || {
    WORLDS: [{ id: 'pastel_sky', index: 0, name: 'Pastel Sky', shortName: 'Sky', icon: '☁️', maxLevel: 999, routeMode: 'vertical', skyTop: '#ffefe6', skyBot: '#dff1ff', accent: '#ff8da6', islandTop: '#a8e3a8', islandRim: '#76c27e', weatherPool: ['sunny'] }],
    ROUTE_LABELS: { vertical: { name: 'Vertical', icon: '⬇️' }, horizontal: { name: 'Horizontal', icon: '➡️' }, pan_route: { name: 'Panning', icon: '🎥' }, tilt_3d: { name: '3D Route', icon: '🧭' } },
    CREATURE_STYLES: {},
    WORLD_STORIES: {},
    getWorldByIndex: () => ({ id: 'pastel_sky', index: 0, name: 'Pastel Sky', shortName: 'Sky', icon: '☁️', maxLevel: 999, routeMode: 'vertical', skyTop: '#ffefe6', skyBot: '#dff1ff', accent: '#ff8da6', islandTop: '#a8e3a8', islandRim: '#76c27e', weatherPool: ['sunny'] }),
    getWorldWeather: () => 'sunny',
    getWorldCheckpointStory: () => null,
  };
  const { pickPowerVariant, fusePowerVariants, POWER_VARIANTS } = window.DT_PowerUps || {
    pickPowerVariant: () => null,
    fusePowerVariants: () => null,
    POWER_VARIANTS: [],
  };
  const {
    STRIPE_COIN_LINKS,
    COIN_PACKS,
    WARDROBE_ITEMS,
    DEFAULT_EQUIPPED,
    getItem: getWardrobeItem,
    getItemsBySlot: getWardrobeSlot,
    getCoinPack,
  } = window.DT_Wardrobe || {
    STRIPE_COIN_LINKS: {},
    COIN_PACKS: [],
    WARDROBE_ITEMS: [],
    DEFAULT_EQUIPPED: { color: 'col_pink', hat: 'hat_none', outfit: 'outfit_none', eyes: 'eyes_classic' },
    getItem: () => null,
    getItemsBySlot: () => [],
    getCoinPack: () => null,
  };
  const STORAGE_WORLD_PROGRESS_KEY = 'dont_touch_world_progress_v1';
  const STORAGE_COINS_KEY = 'dont_touch_coins_v1';
  const STORAGE_OWNED_COSTUMES_KEY = 'dont_touch_owned_costumes_v1';
  const STORAGE_EQUIPPED_COSTUME_KEY = 'dont_touch_equipped_costume_v1';
  const audio = window.DT_Audio;
  const onlineBoard = window.DT_Leaderboard;

  function triggerHaptic(type) {
    try {
      const bridge = window.AndroidBridge;
      if (!bridge) return;
      if (type === 'bonus' && typeof bridge.hapticBonus === 'function') bridge.hapticBonus();
      else if (type === 'hit' && typeof bridge.hapticHit === 'function') bridge.hapticHit();
      else if (typeof bridge.hapticTap === 'function') bridge.hapticTap();
    } catch (_) {}
  }

  const STORAGE_BEST_KEY = 'dont_touch_best_v1';
  const STORAGE_HISTORY_KEY = 'dont_touch_history_v1';
  const STORAGE_NICKNAME_KEY = 'dont_touch_nickname_v1';
  const STORAGE_ADS_REMOVED_KEY = 'dont_touch_ads_removed_v1';
  const STORAGE_LEVEL_KEY = 'dont_touch_level_v1';
  const STORAGE_CHECKPOINT_KEY = 'dont_touch_checkpoint_v1';
  const STORAGE_MAX_LEVEL_KEY = 'dont_touch_max_level_v1';
  const STORAGE_SELECTED_LEVEL_KEY = 'dont_touch_selected_level_v1';
  const STORAGE_STORY_SEEN_KEY = 'dont_touch_story_seen_v1';
  const STORAGE_ENDING_SEEN_KEY = 'dont_touch_ending_seen_v1';
  const MAX_LEVEL = 999;
  const POINTS_PER_LEVEL = 40; // Longer, richer levels (~25-40s each, 4x slower than before!)
  const CHECKPOINT_INTERVAL = 5; // Checkpoints save every 5 levels (Lv. 0, 5, 10, 15, ..., 995, 999)

  const SKY_THEMES = [
    { name: 'Morning Peach', top: '#fff3eb', bottom: '#e7f5ff' },
    { name: 'Sakura Breeze', top: '#ffeaf2', bottom: '#f5ebff' },
    { name: 'Mint Meadow', top: '#ebfff4', bottom: '#e6f5ff' },
    { name: 'Lemon Soda', top: '#fff9df', bottom: '#ffeef5' },
    { name: 'Lavender Dusk', top: '#efeaff', bottom: '#ffeef6' },
    { name: 'Cotton Sky', top: '#e4f4ff', bottom: '#f7ecff' },
    { name: 'Coral Sunset', top: '#ffe8e0', bottom: '#efe5ff' },
    { name: 'Honey Cloud', top: '#fff2d8', bottom: '#e8f4ff' },
    { name: 'Ocean Pearl', top: '#e0f8f7', bottom: '#e8efff' },
    { name: 'Berry Dream', top: '#fce6f4', bottom: '#e4e6ff' },
    { name: 'Twilight Glow', top: '#e8e2ff', bottom: '#ffe6f0' },
    { name: 'Apricot Mist', top: '#fff0e2', bottom: '#e6f8f1' },
  ];

  const INTRO_STORY = [
    {
      badge: 'PROLOGUE · LV. 0',
      emoji: '🫧',
      title: 'Meet Pip, the Glow-Orb',
      text: 'Born in the quiet Pastel Sky, Pip carries a tiny starlight bubble-heart that glows brighter the further it flies.',
    },
    {
      badge: 'WHY DON\'T TOUCH?',
      emoji: '💓',
      title: 'Too Fragile to Bump!',
      text: 'Pip\'s shimmer is so delicate that one bump from a cheeky sky-critter pops its light! That\'s why you must never touch them.',
    },
    {
      badge: 'LV. 0 → LV. 999',
      emoji: '🌟',
      title: 'Reach the Heartlight Star',
      text: 'Dodge monsters, grab power-ups, and travel from Lv. 0 all the way to Lv. 999 to help Pip grow strong and share its glow!',
    },
  ];

  const ENDING_STORY = [
    {
      badge: 'FINALE · LV. 999',
      emoji: '👑',
      title: 'You Did It!',
      text: 'After 999 glowing skies and countless cheeky monsters, Pip finally reached the shimmering Heartlight Star!',
    },
    {
      badge: 'THE SECRET',
      emoji: '💖',
      title: 'Pip Wasn\'t Weak',
      text: 'Every close dodge and gentle journey taught Pip\'s fragile bubble-heart how to shine brave, warm, and unbreakable.',
    },
    {
      badge: 'THANK YOU!',
      emoji: '✨',
      title: 'Guardian of the Sky',
      text: 'Pip now wears a golden star crown and lights the Pastel Sky forever. Keep playing Endless Mode to guard the skies!',
    },
  ];

  // Full Storybook Library spanning Lv. 0 → Lv. 999 + Closing Book Epilogue
  const STORY_CHAPTERS = [
    {
      id: 'intro',
      unlockLv: 0,
      icon: '🫧',
      kicker: 'Prologue · Lv. 0',
      title: 'Meet Pip, the Glow-Orb',
      teaser: 'Why Pip\'s fragile bubble-heart must never be touched.',
      mode: 'intro',
      townId: 'peach',
      pages: INTRO_STORY,
    },
    {
      id: 'ch_meadow',
      unlockLv: 10,
      icon: '🏡',
      kicker: 'Chapter 1 · Lv. 10',
      title: 'Whispers in Peach Meadow',
      teaser: 'Pip leaves the quiet clouds and meets the green hills.',
      mode: 'chapter',
      townId: 'peach',
      pages: [
        {
          badge: 'CHAPTER 1 · LV. 10',
          emoji: '🏡',
          title: 'Whispers in Peach Meadow',
          text: 'At Lv. 10, soft grass hills appeared below the clouds. Pip watched tiny leaf-sprout cottages glow warmly in the morning sun.',
        },
        {
          badge: 'CHAPTER 1 · LV. 10',
          emoji: '🌿',
          title: 'A Gentle Breeze',
          text: 'Even the cheeky Blobs only meant to play tag. With every happy dodge, Pip\'s tiny starlight grew steadier.',
        },
      ],
    },
    {
      id: 'ch_sakura',
      unlockLv: 50,
      icon: '🌸',
      kicker: 'Chapter 2 · Lv. 50',
      title: 'Lanterns of Sakura Village',
      teaser: 'Falling pink petals and playful Lantern Foxes.',
      mode: 'chapter',
      townId: 'sakura',
      pages: [
        {
          badge: 'CHAPTER 2 · LV. 50',
          emoji: '🌸',
          title: 'Under Falling Blossoms',
          text: 'Pink petals swirled across the sky as Pip drifted past wooden torii gates and paper lanterns glowing like tiny peaches.',
        },
        {
          badge: 'CHAPTER 2 · LV. 50',
          emoji: '🦊',
          title: 'The Lantern Foxes',
          text: 'Mischievous Lantern Foxes danced between the branches, wearing blossoms in their fur and laughing as Pip zipped by.',
        },
      ],
    },
    {
      id: 'ch_mint',
      unlockLv: 150,
      icon: '⛵',
      kicker: 'Chapter 3 · Lv. 150',
      title: 'Songs of Mint Harbor',
      teaser: 'Salt air, striped lighthouses, and Bubble Jellies.',
      mode: 'chapter',
      townId: 'mint',
      pages: [
        {
          badge: 'CHAPTER 3 · LV. 150',
          emoji: '⛵',
          title: 'Across the Pastel Sea',
          text: 'Below Pip rolled sparkling mint waves where tiny sailboats bobbed beside a cheerful striped lighthouse.',
        },
        {
          badge: 'CHAPTER 3 · LV. 150',
          emoji: '🪼',
          title: 'Sea Breeze Friends',
          text: 'Floaty Bubble Jellies rose on warm ocean spray, wearing neat sailor caps as they guided Pip toward higher clouds.',
        },
      ],
    },
    {
      id: 'ch_candy',
      unlockLv: 300,
      icon: '🏰',
      kicker: 'Chapter 4 · Lv. 300',
      title: 'Towers of Candy Citadel',
      teaser: 'Lilac spires, sweet bows, and bouncy Royal Slimes.',
      mode: 'chapter',
      townId: 'candy',
      pages: [
        {
          badge: 'CHAPTER 4 · LV. 300',
          emoji: '🏰',
          title: 'The Sweet Skyline',
          text: 'Lilac castle spires rose like frosted sugar cones, fluttering golden pennants in the starlit sky.',
        },
        {
          badge: 'CHAPTER 4 · LV. 300',
          emoji: '👑',
          title: 'Bouncy Royal Slimes',
          text: 'Proud Royal Slimes crowned with butter icing challenged Pip to dance higher — and Pip giggled straight past them!',
        },
      ],
    },
    {
      id: 'ch_honey',
      unlockLv: 500,
      icon: '🎈',
      kicker: 'Chapter 5 · Lv. 500',
      title: 'Halfway in Honey Clouds',
      teaser: 'Warm amber sunbeams & hot-air balloons at the midpoint.',
      mode: 'chapter',
      townId: 'honey',
      pages: [
        {
          badge: 'CHAPTER 5 · LV. 500',
          emoji: '🎈',
          title: 'Halfway Home',
          text: 'Golden sunbeams painted the sky like honey. Pip rested for a heartbeat beside drifting hot-air balloons, already halfway to 999!',
        },
        {
          badge: 'CHAPTER 5 · LV. 500',
          emoji: '☀️',
          title: 'Stronger Than Before',
          text: 'Looking back across five floating towns, Pip realized the fragile little light inside felt warm and brave now.',
        },
      ],
    },
    {
      id: 'ch_aurora',
      unlockLv: 700,
      icon: '🔮',
      kicker: 'Chapter 6 · Lv. 700',
      title: 'Brave Through the Frost',
      teaser: 'Waving auroras, snow peaks, and cozy Frost Yetis.',
      mode: 'chapter',
      townId: 'aurora',
      pages: [
        {
          badge: 'CHAPTER 6 · LV. 700',
          emoji: '❄️',
          title: 'Snow Above the Clouds',
          text: 'Cold snowflakes brushed Pip\'s rosy cheeks beneath shimmering mint-and-violet Aurora ribbons.',
        },
        {
          badge: 'CHAPTER 6 · LV. 700',
          emoji: '☃️',
          title: 'Cozy Little Beanies',
          text: 'Even the fluffy Frost Yetis wore knitted winter beanies against the breeze, cheering softly as Pip kept climbing.',
        },
      ],
    },
    {
      id: 'ch_gate',
      unlockLv: 900,
      icon: '🌟',
      kicker: 'Chapter 7 · Lv. 900',
      title: 'The Star in Sight',
      teaser: 'Every sky realm lights a lantern for Pip\'s final stretch.',
      mode: 'chapter',
      townId: 'heartlight',
      pages: [
        {
          badge: 'CHAPTER 7 · LV. 900',
          emoji: '🌟',
          title: 'Heartlight Castle Ahead',
          text: 'At last, the radiant golden palace appeared above a sea of pearl clouds, glowing brighter with every second.',
        },
        {
          badge: 'CHAPTER 7 · LV. 900',
          emoji: '💫',
          title: 'Cheered From Below',
          text: 'From Peach Meadow to Aurora Spire, tiny lanterns floated upward — every town Pip visited was cheering for the finish!',
        },
      ],
    },
    {
      id: 'ending',
      unlockLv: 999,
      icon: '👑',
      kicker: 'Finale · Lv. 999',
      title: 'Heartlight Star & Crown',
      teaser: 'Pip completes the 999-level journey and shines forever.',
      mode: 'ending',
      townId: 'heartlight',
      pages: ENDING_STORY,
    },
    {
      id: 'close_book',
      unlockLv: 999,
      icon: '📕',
      kicker: 'Epilogue · The End',
      title: 'Closing the Storybook',
      teaser: 'A gentle farewell as Pip closes the final golden page.',
      mode: 'close_book',
      townId: 'heartlight',
      isEpilogue: true,
      pages: [
        {
          badge: 'THE END · EPILOGUE',
          emoji: '📖',
          title: 'The Last Page',
          text: 'Pip tucked its tiny golden crown beside the Heartlight Star and smiled softly down at every cloud below.',
        },
        {
          badge: 'CLOSED BOOK',
          emoji: '💖',
          title: 'Thank You for Flying!',
          text: 'The storybook gently closes with a warm golden seal — yet whenever you open it again, Pip will be waiting in the sky.',
        },
      ],
    },
  ];

  const MILESTONE_LINES = {
    10: 'Lv. 10 — Pip feels your kindness!',
    25: 'Lv. 25 — The breeze hums a new song!',
    50: 'Lv. 50 — Pip\'s bubble-heart shines warmer!',
    100: 'Lv. 100 — The clouds remember your glow!',
    250: 'Lv. 250 — Halfway to the silver moon!',
    500: 'Lv. 500 — Halfway home, little Pip!',
    750: 'Lv. 750 — Starlight calls ahead!',
    900: 'Lv. 900 — The Heartlight Star is in sight!',
  };

  // 7 distinct illustrated Floating Town Realms across Lv. 0 → Lv. 999
  const MAP_TOWNS = [
    {
      id: 'peach',
      name: 'Peach Meadow',
      min: 0,
      max: 49,
      skyTop: '#ffefe6',
      skyBot: '#dff1ff',
      islandTop: '#a8e3a8',
      islandRim: '#76c27e',
      accent: '#ff8da6',
      pathCol: '#ffffff',
      icon: '🏡',
    },
    {
      id: 'sakura',
      name: 'Sakura Village',
      min: 50,
      max: 149,
      skyTop: '#ffe4ef',
      skyBot: '#f3e7ff',
      islandTop: '#b7e6b8',
      islandRim: '#f49ebe',
      accent: '#ff77a8',
      pathCol: '#fff5fa',
      icon: '🌸',
    },
    {
      id: 'mint',
      name: 'Mint Harbor',
      min: 150,
      max: 299,
      skyTop: '#d7f9f1',
      skyBot: '#dff0ff',
      islandTop: '#9de5d5',
      islandRim: '#58c0ad',
      accent: '#3ab8c4',
      pathCol: '#f2ffff',
      icon: '⛵',
    },
    {
      id: 'candy',
      name: 'Candy Citadel',
      min: 300,
      max: 499,
      skyTop: '#efe2ff',
      skyBot: '#ffe6f2',
      islandTop: '#d6c6ff',
      islandRim: '#a98ef5',
      accent: '#ff78c4',
      pathCol: '#fff9ff',
      icon: '🏰',
    },
    {
      id: 'honey',
      name: 'Honey Clouds',
      min: 500,
      max: 699,
      skyTop: '#fff3ce',
      skyBot: '#ffe4e1',
      islandTop: '#ffe29c',
      islandRim: '#e9ad49',
      accent: '#ff9b42',
      pathCol: '#fffdf3',
      icon: '🎈',
    },
    {
      id: 'aurora',
      name: 'Aurora Spire',
      min: 700,
      max: 899,
      skyTop: '#d5dbff',
      skyBot: '#e8e0ff',
      islandTop: '#b9c9ff',
      islandRim: '#7e93eb',
      accent: '#5be2d1',
      pathCol: '#f3f7ff',
      icon: '🔮',
    },
    {
      id: 'heartlight',
      name: 'Heartlight Castle',
      min: 900,
      max: 999,
      skyTop: '#fff5d9',
      skyBot: '#ffe6f4',
      islandTop: '#ffe9b2',
      islandRim: '#f3be53',
      accent: '#ffca44',
      pathCol: '#ffffff',
      icon: '👑',
    },
  ];

  function getTownForLevel(lv) {
    for (let i = MAP_TOWNS.length - 1; i >= 0; i--) {
      if (lv >= MAP_TOWNS[i].min) return MAP_TOWNS[i];
    }
    return MAP_TOWNS[0];
  }

  const WEATHER_META = {
    sunny: { label: 'Sunny', icon: '☀️', topTint: '#fff7e0', botTint: '#e6f6ff', alpha: 0.14 },
    cloudy: { label: 'Cloudy', icon: '☁️', topTint: '#e4eaf5', botTint: '#eef2f9', alpha: 0.22 },
    windy: { label: 'Windy', icon: '🍃', topTint: '#eaf8f3', botTint: '#e4f2ff', alpha: 0.12 },
    rainy: { label: 'Rainy', icon: '🌧️', topTint: '#cfdcef', botTint: '#dfe8f5', alpha: 0.26 },
    snowy: { label: 'Snowy', icon: '❄️', topTint: '#dce8ff', botTint: '#f2f7ff', alpha: 0.24 },
    petals: { label: 'Petals', icon: '🌸', topTint: '#ffe8f1', botTint: '#f7ecff', alpha: 0.12 },
    sea_breeze: { label: 'Sea Breeze', icon: '🌊', topTint: '#d6f5f2', botTint: '#dff0ff', alpha: 0.14 },
    starfall: { label: 'Starlight', icon: '✨', topTint: '#e4e0ff', botTint: '#ffeef8', alpha: 0.18 },
  };

  const TOWN_WEATHER_POOLS = {
    peach: ['sunny', 'windy', 'cloudy', 'rainy', 'sunny', 'windy'],
    sakura: ['petals', 'petals', 'windy', 'cloudy', 'rainy', 'sunny'],
    mint: ['sea_breeze', 'sea_breeze', 'cloudy', 'rainy', 'windy', 'sunny'],
    candy: ['sunny', 'cloudy', 'starfall', 'windy', 'rainy', 'petals'],
    honey: ['sunny', 'windy', 'sunny', 'cloudy', 'starfall', 'rainy'],
    aurora: ['snowy', 'snowy', 'windy', 'starfall', 'cloudy', 'snowy'],
    heartlight: ['starfall', 'sunny', 'starfall', 'petals', 'snowy', 'windy'],
  };

  function getLevelWeather(lv, town) {
    const t = town || getTownForLevel(lv);
    const pool = TOWN_WEATHER_POOLS[t.id] || ['sunny', 'cloudy', 'windy'];
    // Deterministic per-level mix so each level feels like a distinct place every visit
    const hash = Math.abs((lv * 31 + t.min * 7 + (lv >> 1) * 13) % pool.length);
    const type = pool[hash];
    return { type, ...WEATHER_META[type] };
  }

  function lerpColorRgb(c1, c2, t) {
    return {
      r: lerp(c1.r, c2.r, t),
      g: lerp(c1.g, c2.g, t),
      b: lerp(c1.b, c2.b, t),
    };
  }
  const MAX_HISTORY_ENTRIES = 20;

  // Website Stripe checkout config (Android always uses Google Play Billing "remove_ads_coffee").
  // Create a Stripe Payment Link for this Price ID and paste the https://buy.stripe.com/... URL below.
  // See STRIPE_SETUP.md for exact 1-minute steps.
  const STRIPE_CONFIG = {
    productId: 'prod_Vrwfhm9pR6oVL6',
    priceId: 'price_1UqCmUDNth5LolmHLXqHUF3H',
    paymentLinkUrl: 'https://buy.stripe.com/6oU14n8EIfUr9Y03072kw01',
  };
  const LOGICAL_W = 400;
  const WALL_PAD = 10;
  const ORB_RADIUS = 19;
  const ORB_HIT_RADIUS = 14.5; // Slightly forgiving hitbox for fun near-misses
  const HIT_PAUSE_DURATION = 0.62;
  const ADS_EVERY_N_RUNS = 3;

  // Distinct clash scores awarded when Pip smashes obstacles during a power-up!
  const SMASH_SCORES = {
    pill: { pts: 2, color: '#ff6f96', badge: '' },
    circle: { pts: 2, color: '#ff6f96', badge: '' },
    diamond: { pts: 2, color: '#00a8cc', badge: '' },
    triangle: { pts: 2, color: '#7b5ce6', badge: '' },
    monster_blob: { pts: 3, color: '#1fa672', badge: '' },
    monster_puffer: { pts: 4, color: '#e6557d', badge: '' },
    monster_cyclops: { pts: 4, color: '#7b5ce6', badge: '' },
    monster_bat: { pts: 5, color: '#0095c7', badge: '!' },
    monster_jelly: { pts: 5, color: '#18a6a6', badge: '!' },
    monster_kitsune: { pts: 6, color: '#e67822', badge: '✦' },
    monster_yeti: { pts: 7, color: '#4668e0', badge: '❄' },
    monster_slime_king: { pts: 8, color: '#d48c00', badge: '👑' },
  };

  const POWERUP_CONFIG = {
    rainbow: { label: 'Rainbow', icon: '🌈', duration: 6.5, color: '#ff7fb8' },
    giant: { label: 'Giant Ghost', icon: '👻', duration: 6.0, color: '#b39af8' },
    laser: { label: 'Laser Beam', icon: '⚡', duration: 6.5, color: '#45d4f7' },
  };
  const POWERUP_TYPES = Object.keys(POWERUP_CONFIG);

  // Color helpers for smooth sky transitions between stages
  function hexToRgb(hex) {
    const clean = hex.replace('#', '');
    return {
      r: parseInt(clean.slice(0, 2), 16),
      g: parseInt(clean.slice(2, 4), 16),
      b: parseInt(clean.slice(4, 6), 16),
    };
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
  }

  function rgbCss(c) {
    return `rgb(${Math.round(c.r)}, ${Math.round(c.g)}, ${Math.round(c.b)})`;
  }

  function drawRoundedRect(ctx, x, y, w, h, r) {
    const rr = Math.min(r, w * 0.5, h * 0.5);
    ctx.beginPath();
    ctx.moveTo(x + rr, y);
    ctx.lineTo(x + w - rr, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + rr);
    ctx.lineTo(x + w, y + h - rr);
    ctx.quadraticCurveTo(x + w, y + h, x + w - rr, y + h);
    ctx.lineTo(x + rr, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - rr);
    ctx.lineTo(x, y + rr);
    ctx.quadraticCurveTo(x, y, x + rr, y);
    ctx.closePath();
  }

  function drawStar(ctx, cx, cy, spikes, outerR, innerR, rot = 0) {
    ctx.beginPath();
    for (let i = 0; i < spikes * 2; i++) {
      const r = i % 2 === 0 ? outerR : innerR;
      const a = rot + (i * Math.PI) / spikes - Math.PI * 0.5;
      const px = cx + Math.cos(a) * r;
      const py = cy + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
  }

  // Geometry collision helpers (in logical arena space)
  function pointToSegmentDistSq(px, py, ax, ay, bx, by) {
    const abx = bx - ax;
    const aby = by - ay;
    const lenSq = abx * abx + aby * aby;
    if (lenSq === 0) return (px - ax) * (px - ax) + (py - ay) * (py - ay);
    const t = clamp(((px - ax) * abx + (py - ay) * aby) / lenSq, 0, 1);
    const cx = ax + abx * t;
    const cy = ay + aby * t;
    return (px - cx) * (px - cx) + (py - cy) * (py - cy);
  }

  function pointInTriangle(px, py, a, b, c) {
    const d1 = (px - b.x) * (a.y - b.y) - (a.x - b.x) * (py - b.y);
    const d2 = (px - c.x) * (b.y - c.y) - (b.x - c.x) * (py - c.y);
    const d3 = (px - a.x) * (c.y - a.y) - (c.x - a.x) * (py - a.y);
    const hasNeg = d1 < 0 || d2 < 0 || d3 < 0;
    const hasPos = d1 > 0 || d2 > 0 || d3 > 0;
    return !(hasNeg && hasPos);
  }

  function getTriangleVertices(ob, scale = 1) {
    const r = ob.r * scale;
    const angle = ob.angle || 0;
    const verts = [];
    for (let i = 0; i < 3; i++) {
      // Pointing downward by default (+PI/2) so cute tip faces player
      const a = angle + Math.PI * 0.5 + (i * Math.PI * 2) / 3;
      verts.push({
        x: ob.x + Math.cos(a) * r,
        y: ob.y + Math.sin(a) * r,
      });
    }
    return verts;
  }

  function distanceToObstacle(px, py, ob) {
    if (
      ob.kind === 'circle' ||
      ob.kind === 'monster_blob' ||
      ob.kind === 'monster_puffer' ||
      ob.kind === 'monster_bat' ||
      ob.kind === 'monster_kitsune' ||
      ob.kind === 'monster_jelly' ||
      ob.kind === 'monster_slime_king' ||
      ob.kind === 'monster_yeti'
    ) {
      const dx = px - ob.x;
      const dy = py - ob.y;
      const r = ob.renderR || ob.r;
      // Decorative wings/horns/ears/nubs/tentacles stay outside hitbox for fair dodges
      return Math.hypot(dx, dy) - r * (ob.kind === 'monster_bat' || ob.kind === 'monster_jelly' ? 0.9 : 0.96);
    }

    if (ob.kind === 'monster_cyclops') {
      const cr = ob.w * 0.44;
      const hw = Math.max(1, ob.w * 0.48 - cr);
      const hh = Math.max(1, ob.h * 0.46 - cr);
      const cx = clamp(px - ob.x, -hw, hw);
      const cy = clamp(py - ob.y, -hh, hh);
      return Math.hypot((px - ob.x) - cx, (py - ob.y) - cy) - cr;
    }

    if (ob.kind === 'pill' || ob.kind === 'diamond') {
      const angle = ob.angle || 0;
      const cos = Math.cos(-angle);
      const sin = Math.sin(-angle);
      const lx = (px - ob.x) * cos - (py - ob.y) * sin;
      const ly = (px - ob.x) * sin + (py - ob.y) * cos;
      const cr = ob.kind === 'pill' ? Math.min(ob.h * 0.45, ob.w * 0.35) : 10;
      const hw = Math.max(1, ob.w * 0.5 - cr);
      const hh = Math.max(1, ob.h * 0.5 - cr);
      const cx = clamp(lx, -hw, hw);
      const cy = clamp(ly, -hh, hh);
      return Math.hypot(lx - cx, ly - cy) - cr;
    }

    if (ob.kind === 'triangle') {
      const verts = getTriangleVertices(ob, 0.86);
      if (pointInTriangle(px, py, verts[0], verts[1], verts[2])) return -10;
      const d0 = pointToSegmentDistSq(px, py, verts[0].x, verts[0].y, verts[1].x, verts[1].y);
      const d1 = pointToSegmentDistSq(px, py, verts[1].x, verts[1].y, verts[2].x, verts[2].y);
      const d2 = pointToSegmentDistSq(px, py, verts[2].x, verts[2].y, verts[0].x, verts[0].y);
      return Math.sqrt(Math.min(d0, d1, d2)) - 4;
    }

    return 999;
  }

  class DontTouchGame {
    constructor() {
      this.canvas = document.getElementById('gameCanvas');
      this.ctx = this.canvas.getContext('2d');
      this.arenaFrame = document.getElementById('arenaFrame');

      // UI references
      this.hud = document.getElementById('hud');
      this.scoreEl = document.getElementById('scoreValue');
      this.bestMiniEl = document.getElementById('bestMiniValue');
      this.stagePill = document.getElementById('stagePill');
      this.stageDot = document.getElementById('stageDot');
      this.stageLabel = document.getElementById('stageLabel');
      this.levelValueEl = document.getElementById('levelValue');
      this.levelProgressFill = document.getElementById('levelProgressFill');
      this.nextCpValueEl = document.getElementById('nextCpValue');
      this.startLevelValue = document.getElementById('startLevelValue');
      this.startMaxLevelValue = document.getElementById('startMaxLevelValue');
      this.finalCheckpointEl = document.getElementById('finalCheckpoint');
      this.storyBtnStart = document.getElementById('storyBtnStart');
      this.closetBtnStart = document.getElementById('closetBtnStart');
      this.coinBadgeStart = document.getElementById('coinBadgeStart');
      this.coinBalanceStart = document.getElementById('coinBalanceStart');
      this.startMoreWrap = document.getElementById('startMoreWrap');
      this.startMoreBtn = document.getElementById('startMoreBtn');
      this.startMoreMenu = document.getElementById('startMoreMenu');
      this.wardrobeOverlay = document.getElementById('wardrobeOverlay');
      this.wardrobeCanvas = document.getElementById('wardrobeCanvas');
      this.wardrobeCtx = this.wardrobeCanvas ? this.wardrobeCanvas.getContext('2d') : null;
      this.wardrobeGrid = document.getElementById('wardrobeGrid');
      this.wardrobeStatus = document.getElementById('wardrobeStatus');
      this.wardrobeTryBadge = document.getElementById('wardrobeTryBadge');
      this.wardrobeBuyBtn = document.getElementById('wardrobeBuyBtn');
      this.wardrobeBuyLabel = document.getElementById('wardrobeBuyLabel');
      this.coinBadgeWardrobe = document.getElementById('coinBadgeWardrobe');
      this.coinBalanceWardrobe = document.getElementById('coinBalanceWardrobe');
      this.closeWardrobeBtn = document.getElementById('closeWardrobeBtn');
      this.wardrobeDoneBtn = document.getElementById('wardrobeDoneBtn');
      this.coinShopOverlay = document.getElementById('coinShopOverlay');
      this.coinBalanceShop = document.getElementById('coinBalanceShop');
      this.coinShopDesc = document.getElementById('coinShopDesc');
      this.coinPackList = document.getElementById('coinPackList');
      this.closeCoinShopBtn = document.getElementById('closeCoinShopBtn');
      this.coinShopDoneBtn = document.getElementById('coinShopDoneBtn');
      this.storyLibraryOverlay = document.getElementById('storyLibraryOverlay');
      this.storyChapterList = document.getElementById('storyChapterList');
      this.storyLibProgress = document.getElementById('storyLibProgress');
      this.closeStoryLibBtn = document.getElementById('closeStoryLibBtn');
      this.storyLibDoneBtn = document.getElementById('storyLibDoneBtn');
      this.storyOverlay = document.getElementById('storyOverlay');
      this.storyCanvas = document.getElementById('storyCanvas');
      this.storyCtx = this.storyCanvas ? this.storyCanvas.getContext('2d') : null;
      this.storyBadge = document.getElementById('storyBadge');
      this.storyEmoji = document.getElementById('storyEmoji');
      this.storyTitle = document.getElementById('storyTitle');
      this.storyText = document.getElementById('storyText');
      this.storyDots = document.getElementById('storyDots');
      this.storyNextBtn = document.getElementById('storyNextBtn');
      this.storyNextLabel = document.getElementById('storyNextLabel');
      this.storySkipBtn = document.getElementById('storySkipBtn');
      this.storyAutoFill = document.getElementById('storyAutoFill');
      this.storyVoicePill = document.getElementById('storyVoicePill');

      this.startLevelBadge = document.getElementById('startLevelBadge');
      this.levelSelectOverlay = document.getElementById('levelSelectOverlay');
      this.worldMapCanvas = document.getElementById('worldMapCanvas');
      this.worldMapCtx = this.worldMapCanvas ? this.worldMapCanvas.getContext('2d') : null;
      this.mapTownTitle = document.getElementById('mapTownTitle');
      this.mapRouteBadge = document.getElementById('mapRouteBadge');
      this.mapMaxCapHint = document.getElementById('mapMaxCapHint');
      this.worldSwitchBar = document.getElementById('worldSwitchBar');
      this.mapPlayBtnLabel = document.getElementById('mapPlayBtnLabel');
      this.mapJumpMaxBtn = document.getElementById('mapJumpMaxBtn');
      this.closeLevelSelectBtn = document.getElementById('closeLevelSelectBtn');
      this.levelSelectDoneBtn = document.getElementById('levelSelectDoneBtn');
      this.levelMaxHint = document.getElementById('levelMaxHint');
      this.levelPickInput = document.getElementById('levelPickInput');
      this.levelPickGoBtn = document.getElementById('levelPickGoBtn');
      this.levelPickSlider = document.getElementById('levelPickSlider');
      this.presetStart0 = document.getElementById('presetStart0');
      this.presetStartCp = document.getElementById('presetStartCp');
      this.presetStartMax = document.getElementById('presetStartMax');
      this.levelGrid = document.getElementById('levelGrid');

      this.stageToast = document.getElementById('stageToast');
      this.dragHint = document.getElementById('dragHint');

      this.startOverlay = document.getElementById('startOverlay');
      this.startBestBadge = document.getElementById('startBestBadge');
      this.startBestValue = document.getElementById('startBestValue');
      this.playBtn = document.getElementById('playBtn');

      this.gameOverOverlay = document.getElementById('gameOverOverlay');
      this.newBestRibbon = document.getElementById('newBestRibbon');
      this.finalScoreEl = document.getElementById('finalScore');
      this.finalBestEl = document.getElementById('finalBest');
      this.finalTimeEl = document.getElementById('finalTime');
      this.finalBonusEl = document.getElementById('finalBonus');
      this.restartBtn = document.getElementById('restartBtn');

      this.pauseOverlay = document.getElementById('pauseOverlay');
      this.resumeBtn = document.getElementById('resumeBtn');
      this.quitBtn = document.getElementById('quitBtn');

      this.boardBtnStart = document.getElementById('boardBtnStart');
      this.boardOverlay = document.getElementById('boardOverlay');
      this.closeBoardBtn = document.getElementById('closeBoardBtn');
      this.boardDoneBtn = document.getElementById('boardDoneBtn');
      this.startLeaderboardList = document.getElementById('startLeaderboardList');
      this.gameOverLeaderboardList = document.getElementById('gameOverLeaderboardList');
      this.lbTabGlobal = document.getElementById('lbTabGlobal');
      this.lbTabTop = document.getElementById('lbTabTop');
      this.lbTabRecent = document.getElementById('lbTabRecent');
      this.modalTabGlobal = document.getElementById('modalTabGlobal');
      this.modalTabTop = document.getElementById('modalTabTop');

      this.nicknameInput = document.getElementById('nicknameInput');
      this.saveScoreBtn = document.getElementById('saveScoreBtn');
      this.nicknameStatus = document.getElementById('nicknameStatus');

      this.powerPill = document.getElementById('powerPill');
      this.powerIcon = document.getElementById('powerIcon');
      this.powerName = document.getElementById('powerName');
      this.powerBarFill = document.getElementById('powerBarFill');

      this.coffeeBtnStart = document.getElementById('coffeeBtnStart');
      this.coffeeLabelStart = document.getElementById('coffeeLabelStart');
      this.coffeeBtnGameOver = document.getElementById('coffeeBtnGameOver');
      this.coffeeLabelGameOver = document.getElementById('coffeeLabelGameOver');
      this.homeBtnGameOver = document.getElementById('homeBtnGameOver');
      this.coffeeBtnAd = document.getElementById('coffeeBtnAd');
      this.coffeeOverlay = document.getElementById('coffeeOverlay');
      this.coffeeModalTitle = document.getElementById('coffeeModalTitle');
      this.coffeeModalDesc = document.getElementById('coffeeModalDesc');
      this.buyCoffeeConfirmBtn = document.getElementById('buyCoffeeConfirmBtn');
      this.buyCoffeeConfirmLabel = document.getElementById('buyCoffeeConfirmLabel');
      this.restoreCoffeeBtn = document.getElementById('restoreCoffeeBtn');
      this.closeCoffeeBtn = document.getElementById('closeCoffeeBtn');

      // Cloud Journey Save elements
      this.cloudSave = window.DT_CloudSave || null;
      this.cloudSaveBtnStart = document.getElementById('cloudSaveBtnStart');
      this.cloudDotStart = document.getElementById('cloudDotStart');
      this.cloudLabelStart = document.getElementById('cloudLabelStart');
      this.cloudSaveBtnGameOver = document.getElementById('cloudSaveBtnGameOver');
      this.cloudSaveOverlay = document.getElementById('cloudSaveOverlay');
      this.closeCloudSaveBtn = document.getElementById('closeCloudSaveBtn');
      this.cloudCloseDoneBtn = document.getElementById('cloudCloseDoneBtn');
      this.cloudAuthView = document.getElementById('cloudAuthView');
      this.cloudAccountView = document.getElementById('cloudAccountView');
      this.cloudTabSignup = document.getElementById('cloudTabSignup');
      this.cloudTabLogin = document.getElementById('cloudTabLogin');
      this.cloudAuthForm = document.getElementById('cloudAuthForm');
      this.cloudUsernameInput = document.getElementById('cloudUsernameInput');
      this.cloudPasswordInput = document.getElementById('cloudPasswordInput');
      this.cloudPwToggleBtn = document.getElementById('cloudPwToggleBtn');
      this.cloudStatus = document.getElementById('cloudStatus');
      this.cloudSubmitBtn = document.getElementById('cloudSubmitBtn');
      this.cloudSubmitLabel = document.getElementById('cloudSubmitLabel');
      this.cloudUserDisplay = document.getElementById('cloudUserDisplay');
      this.cloudLastSync = document.getElementById('cloudLastSync');
      this.cloudStatBest = document.getElementById('cloudStatBest');
      this.cloudStatLevel = document.getElementById('cloudStatLevel');
      this.cloudStatCoins = document.getElementById('cloudStatCoins');
      this.nyEventBtnStart = document.getElementById('nyEventBtnStart');
      this.nyGiftDot = document.getElementById('nyGiftDot');
      this.nyRowDot = document.getElementById('nyRowDot');
      this.nyNotifCta = document.getElementById('nyNotifCta');
      this.startNotifWrap = document.getElementById('startNotifWrap');
      this.notifBellBtn = document.getElementById('notifBellBtn');
      this.notifMenu = document.getElementById('notifMenu');
      this.liveEventsMount = document.getElementById('liveEventsMount');
      this.appUpdateOverlay = document.getElementById('appUpdateOverlay');
      this.appUpdateTitle = document.getElementById('appUpdateTitle');
      this.appUpdateVerPill = document.getElementById('appUpdateVerPill');
      this.appUpdateNotes = document.getElementById('appUpdateNotes');
      this.appUpdateNowBtn = document.getElementById('appUpdateNowBtn');
      this.appUpdateNowLabel = document.getElementById('appUpdateNowLabel');
      this.appUpdateLaterBtn = document.getElementById('appUpdateLaterBtn');
      this.pendingUpdateInfo = null;
      this.playUpdateDownloaded = false;
      this.nyEventOverlay = document.getElementById('nyEventOverlay');
      this.closeNyEventBtn = document.getElementById('closeNyEventBtn');
      this.nyClaimGiftBtn = document.getElementById('nyClaimGiftBtn');
      this.nyOpenClosetBtn = document.getElementById('nyOpenClosetBtn');
      this.nyEventItemsGrid = document.getElementById('nyEventItemsGrid');
      this.nyGiftClaimed = this._loadNyGiftClaimed();
      this.notifVersionId = 'v2.9.5_ny2027';
      this.notifSeen = this._loadNotifSeen();
      this.notifOpenedOnce = false;
      this.cloudStatLooks = document.getElementById('cloudStatLooks');
      this.cloudAccountStatus = document.getElementById('cloudAccountStatus');
      this.cloudSyncNowBtn = document.getElementById('cloudSyncNowBtn');
      this.cloudSyncNowLabel = document.getElementById('cloudSyncNowLabel');
      this.cloudLogoutBtn = document.getElementById('cloudLogoutBtn');
      this.cloudAuthMode = 'signup';
      this.cloudSession = this.cloudSave ? this.cloudSave.loadSession() : null;
      this.cloudSyncTimer = null;
      this.cloudSyncBusy = false;
      this.cloudEmailField = document.getElementById('cloudEmailField');
      this.cloudEmailInput = document.getElementById('cloudEmailInput');
      this.cloudForgotBtn = document.getElementById('cloudForgotBtn');
      this.cloudGoogleBtn = document.getElementById('cloudGoogleBtn');
      this.cloudResetView = document.getElementById('cloudResetView');
      this.cloudResetStep1 = document.getElementById('cloudResetStep1');
      this.cloudResetStep2 = document.getElementById('cloudResetStep2');
      this.cloudResetUserInput = document.getElementById('cloudResetUserInput');
      this.cloudResetEmailInput = document.getElementById('cloudResetEmailInput');
      this.cloudSendCodeBtn = document.getElementById('cloudSendCodeBtn');
      this.cloudSendCodeLabel = document.getElementById('cloudSendCodeLabel');
      this.cloudResetCodeInput = document.getElementById('cloudResetCodeInput');
      this.cloudResetNewPwInput = document.getElementById('cloudResetNewPwInput');
      this.cloudConfirmResetBtn = document.getElementById('cloudConfirmResetBtn');
      this.cloudConfirmResetLabel = document.getElementById('cloudConfirmResetLabel');
      this.cloudResetStatus = document.getElementById('cloudResetStatus');
      this.cloudBackLoginBtn = document.getElementById('cloudBackLoginBtn');
      this.cloudAccountEmailInput = document.getElementById('cloudAccountEmailInput');
      this.cloudSaveEmailBtn = document.getElementById('cloudSaveEmailBtn');
      this.savedRecoveryEmail = this._loadRecoveryEmail();
      this.cloudResetState = null;

      // Music Picker elements
      this.musicBtnStart = document.getElementById('musicBtnStart');
      this.musicLabelStart = document.getElementById('musicLabelStart');
      this.musicOverlay = document.getElementById('musicOverlay');
      this.closeMusicBtn = document.getElementById('closeMusicBtn');
      this.musicDoneBtn = document.getElementById('musicDoneBtn');
      this.musicTrackList = document.getElementById('musicTrackList');

      // 4-Player Versus Multiplayer state & elements
      this.versus = window.DT_Versus || null;
      this.versusBtnStart = document.getElementById('versusBtnStart');
      this.versusOverlay = document.getElementById('versusOverlay');
      this.closeVersusBtn = document.getElementById('closeVersusBtn');
      this.versusWorldView = document.getElementById('versusWorldView');
      this.versusLobbyView = document.getElementById('versusLobbyView');
      this.vsDurationRow = document.getElementById('vsDurationRow');
      this.vsWorldGrid = document.getElementById('vsWorldGrid');
      this.vsStatus = document.getElementById('vsStatus');
      this.vsLobbyWorldLabel = document.getElementById('vsLobbyWorldLabel');
      this.vsLobbyTimeLabel = document.getElementById('vsLobbyTimeLabel');
      this.vsPlayerCount = document.getElementById('vsPlayerCount');
      this.vsPlayerList = document.getElementById('vsPlayerList');
      this.vsInviteBox = document.getElementById('vsInviteBox');
      this.vsInviteInput = document.getElementById('vsInviteInput');
      this.vsInviteSendBtn = document.getElementById('vsInviteSendBtn');
      this.vsRecentFriends = document.getElementById('vsRecentFriends');
      this.vsLobbyStatus = document.getElementById('vsLobbyStatus');
      this.vsStartMatchBtn = document.getElementById('vsStartMatchBtn');
      this.vsStartMatchLabel = document.getElementById('vsStartMatchLabel');
      this.vsBackWorldsBtn = document.getElementById('vsBackWorldsBtn');
      this.vsLeaveRoomBtn = document.getElementById('vsLeaveRoomBtn');
      this.versusInviteBanner = document.getElementById('versusInviteBanner');
      this.vsInviteTitle = document.getElementById('vsInviteTitle');
      this.vsInviteSub = document.getElementById('vsInviteSub');
      this.vsInviteAcceptBtn = document.getElementById('vsInviteAcceptBtn');
      this.vsInviteDeclineBtn = document.getElementById('vsInviteDeclineBtn');
      this.versusHud = document.getElementById('versusHud');
      this.vsHudTimer = document.getElementById('vsHudTimer');
      this.vsHudScores = document.getElementById('vsHudScores');
      this.vsRespawnToast = document.getElementById('vsRespawnToast');
      this.vsRespawnTitle = document.getElementById('vsRespawnTitle');
      this.vsRespawnSub = document.getElementById('vsRespawnSub');
      this.versusResultOverlay = document.getElementById('versusResultOverlay');
      this.vsResultTitle = document.getElementById('vsResultTitle');
      this.vsResultSub = document.getElementById('vsResultSub');
      this.vsRankingList = document.getElementById('vsRankingList');
      this.vsRematchBtn = document.getElementById('vsRematchBtn');
      this.vsResultsHomeBtn = document.getElementById('vsResultsHomeBtn');
      this.vsResultsHomeLabel = document.getElementById('vsResultsHomeLabel');
      this.vsAutoHomeNote = document.getElementById('vsAutoHomeNote');

      this.versusFriends = this._loadVersusFriends();
      this.versusDurationSec = 60;
      this.versusRoom = null;
      this.versusMode = false;
      this.versusPlayersMap = {};
      this.versusPendingInvite = null;
      this.versusInvitePollTimer = null;
      this.versusLobbyPollTimer = null;
      this.versusSyncAccum = 0;
      this.versusSyncInFlight = false;
      this.versusFlushWanted = false;
      this.versusLastHudKey = '';
      this.versusLastTimerSec = -1;
      this.versusLastRespawnTxt = '';
      this.versusRespawnTimer = 0;
      this.versusShieldTimer = 0;
      this.versusKos = 0;
      this.versusKnockVx = 0;
      this.versusKnockVy = 0;
      this.versusPushLockTimer = 0;
      this.lastDragPtr = null;
      this.versusLastPushedBy = null; // { key, name, ts }
      this.versusLastClashAt = 0;
      this.versusSeenPushIds = new Set();
      this.versusSeenKoIds = new Set();
      this.versusPendingEvent = null; // { type: 'push'|'ko', id, ... }
      this.versusPendingEventTimer = 0;
      this.versusPendingEventSent = false;
      this.versusMatchEnded = false;
      this.versusAutoHomeTimer = null;
      this.versusAutoHomeSec = 0;
      this.versusFinishEpoch = 0;

      this.adOverlay = document.getElementById('adOverlay');
      this.closeAdBtn = document.getElementById('closeAdBtn');
      this.closeAdLabel = document.getElementById('closeAdLabel');

      this.continueBtn = document.getElementById('continueBtn');
      this.continueIcon = document.getElementById('continueIcon');
      this.continueLabel = document.getElementById('continueLabel');
      this.rewardAdOverlay = document.getElementById('rewardAdOverlay');
      this.claimContinueBtn = document.getElementById('claimContinueBtn');
      this.claimContinueLabel = document.getElementById('claimContinueLabel');
      this.cancelRewardAdBtn = document.getElementById('cancelRewardAdBtn');

      this.muteButtons = [
        document.getElementById('muteBtnStart'),
        document.getElementById('muteBtnHud'),
      ];

      // Logical sizing
      this.logicalH = 711;
      this.scale = 1;
      this.dpr = 1;

      // State
      this.state = 'start'; // 'start' | 'playing' | 'paused' | 'hit' | 'gameover'
      this.isSuspended = false;
      this.bestScore = this._loadBest();
      this.history = this._loadHistory();
      this.savedNickname = this._loadNickname();
      this.currentRunId = null;
      this.currentRunSubmittedScore = -1;
      this.currentGlobalEntryId = null;
      this.pendingGlobalEntry = null;
      this.globalRows = [];
      this.pendingGlobalEntry = null;
      this.globalLoading = false;
      this.globalError = null;
      this.activeLbTab = 'top';
      this.activeModalTab = 'global';
      this.adsRemoved = this._loadAdsRemoved();
      this.coffeePriceText = 'Rp50.000';
      this.runsSinceAd = 0;
      this.adCountdownTimer = null;
      this.rewardCountdownTimer = null;
      this.continueUsed = false;

      // Mark native Android WebView so web-only ad rails/bottom banner stay hidden inside the app
      this.isAndroidApp = Boolean(window.AndroidBridge);
      if (this.isAndroidApp) {
        document.body.classList.add('is-android-app');
      }

      // Active power-up state
      this.activePower = null; // null | { type, timer, duration }
      this.powerGraceTimer = 0; // Brief invulnerable blink right after rainbow/giant ends
      this.orbScale = 1;
      this.rainbowHue = 0;
      this.smashCombo = 0;
      this.laserHitY = null;
      this.laserSoundTimer = 0;
      this.powerups = [];
      this.powerupSpawnTimer = 6.2;
      this.elapsed = 0;
      this.timeScore = 0;
      this.bonusScore = 0;
      this.totalScore = 0;
      this.lastDisplayedScore = -1;
      this.currentStageId = 'easy';
      this.currentRunId = null;
      this.currentRunSubmittedScore = -1;
      this.currentGlobalEntryId = null;
      this.pendingGlobalEntry = null;
      this.continueUsed = false;
      this._setNicknameStatus('');
      this.hitTimer = 0;
      this.globalTime = 0;
      this.hasDragged = false;
      this.newBestAchieved = false;

      // Per-world progress & active world (World 1: Pastel Sky + 10 post-999 worlds!)
      this.worldProgress = this._loadWorldProgress();
      this.worldIndex = 0;
      this.activeWorld = getWorldByIndex(0);
      this.camPanX = 0;
      this.camTilt = 0;
      this.gyroBtnHud = document.getElementById('gyroBtnHud');
      this.gyroEnabled = this._loadGyroPref();
      this.gyroHasReading = false;
      this.gyroRawX = 0;
      this.gyroRawY = 0;
      this.gyroSmoothX = 0;
      this.gyroSmoothY = 0;
      this.gyroBaseGamma = null;
      this.gyroBaseBeta = null;
      this.gyroListenerAttached = false;
      this.gyroToastShown = false;
      this._initGyroControls();
      this.novaTimer = 0;
      this.novaRings = [];
      this.twinAngle = 0;
      this.routeScroll = 0;

      // Sky color interpolation & checkpoint/max-level journey progression
      this.checkpointLevel = this._loadCheckpoint();
      this.maxReachedLevel = Math.max(this.checkpointLevel, this._loadInt(STORAGE_MAX_LEVEL_KEY, 0));
      this.selectedStartLevel = clamp(
        this._loadInt(STORAGE_SELECTED_LEVEL_KEY, this.checkpointLevel),
        0,
        this.maxReachedLevel
      );
      this.currentLevel = this.selectedStartLevel;
      this.storySeen = this._loadFlag(STORAGE_STORY_SEEN_KEY);
      this.endingSeen = this._loadFlag(STORAGE_ENDING_SEEN_KEY);
      this.activeStory = null;
      this.storyPageElapsed = 0;
      this.storyAutoDuration = 5.8;
      this.storyAutoTimer = null;
      this.currentThemeIdx = 0;
      this.activeTown = getTownForLevel(this.selectedStartLevel);
      this.activeWeather = getLevelWeather(this.selectedStartLevel, this.activeTown);
      this.activeTheme = {
        name: `${this.activeTown.name} · ${this.activeWeather.label}`,
        top: this.activeTown.skyTop,
        bottom: this.activeTown.skyBot,
      };
      this.skyTopRgb = hexToRgb(this.activeTheme.top);
      this.skyBottomRgb = hexToRgb(this.activeTheme.bottom);
      this.weatherParticles = this._createWeatherParticles();
      this.windLines = this._createWindLines();
      this.envScroll = 0;

      // Shake & feedback
      this.shakeMag = 0;
      this.orbExplosion = null;
      this.toastTimer = 0;
      this.bonusGlow = 0;

      // Input state
      this.pointerActive = false;
      this.pointerId = null;
      this.dragStartPtr = null;
      this.dragStartOrb = null;
      this.keys = { left: false, right: false, up: false, down: false };

      // Player orb
      this.orb = {
        x: LOGICAL_W * 0.5,
        y: 540,
        targetX: LOGICAL_W * 0.5,
        targetY: 540,
        vx: 0,
        vy: 0,
        radius: ORB_RADIUS,
        hitRadius: ORB_HIT_RADIUS,
        blinkTimer: 2.2,
        isBlinking: false,
        lookX: 0,
        lookY: 0,
        shocked: false,
        trail: [],
        trailTimer: 0,
        auraFlash: 0,
      };

      // World entities
      this.spawner = new PatternSpawner(LOGICAL_W, ORB_RADIUS);
      this.activePower = null;
      this.laserHitY = null;
      this.novaRings = [];
      if (this.powerPill) this.powerPill.classList.add('hidden');
      this.obstacles = [];
      this.bonusGates = [];
      this.particles = [];
      this.floatingTexts = [];
      this.spawnTimer = 0.55;

      // Live Tamagotchi pet state for the Start screen orb!
      this.pet = {
        activity: 'idle', // 'idle'|'hop'|'nap'|'sing'|'wander'|'spin'|'snack'|'love'|'tickle'|'boop'|'wink'|'dizzy'|'pet'|'surprised'
        timer: 2.6,
        elapsed: 0,
        homeX: LOGICAL_W * 0.5,
        targetX: LOGICAL_W * 0.5,
        targetY: null,
        curY: null,
        following: false,
        followTrailTimer: 0,
        jumpOffsetY: 0,
        jumpVy: 0,
        spinAngle: 0,
        squishX: 1,
        squishY: 1,
        bubbleTimer: 0,
        bubbles: [], // { x, y, vx, vy, text, color, life, maxLife, size }
        snack: null, // { x, y, color, eaten }
        pokeCount: 0,
        pokeResetTimer: 0,
        isPetting: false,
        lastPetX: 0,
        lastPetBubbleTimer: 0,
      };

      // Ambient cute sky decor (soft clouds & gentle twinkling dots)
      this.clouds = this._createClouds();
      this.twinkles = this._createTwinkles();

      // Full-screen Cloud Sky World Map camera & town nodes
      this.map = {
        open: false,
        width: 400,
        height: 760,
        dpr: 1,
        camY: 0,
        targetCamY: 0,
        velY: 0,
        minCamY: -1000,
        maxCamY: 0,
        dragging: false,
        pointerId: null,
        dragStartX: 0,
        dragStartY: 0,
        lastY: 0,
        lastMoveTime: 0,
        moved: false,
        nodes: [],
        nodeStepY: 96,
        previewLv: this.selectedStartLevel,
        pipX: 200,
        pipY: 0,
        pipTargetX: 200,
        pipTargetY: 0,
        pipHop: 0,
        pipHopFrom: { x: 200, y: 0 },
        pipHopActive: false,
        activeTownId: 'peach',
        lastLockShakeLv: -1,
        lastLockShakeTimer: 0,
        clouds: Array.from({ length: 16 }, (_, i) => ({
          x: Math.random() * 440 - 20,
          y: Math.random() * 900,
          w: 74 + Math.random() * 76,
          h: 26 + Math.random() * 20,
          speed: 7 + Math.random() * 14,
          depth: i % 3 === 0 ? 0.35 : 0.65,
          alpha: i % 3 === 0 ? 0.42 : 0.72,
        })),
        ambient: Array.from({ length: 24 }, () => ({
          x: Math.random(),
          y: Math.random(),
          phase: Math.random() * Math.PI * 2,
          speed: 0.4 + Math.random() * 0.9,
          size: 3 + Math.random() * 4,
        })),
        pops: [],
      };

      this._bindEvents();
      this._handleResize();
      this._syncMuteUI();
      this._syncStartBestUI();
      this._syncAdsRemovedUI();

      // Coin Wallet & Pip's Wardrobe (welcome gift: 50 free coins!)
      this.coins = this._loadCoins();
      this.ownedCostumes = this._loadOwnedCostumes();
      this.equippedCostume = this._loadEquippedCostume();
      this.activeWardrobeSlot = 'color';
      this.coinPrices = {};

      // Detect Stripe Payment Link return redirect on web (?coffee_paid=1 or ?coins_paid=100/250/600/1500)
      if (!this.isAndroidApp) {
        try {
          const url = new URL(window.location.href);
          if (url.searchParams.get('coffee_paid') === '1') {
            this.adsRemoved = true;
            this._saveAdsRemoved(true);
            this._syncAdsRemovedUI();
            url.searchParams.delete('coffee_paid');
            window.history.replaceState({}, '', url.pathname + url.search + url.hash);
            audio.playNewBest();
            this._spawnBurst(this.orb.x, this.orb.y, ['#ffcb57', '#ff8da6', '#7bc6ff', '#ffffff'], 24, 70, 230, 'star');
            this.openCoffeeModal();
          }
          const paidCoins = parseInt(url.searchParams.get('coins_paid'), 10);
          if (Number.isFinite(paidCoins) && paidCoins > 0 && paidCoins <= 5000) {
            this.addCoins(paidCoins, 'stripe');
            url.searchParams.delete('coins_paid');
            window.history.replaceState({}, '', url.pathname + url.search + url.hash);
          }
        } catch (_) {}
      }

      // Bridge callbacks for Google Play Billing v8 consumable Coin Packs
      window.__dontTouchAddCoins = (amount, sku) => {
        const n = parseInt(amount, 10);
        if (Number.isFinite(n) && n > 0) {
          this.addCoins(n, sku || 'play');
        }
      };
      window.__dontTouchSetCoinPrice = (sku, priceStr) => {
        if (sku && priceStr) {
          this.coinPrices[sku] = priceStr;
          if (this.coinShopOverlay && !this.coinShopOverlay.classList.contains('hidden')) {
            this._renderCoinPacks();
          }
        }
      };
      this._syncCoinUI();

      // Bridge callback from Android Google Play Billing / AdMob
      window.__dontTouchSetAdsRemoved = (owned) => {
        const wasRemoved = this.adsRemoved;
        this.adsRemoved = Boolean(owned);
        this._saveAdsRemoved(this.adsRemoved);
        this._syncAdsRemovedUI();
        if (this.adsRemoved) {
          this._closeAdOverlay();
          if (!wasRemoved) {
            this.closeCoffeeModal();
            audio.playNewBest();
            this._spawnBurst(this.orb.x, this.orb.y, ['#ffcb57', '#ff8da6', '#7bc6ff', '#ffffff'], 20, 70, 220, 'star');
          }
        }
      };

      window.__dontTouchSetCoffeePrice = (priceStr) => {
        if (priceStr && typeof priceStr === 'string') {
          this.coffeePriceText = priceStr;
          this._syncAdsRemovedUI();
        }
      };

      window.__dontTouchOnPurchaseError = (msg) => {
        if (this.coffeeModalDesc && msg) {
          this.coffeeModalDesc.textContent = msg;
        }
      };

      window.__dontTouchOnRestoreResult = (owned) => {
        if (owned) {
          this.adsRemoved = true;
          this._saveAdsRemoved(true);
          this._syncAdsRemovedUI();
          this.closeCoffeeModal();
        } else if (this.coffeeModalDesc) {
          this.coffeeModalDesc.textContent = 'No previous Google Play purchase found for this account.';
        }
      };

      // Bridge callback when native AdMob Rewarded Ad finishes watching
      window.__dontTouchOnRewardedComplete = () => {
        this.reviveRun();
      };

      // Sync purchase state & localized Google Play price from Android Billing
      try {
        if (window.AndroidBridge) {
          if (typeof window.AndroidBridge.isAdsRemoved === 'function' && window.AndroidBridge.isAdsRemoved()) {
            this.adsRemoved = true;
            this._saveAdsRemoved(true);
          }
          if (typeof window.AndroidBridge.getCoffeePrice === 'function') {
            const p = window.AndroidBridge.getCoffeePrice();
            if (p) this.coffeePriceText = p;
          }
          this._syncAdsRemovedUI();
        }
      } catch (_) {}

      // Start render loop
      this.lastFrameTime = performance.now();
      requestAnimationFrame((t) => this._loop(t));
    }

    _loadBest() {
      try {
        const raw = localStorage.getItem(STORAGE_BEST_KEY);
        const val = parseInt(raw, 10);
        return Number.isFinite(val) && val > 0 ? val : 0;
      } catch (_) {
        return 0;
      }
    }

    _saveBest(score) {
      try {
        localStorage.setItem(STORAGE_BEST_KEY, String(score));
      } catch (_) {}
      this._scheduleCloudSync(2500);
    }

    _loadCheckpoint() {
      try {
        const val = parseInt(localStorage.getItem(STORAGE_CHECKPOINT_KEY), 10);
        if (Number.isFinite(val) && val >= 0) {
          return Math.min(MAX_LEVEL, val);
        }
        // Migrate any earlier XP-based progress to the nearest lower checkpoint
        const oldXp = parseInt(localStorage.getItem(STORAGE_LEVEL_KEY), 10);
        if (Number.isFinite(oldXp) && oldXp > 0) {
          const oldLv = Math.min(MAX_LEVEL, Math.floor(oldXp / POINTS_PER_LEVEL));
          return Math.floor(oldLv / CHECKPOINT_INTERVAL) * CHECKPOINT_INTERVAL;
        }
        return 0;
      } catch (_) {
        return 0;
      }
    }

    _saveCheckpoint(lv) {
      try {
        localStorage.setItem(STORAGE_CHECKPOINT_KEY, String(Math.max(0, Math.min(MAX_LEVEL, Math.floor(lv)))));
      } catch (_) {}
    }

    _loadInt(key, fallback = 0) {
      try {
        const val = parseInt(localStorage.getItem(key), 10);
        return Number.isFinite(val) && val >= 0 ? Math.min(MAX_LEVEL, val) : fallback;
      } catch (_) {
        return fallback;
      }
    }

    _saveInt(key, val) {
      try {
        localStorage.setItem(key, String(Math.max(0, Math.min(MAX_LEVEL, Math.floor(val)))));
      } catch (_) {}
    }

    _nextCheckpointAfter(lv) {
      if (lv >= MAX_LEVEL) return MAX_LEVEL;
      const next = (Math.floor(lv / CHECKPOINT_INTERVAL) + 1) * CHECKPOINT_INTERVAL;
      return Math.min(MAX_LEVEL, next);
    }

    _loadFlag(key) {
      try {
        return localStorage.getItem(key) === '1';
      } catch (_) {
        return false;
      }
    }

    _saveFlag(key, val) {
      try {
        localStorage.setItem(key, val ? '1' : '0');
      } catch (_) {}
      this._scheduleCloudSync(2500);
    }

    _levelFromXp(xp) {
      return Math.min(MAX_LEVEL, Math.floor(Math.max(0, xp) / POINTS_PER_LEVEL));
    }

    _pickRandomTheme() {
      this._applyLevelEnvironment(this.currentLevel);
    }

    // ---- Coin Wallet, Pip's Closet & Coin Shop (Play Billing v8 + Stripe) ----

    _loadCoins() {
      try {
        const raw = localStorage.getItem(STORAGE_COINS_KEY);
        if (raw === null) return 50; // Cute 50-coin welcome gift!
        const val = parseInt(raw, 10);
        return Number.isFinite(val) && val >= 0 ? val : 50;
      } catch (_) {
        return 50;
      }
    }

    _saveCoins() {
      try {
        localStorage.setItem(STORAGE_COINS_KEY, String(Math.max(0, Math.floor(this.coins))));
      } catch (_) {}
      this._scheduleCloudSync(2500);
    }

    _loadOwnedCostumes() {
      const freeIds = (Array.isArray(WARDROBE_ITEMS) ? WARDROBE_ITEMS : [])
        .filter((item) => item && item.price === 0)
        .map((item) => item.id);
      const base = ['col_pink', 'col_sky', 'col_mint', 'col_lemon', 'col_lavender', 'hat_none', 'outfit_none', 'eyes_classic', ...freeIds];
      try {
        const raw = localStorage.getItem(STORAGE_OWNED_COSTUMES_KEY);
        const arr = raw ? JSON.parse(raw) : [];
        return new Set([...base, ...(Array.isArray(arr) ? arr : [])]);
      } catch (_) {
        return new Set(base);
      }
    }

    _saveOwnedCostumes() {
      try {
        localStorage.setItem(STORAGE_OWNED_COSTUMES_KEY, JSON.stringify(Array.from(this.ownedCostumes)));
      } catch (_) {}
      this._scheduleCloudSync(2500);
    }

    _loadEquippedCostume() {
      try {
        const raw = localStorage.getItem(STORAGE_EQUIPPED_COSTUME_KEY);
        const parsed = raw ? JSON.parse(raw) : {};
        return { ...DEFAULT_EQUIPPED, ...(parsed && typeof parsed === 'object' ? parsed : {}) };
      } catch (_) {
        return { ...DEFAULT_EQUIPPED };
      }
    }

    _saveEquippedCostume() {
      try {
        localStorage.setItem(STORAGE_EQUIPPED_COSTUME_KEY, JSON.stringify(this.equippedCostume));
      } catch (_) {}
      this._scheduleCloudSync(2500);
    }

    _isAdminUnlimitedCoins() {
      const email = String(this.savedRecoveryEmail || '').trim().toLowerCase();
      return Boolean(this.cloudSession && email === 'krisxzzz@gmail.com');
    }

    _loadNotifSeen() {
      try { return localStorage.getItem('dont_touch_seen_notif_v1') === this.notifVersionId; } catch (_) { return false; }
    }

    _markNotifSeen() {
      this.notifSeen = true;
      try { localStorage.setItem('dont_touch_seen_notif_v1', this.notifVersionId); } catch (_) {}
      if (window.DT_LiveOps && typeof window.DT_LiveOps.markAllLiveNotifsSeen === 'function') {
        window.DT_LiveOps.markAllLiveNotifsSeen();
      }
      this._syncNotifDots();
    }

    _syncNotifDots() {
      const hasLiveUnread = Boolean(
        window.DT_LiveOps &&
        typeof window.DT_LiveOps.hasUnreadLiveEvents === 'function' &&
        window.DT_LiveOps.hasUnreadLiveEvents()
      );
      const hasUnread = !this.notifSeen || hasLiveUnread;
      if (this.nyGiftDot) this.nyGiftDot.classList.toggle('hidden', !hasUnread);
      if (this.nyRowDot) this.nyRowDot.classList.toggle('hidden', this.notifSeen);
      if (this.nyNotifCta) {
        this.nyNotifCta.textContent = this.nyGiftClaimed ? 'VIEW' : 'GIFT';
        this.nyNotifCta.classList.toggle('is-claimed', this.nyGiftClaimed);
      }
      this._renderLiveEventsInMenu();
    }

    _renderLiveEventsInMenu() {
      if (!this.liveEventsMount || !window.DT_LiveOps) return;
      const events = window.DT_LiveOps.getActiveLiveEvents();
      if (!events.length) {
        this.liveEventsMount.innerHTML = '';
        return;
      }
      this.liveEventsMount.innerHTML = events.map((ev) => {
        const claimed = window.DT_LiveOps.isEventClaimed(ev.id);
        const cta = claimed ? 'DONE ✓' : this._escapeHtml(ev.cta || 'CLAIM');
        return `
          <button class="notif-event-card notif-live-card" type="button" role="menuitem" data-live-id="${this._escapeHtml(ev.id)}">
            <span class="notif-event-icon" aria-hidden="true">${this._escapeHtml(ev.icon || '🎁')}</span>
            <span class="notif-event-copy">
              <strong>${this._escapeHtml(ev.title || 'Live Event')}</strong>
              <small>${this._escapeHtml(ev.subtitle || '')}</small>
            </span>
            <span class="notif-event-cta ${claimed ? 'is-claimed' : ''}">${cta}</span>
          </button>
        `;
      }).join('');
      this.liveEventsMount.querySelectorAll('[data-live-id]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const id = btn.getAttribute('data-live-id');
          const ev = events.find((item) => item.id === id);
          if (ev) this._handleLiveEventClick(ev);
        });
      });
    }

    _handleLiveEventClick(ev) {
      if (!ev || !window.DT_LiveOps) return;
      if (this.notifMenu) this.notifMenu.classList.add('hidden');
      if (this.notifBellBtn) {
        this.notifBellBtn.setAttribute('aria-expanded', 'false');
        this.notifBellBtn.classList.remove('is-open');
      }
      triggerHaptic('bonus');
      const already = window.DT_LiveOps.isEventClaimed(ev.id);
      if (!already) {
        let granted = false;
        const bonus = Math.max(0, Math.floor(Number(ev.rewardCoins) || 0));
        if (bonus > 0) {
          this.addCoins(bonus, `live_${ev.id}`);
          granted = true;
        }
        if (Array.isArray(ev.unlockCostumeIds) && ev.unlockCostumeIds.length) {
          ev.unlockCostumeIds.forEach((cid) => this.ownedCostumes.add(cid));
          this._saveOwnedCostumes();
          granted = true;
        }
        if (granted) {
          window.DT_LiveOps.markEventClaimed(ev.id);
          audio.playEndingFanfare();
          this._spawnBurst(this.orb.x, this.orb.y - 36, ['#ffe066', '#ff7aa2', '#7cc4fa', '#ffffff'], 26, 80, 220, 'star');
        }
      }
      this._syncNotifDots();
      if (ev.linkUrl && /^https?:\/\//.test(ev.linkUrl)) {
        window.open(ev.linkUrl, '_blank', 'noopener');
      } else if (ev.openCloset && typeof this.openWardrobe === 'function') {
        this.openWardrobe();
      }
    }

    _showUpdatePopup(info) {
      if (!info || !this.appUpdateOverlay) return;
      this.pendingUpdateInfo = info;
      const downloaded = Boolean(info.downloaded || this.playUpdateDownloaded);
      if (this.appUpdateTitle) {
        this.appUpdateTitle.textContent = downloaded ? 'Update Ready to Restart!' : (info.title || 'New Update Available!');
      }
      if (this.appUpdateVerPill) {
        this.appUpdateVerPill.textContent = downloaded
          ? 'Downloaded ✓'
          : (info.versionName ? `v${String(info.versionName).replace(/^v/i, '')}` : `Build ${info.availableVersionCode || ''}`);
      }
      if (this.appUpdateNotes) {
        this.appUpdateNotes.textContent = downloaded
          ? 'The latest update has finished downloading. Tap below to restart and enjoy!'
          : (info.notes || "A fresh version of Don't Touch Cute is ready on Google Play!");
      }
      if (this.appUpdateNowLabel) {
        this.appUpdateNowLabel.textContent = downloaded ? 'RESTART & UPDATE' : 'UPDATE NOW';
      }
      if (this.appUpdateLaterBtn) {
        this.appUpdateLaterBtn.classList.toggle('hidden', Boolean(info.forceUpdate) && !downloaded);
      }
      this.appUpdateOverlay.classList.remove('hidden');
      audio.playStoryChime();
    }

    _hideUpdatePopup(snooze) {
      if (this.appUpdateOverlay) this.appUpdateOverlay.classList.add('hidden');
      if (snooze && this.pendingUpdateInfo && !this.pendingUpdateInfo.forceUpdate && window.DT_LiveOps) {
        window.DT_LiveOps.snoozeUpdate(this.pendingUpdateInfo.availableVersionCode || 0);
      }
    }

    _initLiveOpsAndUpdates() {
      if (this.appUpdateNowBtn) {
        this.appUpdateNowBtn.addEventListener('click', () => {
          triggerHaptic('tap');
          audio.playPop();
          const info = this.pendingUpdateInfo || {};
          if (this.playUpdateDownloaded || info.downloaded) {
            if (window.AndroidBridge && typeof window.AndroidBridge.completePlayUpdate === 'function') {
              window.AndroidBridge.completePlayUpdate();
            }
            return;
          }
          if (info.source === 'play' && window.AndroidBridge && typeof window.AndroidBridge.startPlayUpdate === 'function') {
            window.AndroidBridge.startPlayUpdate(Boolean(info.forceUpdate));
            if (!info.forceUpdate) this._hideUpdatePopup(false);
            return;
          }
          const targetUrl = info.playStoreUrl || 'https://play.google.com/store/apps/details?id=id.infiniaworks.donttouch';
          if (window.AndroidBridge && typeof window.AndroidBridge.openStorePage === 'function') {
            window.AndroidBridge.openStorePage(targetUrl);
          } else {
            window.open(info.apkUrl || targetUrl, '_blank', 'noopener');
          }
          if (!info.forceUpdate) this._hideUpdatePopup(true);
        });
      }
      if (this.appUpdateLaterBtn) {
        this.appUpdateLaterBtn.addEventListener('click', () => {
          triggerHaptic('tap');
          audio.playPop();
          this._hideUpdatePopup(true);
        });
      }

      // Official Google Play In-App Update callbacks from MainActivity.kt
      window.__dontTouchOnPlayUpdateAvailable = (payloadJson) => {
        try {
          const data = typeof payloadJson === 'string' ? JSON.parse(payloadJson) : (payloadJson || {});
          const code = Number(data.availableVersionCode) || 0;
          if (!code || this.state === 'playing') return;
          if (window.DT_LiveOps && window.DT_LiveOps.isUpdateSnoozed(code)) return;
          const cached = window.DT_LiveOps && window.DT_LiveOps.getCachedData();
          const verMeta = (cached && cached.version) || {};
          this._showUpdatePopup({
            source: 'play',
            availableVersionCode: code,
            versionName: verMeta.latestVersionName || `Build ${code}`,
            title: verMeta.title || 'New Update on Google Play!',
            notes: verMeta.notes || "A newer version of Don't Touch Cute is live on Google Play. Update now for the latest events & fixes!",
            forceUpdate: Boolean(verMeta.forceUpdate && code >= (Number(verMeta.latestVersionCode) || 0)),
          });
        } catch (_) {}
      };
      window.__dontTouchOnPlayUpdateDownloaded = () => {
        this.playUpdateDownloaded = true;
        this._showUpdatePopup({
          source: 'play',
          downloaded: true,
          forceUpdate: false,
        });
      };

      // Fetch remote live-content.json (instant events, promos, costume overrides & fallback update check)
      if (window.DT_LiveOps) {
        window.DT_LiveOps.fetchLiveContent().then((data) => {
          this._syncNotifDots();
          if (typeof this.renderWardrobe === 'function') this.renderWardrobe();
          if (this.state === 'start' && !this.pendingUpdateInfo) {
            const remoteUpd = window.DT_LiveOps.checkRemoteVersion(data);
            if (remoteUpd) this._showUpdatePopup(remoteUpd);
          }
        });
      }
    }

    _loadNyGiftClaimed() {
      try { return localStorage.getItem('dont_touch_ny2027_gift_v1') === '1'; } catch (_) { return false; }
    }

    _saveNyGiftClaimed() {
      try { localStorage.setItem('dont_touch_ny2027_gift_v1', '1'); } catch (_) {}
    }

    openNyEvent() {
      if (!this.nyEventOverlay) return;
      if (this.nyClaimGiftBtn) {
        this.nyClaimGiftBtn.disabled = this.nyGiftClaimed;
        this.nyClaimGiftBtn.textContent = this.nyGiftClaimed ? 'CLAIMED ✓' : 'CLAIM';
      }
      this._syncNotifDots();
      if (this.nyEventItemsGrid && window.DT_Wardrobe) {
        const items = window.DT_Wardrobe.WARDROBE_ITEMS.filter((it) => it.event === '2027');
        this.nyEventItemsGrid.innerHTML = items.map((it) => {
          const vis = it.slot === 'color'
            ? `<span class="ny-swatch" style="background:linear-gradient(135deg,${it.light},${it.mid},${it.dark})"></span>`
            : `<span class="ny-emoji">${it.icon}</span>`;
          const priceTxt = this.nyGiftClaimed || this.ownedCostumes.has(it.id)
            ? 'Unlocked ✓'
            : 'FREE GIFT 🎁';
          return `
            <div class="ny-item-chip">
              ${vis}
              <div class="ny-item-meta">
                <span>${this._escapeHtml(it.name)}</span>
                <span class="ny-item-price" style="color:#1f8a60;">${priceTxt}</span>
              </div>
            </div>
          `;
        }).join('');
      }
      this.nyEventOverlay.classList.remove('hidden');
      audio.playStoryChime();
    }

    closeNyEvent() {
      if (this.nyEventOverlay) this.nyEventOverlay.classList.add('hidden');
    }

    claimNyEventGift() {
      if (this.nyGiftClaimed) return;
      this.nyGiftClaimed = true;
      this._saveNyGiftClaimed();
      if (window.DT_Wardrobe && Array.isArray(window.DT_Wardrobe.WARDROBE_ITEMS)) {
        window.DT_Wardrobe.WARDROBE_ITEMS.filter((it) => it.event === '2027').forEach((it) => {
          this.ownedCostumes.add(it.id);
        });
      }
      this._saveOwnedCostumes();
      this.addCoins(100, 'ny2027');
      if (this.nyGiftDot) this.nyGiftDot.classList.add('hidden');
      if (this.nyClaimGiftBtn) {
        this.nyClaimGiftBtn.disabled = true;
        this.nyClaimGiftBtn.textContent = 'CLAIMED ✓';
      }
      audio.playEndingFanfare();
      triggerHaptic('bonus');
      this._spawnBurst(this.orb.x, this.orb.y - 40, ['#ffe066', '#ff7aa2', '#7cc4fa', '#a792f2', '#ffffff'], 34, 90, 260, 'star');
      this.openNyEvent();
    }

    _syncCoinUI() {
      const txt = this._isAdminUnlimitedCoins() ? '∞' : String(this.coins);
      if (this.coinBalanceStart) this.coinBalanceStart.textContent = txt;
      if (this.coinBalanceWardrobe) this.coinBalanceWardrobe.textContent = txt;
      if (this.coinBalanceShop) this.coinBalanceShop.textContent = txt;
    }

    addCoins(amount, source = '') {
      const n = Math.max(0, Math.floor(Number(amount) || 0));
      if (!n) return;
      this.coins += n;
      this._saveCoins();
      let bonusUnlocked = 0;
      if (source === 'coins_1500' || (source === 'stripe' && n >= 1500)) {
        const pack = getCoinPack('coins_1500');
        if (pack && Array.isArray(pack.bonusCostumeIds)) {
          pack.bonusCostumeIds.forEach((cid) => {
            if (!this.ownedCostumes.has(cid)) bonusUnlocked += 1;
            this.ownedCostumes.add(cid);
          });
          this._saveOwnedCostumes();
        }
      }
      this._syncCoinUI();
      if (source !== 'cp') {
        audio.playNewBest();
        triggerHaptic('bonus');
        if (this.coinShopDesc) {
          this.coinShopDesc.innerHTML = bonusUnlocked > 0
            ? `🎉 <strong>+${n} Coins + ${bonusUnlocked} Mythic Bonus Costumes unlocked!</strong> Balance: <strong>${this.coins} coins</strong>`
            : `🎉 <strong>+${n} Coins added!</strong> Balance: <strong>${this.coins} coins</strong>`;
        }
        this._spawnBurst(this.orb.x, this.orb.y, ['#ffcb47', '#fff099', '#ff8da6', '#a892ff', '#ffffff'], bonusUnlocked > 0 ? 32 : 18, 60, 220, 'star');
        if (this.wardrobeOverlay && !this.wardrobeOverlay.classList.contains('hidden')) {
          this._renderWardrobeGrid();
        }
      }
    }

    openWardrobe() {
      if (!this.wardrobeOverlay) return;
      this._syncCoinUI();
      this.previewCostume = { ...this.equippedCostume };
      this.tryingItem = null;
      if (this.wardrobeStatus) this.wardrobeStatus.classList.add('hidden');
      this._renderWardrobeGrid();
      this._syncWardrobeBuyBar();
      this.wardrobeOverlay.classList.remove('hidden');
      this._renderWardrobePreview();
    }

    closeWardrobe() {
      this.previewCostume = null;
      this.tryingItem = null;
      if (this.wardrobeOverlay) this.wardrobeOverlay.classList.add('hidden');
    }

    _syncWardrobeBuyBar() {
      const it = this.tryingItem;
      const isLockedTry = it && it.price > 0 && !this.ownedCostumes.has(it.id);
      if (this.wardrobeTryBadge) {
        if (isLockedTry) {
          this.wardrobeTryBadge.textContent = `Trying ${it.name} ✨`;
          this.wardrobeTryBadge.classList.remove('hidden');
        } else {
          this.wardrobeTryBadge.classList.add('hidden');
        }
      }
      if (this.wardrobeBuyBtn && this.wardrobeBuyLabel) {
        if (isLockedTry) {
          this.wardrobeBuyBtn.classList.remove('hidden');
          const affordable = this._isAdminUnlimitedCoins() || this.coins >= it.price;
          this.wardrobeBuyLabel.innerHTML = affordable
            ? `BUY ${it.name.toUpperCase()} · <img src="assets/pip-coin.png" alt="" class="dt-coin-img" /> ${this._isAdminUnlimitedCoins() ? '∞' : it.price}`
            : `GET COINS · <img src="assets/pip-coin.png" alt="" class="dt-coin-img" /> ${it.price}`;
        } else {
          this.wardrobeBuyBtn.classList.add('hidden');
        }
      }
    }

    _purchasePreviewItem() {
      const item = this.tryingItem;
      if (!item || item.price === 0 || this.ownedCostumes.has(item.id)) return;
      const isAdmin = this._isAdminUnlimitedCoins();
      if (isAdmin || this.coins >= item.price) {
        if (!isAdmin) {
          this.coins -= item.price;
          this._saveCoins();
        }
        this.ownedCostumes.add(item.id);
        this.equippedCostume[item.slot] = item.id;
        if (this.previewCostume) this.previewCostume[item.slot] = item.id;
        this._saveOwnedCostumes();
        this._saveEquippedCostume();
        this._syncCoinUI();
        this.tryingItem = null;
        audio.playNewBest();
        triggerHaptic('bonus');
        if (this.wardrobeStatus) {
          this.wardrobeStatus.textContent = `✨ Purchased & equipped ${item.name}!`;
          this.wardrobeStatus.style.color = '#1f8a60';
          this.wardrobeStatus.classList.remove('hidden');
        }
        this._renderWardrobeGrid();
        this._syncWardrobeBuyBar();
        this._renderWardrobePreview();
      } else {
        audio.playPop();
        if (this.wardrobeStatus) {
          this.wardrobeStatus.textContent = `Need ${item.price - this.coins} more coins to unlock ${item.name}.`;
          this.wardrobeStatus.style.color = '#d94c72';
          this.wardrobeStatus.classList.remove('hidden');
        }
        this.openCoinShop();
      }
    }

    _renderWardrobeGrid() {
      if (!this.wardrobeGrid) return;
      const items = getWardrobeSlot(this.activeWardrobeSlot);
      const pv = this.previewCostume || this.equippedCostume;
      this.wardrobeGrid.innerHTML = items
        .map((item) => {
          const owned = item.price === 0 || this.ownedCostumes.has(item.id);
          const equipped = this.equippedCostume[item.slot] === item.id;
          const isTrying = !owned && pv[item.slot] === item.id;
          const visual =
            item.slot === 'color'
              ? `<span class="wardrobe-item-swatch" style="background:linear-gradient(135deg,${item.light},${item.mid},${item.dark})"></span>`
              : `<span class="wardrobe-item-icon">${item.icon}</span>`;
          const pill = equipped
            ? 'Equipped'
            : isTrying
              ? 'Trying!'
              : owned
                ? 'Wear'
                : `<img src="assets/pip-coin.png" alt="" class="dt-coin-img dt-coin-img-xs" /> ${item.price}`;
          const evBadge = item.event === '2027'
            ? '<span class="wardrobe-event-tag">🎆 2027</span>'
            : (item.bonusBundle === 'coins_1500' && !owned
              ? '<span class="wardrobe-event-tag" style="background:linear-gradient(135deg,#7247d6,#ff6fa5);color:#fff;">👑 1500</span>'
              : '');
          return `
            <button type="button" class="wardrobe-item${item.event === '2027' ? ' is-event' : ''}${owned ? ' is-owned' : ''}${equipped ? ' is-equipped' : ''}${isTrying ? ' is-trying' : ''}" data-item-id="${item.id}">
              ${evBadge}
              ${visual}
              <span class="wardrobe-item-name">${item.name}</span>
              <span class="wardrobe-item-pill">${pill}</span>
            </button>
          `;
        })
        .join('');

      this.wardrobeGrid.querySelectorAll('.wardrobe-item[data-item-id]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const id = btn.getAttribute('data-item-id');
          const item = getWardrobeItem(id);
          if (!item) return;
          if (!this.previewCostume) this.previewCostume = { ...this.equippedCostume };
          const owned = item.price === 0 || this.ownedCostumes.has(item.id);
          audio.playPop();
          triggerHaptic('tap');

          if (owned) {
            this.equippedCostume[item.slot] = item.id;
            this.previewCostume[item.slot] = item.id;
            this._saveEquippedCostume();
            this.tryingItem = null;
            if (this.wardrobeStatus) this.wardrobeStatus.classList.add('hidden');
          } else {
            // TRY FIRST on Pip — NEVER auto-open the Coin Shop popup!
            this.previewCostume[item.slot] = item.id;
            this.tryingItem = item;
            if (this.wardrobeStatus) {
              this.wardrobeStatus.innerHTML =
                this.coins >= item.price
                  ? `Previewing ${item.name} — tap Buy below to keep it!`
                  : `Previewing ${item.name} (<img src="assets/pip-coin.png" alt="" class="dt-coin-img dt-coin-img-xs" /> ${item.price}). Need ${item.price - this.coins} more coins.`;
              this.wardrobeStatus.style.color = '#7c67c9';
              this.wardrobeStatus.classList.remove('hidden');
            }
          }
          this._renderWardrobeGrid();
          this._syncWardrobeBuyBar();
          this._renderWardrobePreview();
        });
      });
    }

    _renderWardrobePreview() {
      const ctx = this.wardrobeCtx;
      if (!ctx || !this.wardrobeCanvas) return;
      const W = this.wardrobeCanvas.width;
      const H = this.wardrobeCanvas.height;
      ctx.clearRect(0, 0, W, H);
      ctx.save();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
      ctx.beginPath();
      ctx.ellipse(W * 0.5, H * 0.78, 46, 12, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.translate(W * 0.5, H * 0.45 + Math.sin(this.globalTime * 3) * 3.5);
      ctx.scale(1.88, 1.88);
      const savedState = this.state;
      const savedEq = this.equippedCostume;
      this.state = 'preview';
      if (this.previewCostume) this.equippedCostume = this.previewCostume;
      this._renderOrbBodyAtOrigin(ctx, ORB_RADIUS);
      this.equippedCostume = savedEq;
      this.state = savedState;
      ctx.restore();
    }

    openCoinShop() {
      if (!this.coinShopOverlay) return;
      this._syncCoinUI();
      if (this.coinShopDesc) {
        this.coinShopDesc.innerHTML = this._isAdminUnlimitedCoins()
          ? `Balance: <strong>∞ Unlimited</strong> <span class="dev-coins-badge">DEV</span><br />Developer account (${this._escapeHtml(this.savedRecoveryEmail)})!`
          : `Balance: <strong>${this.coins} coins</strong> · 100 Coins = Rp35.000<br />Unlock cute &amp; rare costumes for Pip!`;
      }
      this._renderCoinPacks();
      this.coinShopOverlay.classList.remove('hidden');
    }

    closeCoinShop() {
      if (this.coinShopOverlay) this.coinShopOverlay.classList.add('hidden');
    }

    _renderCoinPacks() {
      if (!this.coinPackList) return;
      this.coinPackList.innerHTML = COIN_PACKS.map((p) => {
        const displayPrice = this.coinPrices[p.sku] || p.price;
        return `
          <button type="button" class="coinpack-btn" data-sku="${p.sku}">
            <span class="coinpack-icon"><img src="assets/pip-coins.png" alt="" class="dt-coin-img-pack" /></span>
            <span class="coinpack-meta">
              <span class="coinpack-title">${p.label}</span>
              <span class="coinpack-badge">${p.badge}</span>
            </span>
            <span class="coinpack-price">${displayPrice}</span>
          </button>
        `;
      }).join('');
      this.coinPackList.querySelectorAll('.coinpack-btn[data-sku]').forEach((btn) => {
        btn.addEventListener('click', () => this.buyCoinPack(btn.getAttribute('data-sku')));
      });
    }

    buyCoinPack(sku) {
      const pack = getCoinPack(sku);
      if (!pack) return;
      triggerHaptic('tap');
      audio.playPop();

      // 1. On Android app: Google Play Billing v8 consumable purchase!
      try {
        if (window.AndroidBridge && typeof window.AndroidBridge.purchaseCoins === 'function') {
          if (window.AndroidBridge.purchaseCoins(pack.sku)) return;
        }
      } catch (_) {}

      // 2. On Website: open Stripe Payment Link when configured!
      const stripeUrl = STRIPE_COIN_LINKS[pack.sku];
      if (stripeUrl && stripeUrl.startsWith('https://')) {
        window.open(stripeUrl, '_blank', 'noopener');
        if (this.coinShopDesc) {
          this.coinShopDesc.innerHTML = `Opening secure <strong>Stripe checkout</strong> for <strong>${pack.label}</strong> (${pack.price})…`;
        }
        return;
      }

      if (this.coinShopDesc) {
        this.coinShopDesc.innerHTML = `Stripe link for <strong>${pack.sku}</strong> (${pack.price}) isn't added yet. See <code>COIN_SHOP_SETUP.md</code>!`;
      }
    }

    _renderPipBackCapeLayer(ctx, r) {
      const outfit = this.equippedCostume && this.equippedCostume.outfit;
      if (outfit !== 'outfit_cape' && outfit !== 'outfit_royal' && outfit !== 'outfit_ny2027_cape' && outfit !== 'outfit_fairy_wings' && outfit !== 'outfit_angel_wings' && outfit !== 'outfit_starlight_cape' && outfit !== 'outfit_seraph_wings') return;

      ctx.save();
      if (outfit === 'outfit_seraph_wings') {
        // Grand double-tier gleaming gold & cream-rose Mythic Seraph Wings BEHIND Pip!
        const flap = Math.sin(this.globalTime * 5.0) * 0.14;
        for (const side of [-1, 1]) {
          ctx.save();
          ctx.scale(side, 1);
          ctx.rotate(flap);
          // Lower wing tier
          const lg = ctx.createLinearGradient(r * 0.25, r * 0.1, r * 1.65, r * 1.05);
          lg.addColorStop(0, '#fff7e0'); lg.addColorStop(0.6, '#ffe099'); lg.addColorStop(1, '#ff9ec2');
          ctx.fillStyle = lg; ctx.strokeStyle = '#d98f1e'; ctx.lineWidth = 1.25;
          ctx.beginPath();
          ctx.moveTo(r * 0.36, r * 0.26);
          ctx.quadraticCurveTo(r * 1.38, r * 0.22, r * 1.62, r * 0.72);
          ctx.quadraticCurveTo(r * 1.32, r * 0.88, r * 1.08, r * 0.78);
          ctx.quadraticCurveTo(r * 0.82, r * 1.04, r * 0.34, r * 0.68);
          ctx.closePath(); ctx.fill(); ctx.stroke();
          // Grand upper wing tier
          const ug = ctx.createLinearGradient(r * 0.25, -r * 1.1, r * 2.2, r * 0.4);
          ug.addColorStop(0, '#ffffff'); ug.addColorStop(0.45, '#fff3b8'); ug.addColorStop(0.85, '#ffcb47'); ug.addColorStop(1, '#ff98b8');
          ctx.fillStyle = ug; ctx.strokeStyle = '#c97e12'; ctx.lineWidth = 1.35;
          ctx.beginPath();
          ctx.moveTo(r * 0.35, -r * 0.02);
          ctx.quadraticCurveTo(r * 1.28, -r * 1.38, r * 2.22, -r * 0.78);
          ctx.quadraticCurveTo(r * 2.08, -r * 0.34, r * 1.84, -r * 0.14);
          ctx.quadraticCurveTo(r * 1.98, r * 0.12, r * 1.64, r * 0.30);
          ctx.quadraticCurveTo(r * 1.24, r * 0.56, r * 0.38, r * 0.38);
          ctx.closePath(); ctx.fill(); ctx.stroke();
          // Shimmer feather lines
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.9)'; ctx.lineWidth = 1.2;
          ctx.beginPath(); ctx.moveTo(r * 0.72, -r * 0.24); ctx.quadraticCurveTo(r * 1.38, -r * 0.64, r * 1.84, -r * 0.38); ctx.stroke();
          ctx.restore();
        }
      } else if (outfit === 'outfit_starlight_cape') {
        // Swirling cosmic Starlight Galaxy Cape BEHIND Pip!
        const flutter = Math.sin(this.globalTime * 4.0) * 2.8;
        const cg = ctx.createLinearGradient(0, -r * 0.3, 0, r * 1.3);
        cg.addColorStop(0, '#5a36b8'); cg.addColorStop(0.55, '#26246e'); cg.addColorStop(1, '#12123b');
        ctx.fillStyle = cg; ctx.strokeStyle = '#99e9ff'; ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(-r * 0.78, -r * 0.18);
        ctx.quadraticCurveTo(-r * 1.56 - flutter * 0.5, r * 0.52, -r * 1.46 - flutter, r * 1.28);
        ctx.quadraticCurveTo(-r * 0.5, r * 1.12, 0, r * 1.32);
        ctx.quadraticCurveTo(r * 0.5, r * 1.12, r * 1.46 + flutter, r * 1.28);
        ctx.quadraticCurveTo(r * 1.56 + flutter * 0.5, r * 0.52, r * 0.78, -r * 0.18);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        // Constellation stars
        ctx.fillStyle = '#fff9c4';
        drawStar(ctx, -r * 1.08 - flutter * 0.4, r * 0.66, 4, 3.6, 1.4, 0.2); ctx.fill();
        drawStar(ctx, r * 1.10 + flutter * 0.4, r * 0.58, 4, 3.8, 1.5, 0.4); ctx.fill();
        ctx.fillStyle = '#99f0ff';
        drawStar(ctx, -r * 0.90, r * 1.02, 4, 2.8, 1.1, 0); ctx.fill();
        drawStar(ctx, r * 0.92, r * 1.00, 4, 2.8, 1.1, 0.5); ctx.fill();
      } else if (outfit === 'outfit_fairy_wings') {
        // Iridescent fluttering pastel butterfly/fairy wings BEHIND Pip!
        const flap = Math.sin(this.globalTime * 8.2) * 0.16;
        for (const side of [-1, 1]) {
          ctx.save();
          ctx.scale(side, 1);
          ctx.rotate(flap);
          // Lower translucent wing
          const lowGrad = ctx.createLinearGradient(0, 0, r * 1.4, r * 1.1);
          lowGrad.addColorStop(0, 'rgba(195, 240, 255, 0.92)');
          lowGrad.addColorStop(0.55, 'rgba(225, 195, 255, 0.85)');
          lowGrad.addColorStop(1, 'rgba(255, 192, 232, 0.78)');
          ctx.fillStyle = lowGrad;
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.96)';
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(r * 0.45, r * 0.1);
          ctx.bezierCurveTo(r * 1.65, r * 0.1, r * 1.65, r * 1.05, r * 0.65, r * 0.82);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          // Upper grand wing
          const upGrad = ctx.createLinearGradient(0, -r * 0.8, r * 1.85, r * 0.15);
          upGrad.addColorStop(0, 'rgba(255, 255, 255, 0.94)');
          upGrad.addColorStop(0.45, 'rgba(166, 238, 255, 0.88)');
          upGrad.addColorStop(1, 'rgba(255, 168, 224, 0.86)');
          ctx.fillStyle = upGrad;
          ctx.beginPath();
          ctx.moveTo(r * 0.45, -r * 0.05);
          ctx.bezierCurveTo(r * 1.25, -r * 1.25, r * 2.15, -r * 0.65, r * 1.62, r * 0.25);
          ctx.quadraticCurveTo(r * 1.05, r * 0.42, r * 0.45, r * 0.1);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          // Tiny shimmer dots (separate subpaths so fill never draws connector wedges!)
          ctx.fillStyle = 'rgba(255, 255, 255, 0.94)';
          ctx.beginPath(); ctx.arc(r * 1.25, -r * 0.42, 2.0, 0, Math.PI * 2); ctx.fill();
          ctx.beginPath(); ctx.arc(r * 1.48, -r * 0.16, 1.35, 0, Math.PI * 2); ctx.fill();
          ctx.beginPath(); ctx.arc(r * 1.12, r * 0.52, 1.45, 0, Math.PI * 2); ctx.fill();
          ctx.restore();
        }
      } else if (outfit === 'outfit_angel_wings') {
        // Fluffy layered golden-white feathery Cloud Angel Wings BEHIND Pip!
        const flap = Math.sin(this.globalTime * 4.5) * 0.12;
        for (const side of [-1, 1]) {
          ctx.save();
          ctx.scale(side, 1);
          ctx.rotate(flap);
          const wGrad = ctx.createLinearGradient(r * 0.3, -r * 0.9, r * 1.9, r * 0.6);
          wGrad.addColorStop(0, '#ffffff');
          wGrad.addColorStop(0.68, '#fff8e8');
          wGrad.addColorStop(1, '#ffe2b8');
          ctx.fillStyle = wGrad;
          ctx.strokeStyle = '#ffd57a';
          ctx.lineWidth = 1.4;
          // Main wing silhouette with scalloped soft feathers
          ctx.beginPath();
          ctx.moveTo(r * 0.4, r * 0.05);
          ctx.quadraticCurveTo(r * 1.25, -r * 1.18, r * 2.05, -r * 0.68);
          ctx.quadraticCurveTo(r * 1.92, -r * 0.30, r * 1.72, -r * 0.12);
          ctx.quadraticCurveTo(r * 1.88, r * 0.12, r * 1.56, r * 0.30);
          ctx.quadraticCurveTo(r * 1.62, r * 0.56, r * 1.26, r * 0.60);
          ctx.quadraticCurveTo(r * 0.90, r * 0.78, r * 0.42, r * 0.46);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          // Soft inner feather arcs
          ctx.strokeStyle = 'rgba(255, 210, 128, 0.72)';
          ctx.lineWidth = 1.1;
          ctx.beginPath();
          ctx.moveTo(r * 0.75, -r * 0.16);
          ctx.quadraticCurveTo(r * 1.32, -r * 0.46, r * 1.72, -r * 0.25);
          ctx.moveTo(r * 0.72, r * 0.12);
          ctx.quadraticCurveTo(r * 1.22, r * 0.04, r * 1.50, r * 0.22);
          ctx.stroke();
          ctx.restore();
        }
      } else if (outfit === 'outfit_ny2027_cape') {
        // Billowing Midnight & Gold Firework Cape BEHIND Pip!
        const flutter = Math.sin(this.globalTime * 4.4) * 2.8;
        ctx.fillStyle = '#262b6b';
        ctx.strokeStyle = '#ffda6b';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(-r * 0.74, -r * 0.16);
        ctx.quadraticCurveTo(-r * 1.48 - flutter * 0.5, r * 0.55, -r * 1.38 - flutter, r * 1.24);
        ctx.quadraticCurveTo(-r * 0.5, r * 1.08, 0, r * 1.28);
        ctx.quadraticCurveTo(r * 0.5, r * 1.08, r * 1.38 + flutter, r * 1.24);
        ctx.quadraticCurveTo(r * 1.48 + flutter * 0.5, r * 0.55, r * 0.74, -r * 0.16);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        // Twinkling gold stars on cape
        ctx.fillStyle = '#ffe46b';
        drawStar(ctx, -r * 1.02 - flutter * 0.4, r * 0.78, 4, 3.8, 1.5, 0.2); ctx.fill();
        drawStar(ctx, r * 1.04 + flutter * 0.4, r * 0.72, 4, 4.0, 1.6, 0.5); ctx.fill();
        ctx.fillStyle = '#ff85b3';
        drawStar(ctx, -r * 0.88, r * 1.04, 4, 2.8, 1.1, 0); ctx.fill();
        drawStar(ctx, r * 0.86, r * 1.02, 4, 2.8, 1.1, 0.4); ctx.fill();
      } else if (outfit === 'outfit_cape') {
        // Billowing crimson Superhero Cape BEHIND Pip's body!
        const flutter = Math.sin(this.globalTime * 4.2) * 2.6;
        ctx.fillStyle = '#e03e52';
        ctx.strokeStyle = '#8c1d30';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(-r * 0.72, -r * 0.15);
        ctx.quadraticCurveTo(-r * 1.42 - flutter * 0.5, r * 0.55, -r * 1.32 - flutter, r * 1.18);
        ctx.quadraticCurveTo(-r * 0.5, r * 1.04, 0, r * 1.24);
        ctx.quadraticCurveTo(r * 0.5, r * 1.04, r * 1.32 + flutter, r * 1.18);
        ctx.quadraticCurveTo(r * 1.42 + flutter * 0.5, r * 0.55, r * 0.72, -r * 0.15);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Warm golden inner cape fold accents flaring behind both sides
        ctx.strokeStyle = 'rgba(255, 224, 118, 0.78)';
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.moveTo(-r * 0.78, r * 0.25);
        ctx.quadraticCurveTo(-r * 1.1, r * 0.75, -r * 1.04 - flutter * 0.6, r * 1.08);
        ctx.moveTo(r * 0.78, r * 0.25);
        ctx.quadraticCurveTo(r * 1.1, r * 0.75, r * 1.04 + flutter * 0.6, r * 1.08);
        ctx.stroke();
      } else {
        // Regal velvet purple Royal Mantle flaring BEHIND Pip's body!
        const flutter = Math.sin(this.globalTime * 3.0) * 1.8;
        ctx.fillStyle = '#6c3bb8';
        ctx.strokeStyle = '#3b1c70';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(-r * 0.76, -r * 0.18);
        ctx.quadraticCurveTo(-r * 1.46, r * 0.56, -r * 1.34 - flutter, r * 1.22);
        ctx.quadraticCurveTo(0, r * 1.32, r * 1.34 + flutter, r * 1.22);
        ctx.quadraticCurveTo(r * 1.46, r * 0.56, r * 0.76, -r * 0.18);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
    }

    _renderOrbBodyAtOrigin(ctx, r) {
      // Draw flowing capes BEHIND Pip's round body!
      this._renderPipBackCapeLayer(ctx, r);
      const colItem = getWardrobeItem(this.equippedCostume.color) || { light: '#fff9fc', mid: '#ffb7cd', dark: '#ff779d', blush: 'rgba(255, 102, 145, 0.45)' };
      const bodyGrad = ctx.createRadialGradient(-r * 0.32, -r * 0.35, 3, 0, 0, r);
      bodyGrad.addColorStop(0, colItem.light);
      bodyGrad.addColorStop(0.52, colItem.mid);
      bodyGrad.addColorStop(1, colItem.dark);
      ctx.fillStyle = bodyGrad;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.lineWidth = 2.4;
      ctx.strokeStyle = 'rgba(255,255,255,0.95)';
      ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      ctx.beginPath();
      ctx.ellipse(-6, -8, 4.6, 2.6, -0.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = colItem.blush;
      ctx.beginPath();
      ctx.ellipse(-9, 3, 2.8, 1.6, 0, 0, Math.PI * 2);
      ctx.ellipse(9, 3, 2.8, 1.6, 0, 0, Math.PI * 2);
      ctx.fill();
      this._renderPipCostumeLayer(ctx, r, 0);
    }

    _renderPipCostumeLayer(ctx, r, fx = 0) {
      const hat = this.equippedCostume.hat;
      const outfit = this.equippedCostume.outfit;
      const eyes = this.equippedCostume.eyes;

      ctx.save();
      ctx.fillStyle = '#3d1936';
      ctx.strokeStyle = '#3d1936';
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.lineWidth = 2;
      if (eyes === 'eyes_shades') {
        ctx.fillStyle = '#201630';
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.0;
        drawRoundedRect(ctx, -12.5 + fx, -4.8, 10.5, 7.2, 2.6); ctx.fill(); ctx.stroke();
        drawRoundedRect(ctx, 2 + fx, -4.8, 10.5, 7.2, 2.6); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#201630';
        ctx.fillRect(-2 + fx, -2.5, 4, 2.2);
        ctx.fillStyle = 'rgba(255,255,255,0.65)';
        ctx.fillRect(-10.5 + fx, -3.2, 3.2, 1.9); ctx.fillRect(4 + fx, -3.2, 3.2, 1.9);
      } else if (eyes === 'eyes_heart') {
        // Plump kawaii Bezier hearts — vibrant cherry-ruby red with crisp soft white rim (NO black outline!)
        ctx.fillStyle = '#ff245e';
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.92)';
        ctx.lineWidth = 0.85;
        for (const hx of [-5.9, 5.9]) {
          const cx = hx + fx;
          const cy = -0.9;
          const s = 4.9;
          ctx.beginPath();
          ctx.moveTo(cx, cy + s * 0.88);
          ctx.bezierCurveTo(cx - s * 1.18, cy + s * 0.12, cx - s * 1.18, cy - s * 0.88, cx, cy - s * 0.26);
          ctx.bezierCurveTo(cx + s * 1.18, cy - s * 0.88, cx + s * 1.18, cy + s * 0.12, cx, cy + s * 0.88);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
          ctx.beginPath();
          ctx.arc(cx - s * 0.34, cy - s * 0.18, s * 0.2, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#ff245e';
        }
      } else if (eyes === 'eyes_halo') {
        // Bright glowing Galaxy Stars with soft white halo & skin-matched accent border (no harsh black/plum!)
        const skinCol = getWardrobeItem(this.equippedCostume && this.equippedCostume.color);
        const rimCol = (skinCol && skinCol.dark) ? skinCol.dark : '#ff6d9a';
        for (const sx of [-6.2, 6.2]) {
          const ex = sx + fx;
          const ey = -1.5;
          drawStar(ctx, ex, ey, 4, 5.4, 2.25, 0.15);
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.96)';
          ctx.lineWidth = 2.15;
          ctx.stroke();
          const hg = ctx.createLinearGradient(ex - 4, ey - 5, ex + 4, ey + 5);
          hg.addColorStop(0.0, '#ffeaff');
          hg.addColorStop(0.48, '#c47cff');
          hg.addColorStop(1.0, '#7a3eff');
          ctx.fillStyle = hg;
          ctx.fill();
          ctx.strokeStyle = rimCol;
          ctx.lineWidth = 1.0;
          ctx.stroke();
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.arc(ex - 0.75, ey - 0.95, 1.05, 0, Math.PI * 2);
          ctx.fill();
          ctx.beginPath();
          ctx.arc(ex + 0.95, ey + 0.85, 0.52, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (eyes === 'eyes_ny2027_star') {
        // Sparkling champagne-gold 2027 celebration star eyes with soft white halo & warm amber rim!
        for (const sx of [-6.2, 6.2]) {
          const ex = sx + fx;
          const ey = -1.6;
          drawStar(ctx, ex, ey, 5, 5.1, 2.35, -0.2);
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.94)';
          ctx.lineWidth = 2.1;
          ctx.stroke();
          const stGrad = ctx.createLinearGradient(ex - 3, ey - 5, ex + 3, ey + 5);
          stGrad.addColorStop(0.0, '#fff9bd');
          stGrad.addColorStop(0.45, '#ffd942');
          stGrad.addColorStop(1.0, '#ffae1a');
          ctx.fillStyle = stGrad;
          ctx.fill();
          ctx.strokeStyle = '#d47f0e';
          ctx.lineWidth = 0.95;
          ctx.stroke();
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.arc(ex - 0.85, ey - 1.1, 1.15, 0, Math.PI * 2);
          ctx.fill();
          ctx.beginPath();
          ctx.arc(ex + 1.0, ey + 0.9, 0.55, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (eyes === 'eyes_royal_hearts') {
        // Faceted glowing ruby-rose Imperial Heart eyes with soft white halo & gold rim!
        for (const hx of [-6.0, 6.0]) {
          const cx = hx + fx;
          const cy = -1.0;
          const s = 4.9;
          ctx.beginPath();
          ctx.moveTo(cx, cy + s * 0.88);
          ctx.bezierCurveTo(cx - s * 1.15, cy + s * 0.12, cx - s * 1.08, cy - s * 0.92, cx, cy - s * 0.28);
          ctx.bezierCurveTo(cx + s * 1.08, cy - s * 0.92, cx + s * 1.15, cy + s * 0.12, cx, cy + s * 0.88);
          ctx.closePath();
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.96)'; ctx.lineWidth = 2.0; ctx.stroke();
          const hg = ctx.createLinearGradient(cx - 4, cy - 4, cx + 4, cy + 4);
          hg.addColorStop(0, '#ff85b3'); hg.addColorStop(0.5, '#ff1e56'); hg.addColorStop(1, '#c40f4a');
          ctx.fillStyle = hg; ctx.fill();
          ctx.strokeStyle = '#ffdf78'; ctx.lineWidth = 0.9; ctx.stroke();
          ctx.fillStyle = '#ffffff';
          ctx.beginPath(); ctx.arc(cx - 1.5, cy - 1.2, 1.05, 0, Math.PI * 2); ctx.fill();
          ctx.beginPath(); ctx.arc(cx + 1.3, cy + 1.1, 0.55, 0, Math.PI * 2); ctx.fill();
        }
      } else if (eyes === 'eyes_nova_galaxy') {
        // Deep cosmos Nova Galaxy eyes with swirling cyan-pink stardust & 4-point star gleams!
        for (const sx of [-5.9, 5.9]) {
          const ex = sx + fx;
          const ey = -1.2;
          const ng = ctx.createRadialGradient(ex - 0.8, ey - 0.8, 0.5, ex, ey, 3.8);
          ng.addColorStop(0.0, '#7ff3ff');
          ng.addColorStop(0.45, '#5942d6');
          ng.addColorStop(1.0, '#1e164d');
          ctx.beginPath(); ctx.arc(ex, ey, 3.7, 0, Math.PI * 2);
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.95)'; ctx.lineWidth = 1.9; ctx.stroke();
          ctx.fillStyle = ng; ctx.fill();
          ctx.strokeStyle = '#ff98d6'; ctx.lineWidth = 0.85; ctx.stroke();
          ctx.fillStyle = '#ffffff';
          drawStar(ctx, ex - 0.9, ey - 0.9, 4, 2.2, 0.75, 0.15); ctx.fill();
          ctx.fillStyle = '#ffec85';
          ctx.beginPath(); ctx.arc(ex + 1.25, ey + 1.15, 0.65, 0, Math.PI * 2); ctx.fill();
        }
      } else if (eyes === 'eyes_gem_diamond') {
        // Shimmering faceted sky-aqua Crystal Gem eyes!
        for (const sx of [-6.0, 6.0]) {
          const ex = sx + fx;
          const ey = -1.3;
          ctx.beginPath();
          ctx.moveTo(ex, ey - 5.2);
          ctx.lineTo(ex + 4.2, ey);
          ctx.lineTo(ex, ey + 4.6);
          ctx.lineTo(ex - 4.2, ey);
          ctx.closePath();
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.96)';
          ctx.lineWidth = 2.0;
          ctx.stroke();
          const dg = ctx.createLinearGradient(ex - 3.5, ey - 4.5, ex + 3.5, ey + 4.5);
          dg.addColorStop(0.0, '#dffeff');
          dg.addColorStop(0.45, '#64dcff');
          dg.addColorStop(1.0, '#5a8cff');
          ctx.fillStyle = dg;
          ctx.fill();
          ctx.strokeStyle = '#3368c2';
          ctx.lineWidth = 0.85;
          ctx.stroke();
          // Gloss facet lines
          ctx.fillStyle = 'rgba(255, 255, 255, 0.82)';
          ctx.beginPath();
          ctx.moveTo(ex, ey - 4.1);
          ctx.lineTo(ex + 2.1, ey - 0.5);
          ctx.lineTo(ex - 1.5, ey - 0.5);
          ctx.closePath();
          ctx.fill();
        }
      } else if (eyes === 'eyes_crescent_moon') {
        // Dreamy golden-lavender Crescent Moon eyes with twinkling stars!
        for (const sx of [-6.0, 6.0]) {
          const ex = sx + fx;
          const ey = -1.4;
          ctx.save();
          ctx.translate(ex, ey);
          ctx.rotate(sx < 0 ? -0.25 : 0.25);
          ctx.beginPath();
          ctx.arc(0, 0, 4.7, Math.PI * 0.22, Math.PI * 1.78, false);
          ctx.quadraticCurveTo(-0.5, 0, Math.cos(Math.PI * 0.22) * 4.7, Math.sin(Math.PI * 0.22) * 4.7);
          ctx.closePath();
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.94)';
          ctx.lineWidth = 2.0;
          ctx.stroke();
          const mg = ctx.createLinearGradient(-4, -4, 4, 4);
          mg.addColorStop(0, '#fff7bd');
          mg.addColorStop(0.55, '#ffd75e');
          mg.addColorStop(1, '#c59bff');
          ctx.fillStyle = mg;
          ctx.fill();
          ctx.strokeStyle = '#9c6ae0';
          ctx.lineWidth = 0.85;
          ctx.stroke();
          ctx.fillStyle = '#ffffff';
          drawStar(ctx, 2.8, -0.3, 4, 1.8, 0.7, 0);
          ctx.fill();
          ctx.restore();
        }
      } else if (eyes === 'eyes_rainbow_prism') {
        // Glossy kawaii Prism Sparkle gradient eyes!
        for (const sx of [-5.8, 5.8]) {
          const ex = sx + fx;
          const ey = -1.2;
          const pg = ctx.createLinearGradient(ex - 3, ey - 3.6, ex + 3, ey + 3.6);
          pg.addColorStop(0.0, '#ff7ec3');
          pg.addColorStop(0.35, '#ffdf6b');
          pg.addColorStop(0.7, '#64e3ff');
          pg.addColorStop(1.0, '#9e7eff');
          ctx.beginPath();
          ctx.arc(ex, ey, 3.6, 0, Math.PI * 2);
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 1.9;
          ctx.stroke();
          ctx.fillStyle = pg;
          ctx.fill();
          ctx.strokeStyle = '#6f4eb0';
          ctx.lineWidth = 0.8;
          ctx.stroke();
          ctx.fillStyle = '#331542';
          ctx.beginPath();
          ctx.arc(ex, ey + 0.1, 1.75, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.arc(ex - 1.25, ey - 1.25, 1.25, 0, Math.PI * 2);
          ctx.arc(ex + 1.15, ey + 1.05, 0.62, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (eyes === 'eyes_sparkle') {
        ctx.fillStyle = '#331530';
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 0.85;
        ctx.beginPath();
        ctx.arc(-5.6 + fx, -1.2, 3.1, 0, Math.PI * 2);
        ctx.arc(5.6 + fx, -1.2, 3.1, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(-6.6 + fx, -2.3, 1.25, 0, Math.PI * 2);
        ctx.arc(4.6 + fx, -2.3, 1.25, 0, Math.PI * 2);
        ctx.arc(-4.7 + fx, -0.2, 0.65, 0, Math.PI * 2);
        ctx.arc(6.5 + fx, -0.2, 0.65, 0, Math.PI * 2); ctx.fill();
      } else if (this.state === 'preview') {
        ctx.fillStyle = '#3d1936';
        ctx.beginPath();
        ctx.arc(-5.6 + fx, -1.2, 2.6, 0, Math.PI * 2);
        ctx.arc(5.6 + fx, -1.2, 2.6, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(-6.4 + fx, -2.0, 0.9, 0, Math.PI * 2);
        ctx.arc(4.8 + fx, -2.0, 0.9, 0, Math.PI * 2); ctx.fill();
      }
      if (this.state === 'preview') {
        ctx.strokeStyle = '#3d1936'; ctx.lineWidth = 1.9;
        ctx.beginPath(); ctx.arc(fx, 2.9, 2.8, 0.2, Math.PI - 0.2); ctx.stroke();
      }
      ctx.restore();

      ctx.save();
      if (outfit === 'outfit_bowtie') {
        ctx.fillStyle = '#5c4178';
        ctx.beginPath(); ctx.moveTo(0, r * 0.52); ctx.lineTo(-7.5, r * 0.34); ctx.lineTo(-7.5, r * 0.72); ctx.closePath(); ctx.fill();
        ctx.beginPath(); ctx.moveTo(0, r * 0.52); ctx.lineTo(7.5, r * 0.34); ctx.lineTo(7.5, r * 0.72); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#ffcb47'; ctx.beginPath(); ctx.arc(0, r * 0.52, 2.6, 0, Math.PI * 2); ctx.fill();
      } else if (outfit === 'outfit_scarf') {
        // Cozy knitted teal-mint & cream striped scarf with diagonal fluttering tail, knot & tassels!
        ctx.save();
        // Gently fluttering tail behind the neck wrap
        ctx.fillStyle = '#2c9c99';
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.moveTo(4, r * 0.52);
        ctx.lineTo(10.5, r * 0.5);
        ctx.lineTo(14, r * 1.12);
        ctx.lineTo(6.5, r * 1.15);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        // Cream knit stripe on tail
        ctx.fillStyle = '#fff8dc';
        ctx.fillRect(6.2, r * 0.78, 5.8, 2.1);
        // Cute tiny fringe tassels at end of tail
        ctx.strokeStyle = '#ffe29c';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(7.4, r * 1.15); ctx.lineTo(7.1, r * 1.32);
        ctx.moveTo(10.2, r * 1.14); ctx.lineTo(10.3, r * 1.32);
        ctx.moveTo(12.9, r * 1.12); ctx.lineTo(13.4, r * 1.29);
        ctx.stroke();

        // Main curved neck wrap (wraps snugly around Pip's curved bottom!)
        ctx.fillStyle = '#38b8b3';
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.moveTo(-14.5, r * 0.36);
        ctx.quadraticCurveTo(0, r * 0.62, 14.5, r * 0.36);
        ctx.lineTo(13.5, r * 0.68);
        ctx.quadraticCurveTo(0, r * 0.94, -13.5, r * 0.68);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Soft cream knitted stripes across the wrap
        ctx.fillStyle = '#fff8dc';
        ctx.fillRect(-8.5, r * 0.49, 2.3, r * 0.28);
        ctx.fillRect(-1.1, r * 0.54, 2.3, r * 0.28);
        ctx.fillRect(6.2, r * 0.49, 2.3, r * 0.28);

        // Cozy rounded knot on the right side
        ctx.fillStyle = '#4ad1cb';
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.1;
        drawRoundedRect(ctx, 2.6, r * 0.42, 7.2, 6.2, 2.8);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      } else if (outfit === 'outfit_collar') {
        // Iconic navy & white Sailor Collar with double crisp stripes & bright red neckerchief bow!
        ctx.save();
        // Curved navy sailor collar flaps wrapping Pip's front shoulders
        ctx.fillStyle = '#2c5d8f';
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(-15.5, r * 0.28);
        ctx.quadraticCurveTo(-13, r * 0.85, 0, r * 0.92);
        ctx.quadraticCurveTo(13, r * 0.85, 15.5, r * 0.28);
        ctx.lineTo(10, r * 0.42);
        ctx.lineTo(0, r * 0.72);
        ctx.lineTo(-10, r * 0.42);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Crisp double white sailor stripe trim
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.05;
        ctx.beginPath();
        ctx.moveTo(-13.4, r * 0.42);
        ctx.quadraticCurveTo(-10.5, r * 0.76, 0, r * 0.82);
        ctx.quadraticCurveTo(10.5, r * 0.76, 13.4, r * 0.42);
        ctx.stroke();

        // Iconic bright red front neckerchief bow & tails
        ctx.fillStyle = '#f04a62';
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 0.85;
        // Ribbon tails
        ctx.beginPath();
        ctx.moveTo(-1.2, r * 0.72); ctx.lineTo(-4.8, r * 1.15); ctx.lineTo(-1.2, r * 1.08); ctx.closePath();
        ctx.moveTo(1.2, r * 0.72); ctx.lineTo(4.8, r * 1.15); ctx.lineTo(1.2, r * 1.08); ctx.closePath();
        ctx.fill(); ctx.stroke();
        // Bow loops & knot
        ctx.beginPath();
        ctx.ellipse(-4.4, r * 0.68, 3.8, 2.4, -0.25, 0, Math.PI * 2);
        ctx.ellipse(4.4, r * 0.68, 3.8, 2.4, 0.25, 0, Math.PI * 2);
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#ff6d82';
        ctx.beginPath(); ctx.arc(0, r * 0.69, 2.3, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.restore();
      } else if (outfit === 'outfit_cape') {
        // FRONT ONLY: curved gold cape strap & round hero clasp across Pip's throat (cape itself billows behind!)
        ctx.save();
        ctx.strokeStyle = '#ffcb47';
        ctx.lineWidth = 2.8;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(-r * 0.68, r * 0.46);
        ctx.quadraticCurveTo(0, r * 0.72, r * 0.68, r * 0.46);
        ctx.stroke();
        ctx.fillStyle = '#ffe066';
        ctx.strokeStyle = '#996400';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(0, r * 0.58, 3.6, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      } else if (outfit === 'outfit_ny2027_sash') {
        // New Year 2027 3D-wrapped golden satin sash hugging Pip's sphere + plush midnight velvet bowtie!
        const s = r / 20;
        const innerR = Math.max(4, r - 0.85);
        ctx.save();
        // Clip flush to Pip's inner circle border so the sash wraps cleanly around the globe
        ctx.beginPath();
        ctx.arc(0, 0, innerR, 0, Math.PI * 2);
        ctx.clip();

        // Soft cast shadow on Pip's body directly beneath the sash
        ctx.fillStyle = 'rgba(92, 54, 0, 0.24)';
        ctx.beginPath();
        ctx.moveTo(-r * 1.12, r * 0.08);
        ctx.quadraticCurveTo(-r * 0.04, r * 0.64, r * 1.12, r * 0.44);
        ctx.lineTo(r * 1.12, r * 0.96);
        ctx.quadraticCurveTo(-r * 0.04, r * 1.10, -r * 1.12, r * 0.56);
        ctx.closePath();
        ctx.fill();

        // Rich curved satin ribbon band with spherical left-to-right gold shading
        const sashGrad = ctx.createLinearGradient(-r, r * 0.1, r, r * 0.82);
        sashGrad.addColorStop(0.0, '#c98816');
        sashGrad.addColorStop(0.24, '#ffd85a');
        sashGrad.addColorStop(0.46, '#fff4b8');
        sashGrad.addColorStop(0.72, '#f7be30');
        sashGrad.addColorStop(1.0, '#b5740e');
        ctx.fillStyle = sashGrad;
        ctx.beginPath();
        ctx.moveTo(-r * 1.12, r * 0.02);
        ctx.quadraticCurveTo(-r * 0.04, r * 0.58, r * 1.12, r * 0.38);
        ctx.lineTo(r * 1.12, r * 0.88);
        ctx.quadraticCurveTo(-r * 0.04, r * 1.04, -r * 1.12, r * 0.48);
        ctx.closePath();
        ctx.fill();

        // Satin top-edge & bottom-edge gold piping + inner ivory shimmer lines
        ctx.strokeStyle = '#9e6500';
        ctx.lineWidth = 1.25 * s;
        ctx.beginPath();
        ctx.moveTo(-r * 1.12, r * 0.02);
        ctx.quadraticCurveTo(-r * 0.04, r * 0.58, r * 1.12, r * 0.38);
        ctx.moveTo(-r * 1.12, r * 0.48);
        ctx.quadraticCurveTo(-r * 0.04, r * 1.04, r * 1.12, r * 0.88);
        ctx.stroke();

        ctx.strokeStyle = 'rgba(255, 250, 214, 0.88)';
        ctx.lineWidth = 1.0 * s;
        ctx.beginPath();
        ctx.moveTo(-r * 1.04, r * 0.11);
        ctx.quadraticCurveTo(-r * 0.04, r * 0.65, r * 1.04, r * 0.47);
        ctx.moveTo(-r * 1.04, r * 0.39);
        ctx.quadraticCurveTo(-r * 0.04, r * 0.94, r * 1.04, r * 0.78);
        ctx.stroke();

        // Subtle satin sheen highlight across the front curve
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
        ctx.lineWidth = 2.6 * s;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(-r * 0.64, r * 0.34);
        ctx.quadraticCurveTo(-r * 0.18, r * 0.56, r * 0.14, r * 0.59);
        ctx.stroke();

        // Twinkling little star accents embroidered on left & right curves
        ctx.fillStyle = '#fff9d6';
        drawStar(ctx, -r * 0.58, r * 0.41, 4, 2.5 * s, 1.0 * s, 0.15);
        ctx.fill();
        drawStar(ctx, r * 0.58, r * 0.68, 4, 2.4 * s, 0.95 * s, 0.35);
        ctx.fill();
        ctx.restore();

        // Plush midnight velvet bowtie sitting cleanly centered on the sash
        ctx.save();
        const by = r * 0.61;
        const bowGrad = ctx.createLinearGradient(0, by - 4.5 * s, 0, by + 4.5 * s);
        bowGrad.addColorStop(0, '#3e4596');
        bowGrad.addColorStop(1, '#1d2257');
        ctx.fillStyle = bowGrad;
        ctx.strokeStyle = '#ffdf75';
        ctx.lineWidth = 0.85 * s;
        ctx.beginPath();
        ctx.ellipse(-4.6 * s, by, 4.4 * s, 3.0 * s, -0.18, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.ellipse(4.6 * s, by, 4.4 * s, 3.0 * s, 0.18, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#ffe48d';
        ctx.strokeStyle = '#9e6500';
        ctx.lineWidth = 0.95 * s;
        ctx.beginPath();
        ctx.arc(0, by, 2.6 * s, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
        ctx.beginPath();
        ctx.arc(-0.7 * s, by - 0.8 * s, 0.85 * s, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      } else if (outfit === 'outfit_ny2027_cape') {
        // FRONT ONLY: midnight & gold starlight clasp
        ctx.save();
        ctx.strokeStyle = '#ffe066';
        ctx.lineWidth = 2.6;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(-r * 0.68, r * 0.46);
        ctx.quadraticCurveTo(0, r * 0.72, r * 0.68, r * 0.46);
        ctx.stroke();
        ctx.fillStyle = '#ffe46b';
        ctx.strokeStyle = '#36215c';
        ctx.lineWidth = 1.1;
        drawStar(ctx, 0, r * 0.59, 4, 4.8, 2.0, 0);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      } else if (outfit === 'outfit_seraph_wings') {
        // Front radiant sunburst heart clasp matching golden seraph wings
        ctx.save();
        ctx.strokeStyle = '#ffd966'; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(-r * 0.66, r * 0.46); ctx.quadraticCurveTo(0, r * 0.72, r * 0.66, r * 0.46); ctx.stroke();
        ctx.fillStyle = '#fff3b8'; ctx.strokeStyle = '#c97e12'; ctx.lineWidth = 1.0;
        drawStar(ctx, 0, r * 0.59, 6, 4.9, 2.4, 0); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#ff5e96';
        ctx.beginPath(); ctx.arc(0, r * 0.59, 1.9, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      } else if (outfit === 'outfit_starlight_cape') {
        // Front glowing crescent cosmos clasp
        ctx.save();
        ctx.strokeStyle = '#99e9ff'; ctx.lineWidth = 2.3; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(-r * 0.68, r * 0.46); ctx.quadraticCurveTo(0, r * 0.72, r * 0.68, r * 0.46); ctx.stroke();
        ctx.fillStyle = '#fff5b0'; ctx.strokeStyle = '#4a3299'; ctx.lineWidth = 1.0;
        ctx.beginPath(); ctx.arc(0, r * 0.59, 3.6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#5ce6ff';
        drawStar(ctx, 0, r * 0.59, 4, 2.5, 1.0, 0); ctx.fill();
        ctx.restore();
      } else if (outfit === 'outfit_pearl_kimono') {
        // Curved pastel pink & cream silk Sakura Wrap with golden obi sash + blossom!
        const s = r / 20;
        const innerR = Math.max(4, r - 0.85);
        ctx.save();
        ctx.beginPath();
        ctx.arc(0, 0, innerR, 0, Math.PI * 2);
        ctx.clip();
        // Soft silk body wrap
        const kg = ctx.createLinearGradient(-r, r * 0.15, r, r * 0.9);
        kg.addColorStop(0, '#ffd6e6');
        kg.addColorStop(0.5, '#ff9ec2');
        kg.addColorStop(1, '#e86f9e');
        ctx.fillStyle = kg;
        ctx.beginPath();
        ctx.moveTo(-r * 1.1, r * 0.25);
        ctx.quadraticCurveTo(0, r * 0.68, r * 1.1, r * 0.25);
        ctx.lineTo(r * 1.1, r * 1.15);
        ctx.lineTo(-r * 1.1, r * 1.15);
        ctx.closePath();
        ctx.fill();
        // Cream silk crossover lapels
        ctx.strokeStyle = '#fff9f2';
        ctx.lineWidth = 3.2 * s;
        ctx.beginPath();
        ctx.moveTo(-r * 0.92, r * 0.28);
        ctx.lineTo(r * 0.45, r * 0.82);
        ctx.moveTo(r * 0.92, r * 0.28);
        ctx.lineTo(-r * 0.45, r * 0.82);
        ctx.stroke();
        // Golden obi sash
        ctx.fillStyle = '#ffd966';
        ctx.strokeStyle = '#d4871e';
        ctx.lineWidth = 0.95 * s;
        ctx.beginPath();
        ctx.moveTo(-r * 1.05, r * 0.56);
        ctx.quadraticCurveTo(0, r * 0.72, r * 1.05, r * 0.56);
        ctx.lineTo(r * 1.05, r * 0.82);
        ctx.quadraticCurveTo(0, r * 0.98, -r * 1.05, r * 0.82);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
        // Tiny 5-petal sakura gem pinned on the obi center
        ctx.save();
        ctx.translate(0, r * 0.74);
        ctx.fillStyle = '#fff0f6';
        for (let i = 0; i < 5; i += 1) {
          const a = (i * Math.PI * 2) / 5 - Math.PI / 2;
          ctx.beginPath();
          ctx.arc(Math.cos(a) * 2.5 * s, Math.sin(a) * 2.5 * s, 1.8 * s, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = '#ffcf48';
        ctx.beginPath();
        ctx.arc(0, 0, 1.3 * s, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      } else if (outfit === 'outfit_fairy_wings') {
        // Front jewel flower clasp matching iridescent wings
        ctx.save();
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.92)';
        ctx.lineWidth = 2.2;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(-r * 0.62, r * 0.48);
        ctx.quadraticCurveTo(0, r * 0.72, r * 0.62, r * 0.48);
        ctx.stroke();
        ctx.fillStyle = '#8ef0ff';
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.0;
        drawStar(ctx, 0, r * 0.60, 4, 4.4, 1.8, 0);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      } else if (outfit === 'outfit_angel_wings') {
        // Delicate golden silk ribbon bow clasp across front
        ctx.save();
        ctx.strokeStyle = '#ffe285';
        ctx.lineWidth = 2.2;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(-r * 0.64, r * 0.46);
        ctx.quadraticCurveTo(0, r * 0.70, r * 0.64, r * 0.46);
        ctx.stroke();
        ctx.fillStyle = '#fff5cc';
        ctx.strokeStyle = '#dca028';
        ctx.lineWidth = 0.9;
        ctx.beginPath();
        ctx.ellipse(-3.6, r * 0.59, 3.3, 2.1, -0.2, 0, Math.PI * 2);
        ctx.ellipse(3.6, r * 0.59, 3.3, 2.1, 0.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#ffd966';
        ctx.beginPath();
        ctx.arc(0, r * 0.59, 2.0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      } else if (outfit === 'outfit_royal') {
        // FRONT ONLY: plush white ermine fur collar trim + golden diamond jewel clasp (velvet mantle billows behind!)
        ctx.save();
        ctx.fillStyle = '#fffef9';
        ctx.strokeStyle = '#d9cfe8';
        ctx.lineWidth = 1.0;
        for (let i = -3; i <= 3; i++) {
          const bx = i * 4.2;
          const by = r * 0.46 + (1 - Math.abs(i) / 4) * 3.6;
          ctx.beginPath();
          ctx.arc(bx, by, 3.8, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          if (i % 2 === 0) {
            ctx.fillStyle = '#403252';
            ctx.beginPath(); ctx.arc(bx, by + 0.5, 0.85, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = '#fffef9';
          }
        }
        ctx.fillStyle = '#ffcb47';
        ctx.strokeStyle = '#855800';
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.moveTo(0, r * 0.42); ctx.lineTo(3.6, r * 0.58); ctx.lineTo(0, r * 0.74); ctx.lineTo(-3.6, r * 0.58);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.restore();
      }
      ctx.restore();

      ctx.save();
      ctx.translate(0, -r + 2);
      if (hat === 'hat_sprout') {
        ctx.strokeStyle = '#4e9f5d'; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(0, 2); ctx.lineTo(0, -8); ctx.stroke();
        ctx.fillStyle = '#7de08b';
        ctx.beginPath(); ctx.ellipse(-6, -10, 6.5, 3.6, -0.45, 0, Math.PI * 2); ctx.ellipse(6, -10, 6.5, 3.6, 0.45, 0, Math.PI * 2); ctx.fill();
      } else if (hat === 'hat_sakura') {
        ctx.translate(9, 2); ctx.fillStyle = '#ff98c0';
        for (let i = 0; i < 5; i++) {
          const a = (i * Math.PI * 2) / 5 - Math.PI * 0.5;
          ctx.beginPath(); ctx.arc(Math.cos(a) * 5, Math.sin(a) * 5, 3.8, 0, Math.PI * 2); ctx.fill();
        }
        ctx.fillStyle = '#ffe27a'; ctx.beginPath(); ctx.arc(0, 0, 2.5, 0, Math.PI * 2); ctx.fill();
      } else if (hat === 'hat_bow') {
        ctx.translate(6, 1); ctx.fillStyle = '#ff6aa8';
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-9, -6); ctx.lineTo(-9, 5); ctx.closePath(); ctx.fill();
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(9, -6); ctx.lineTo(9, 5); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#ffe875'; ctx.beginPath(); ctx.arc(0, 0, 3.2, 0, Math.PI * 2); ctx.fill();
      } else if (hat === 'hat_sailor') {
        ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#389cb5'; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.ellipse(0, -4, 12, 6, 0, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#3ab0c4'; drawRoundedRect(ctx, -12, -4, 24, 4, 2); ctx.fill();
        ctx.fillStyle = '#ffda66'; ctx.beginPath(); ctx.arc(0, -6.5, 2.2, 0, Math.PI * 2); ctx.fill();
      } else if (hat === 'hat_beanie') {
        ctx.fillStyle = '#6e82e8'; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.arc(0, 1, 12, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#ffffff'; drawRoundedRect(ctx, -13, -2, 26, 5.5, 2.5); ctx.fill();
        ctx.beginPath(); ctx.arc(0, -12, 4.4, 0, Math.PI * 2); ctx.fill();
      } else if (hat === 'hat_crown') {
        ctx.fillStyle = '#ffcb47'; ctx.strokeStyle = '#fff9df'; ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.moveTo(-9, 2); ctx.lineTo(-10, -8); ctx.lineTo(-4, -3); ctx.lineTo(0, -11); ctx.lineTo(4, -3); ctx.lineTo(10, -8); ctx.lineTo(9, 2); ctx.closePath(); ctx.fill(); ctx.stroke();
      } else if (hat === 'hat_ny2027_party') {
        // Festive New Year 2027 striped party cone with fluffy golden pom-pom!
        ctx.fillStyle = '#2e3482';
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.moveTo(-10, 2);
        ctx.lineTo(0, -18);
        ctx.lineTo(10, 2);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.strokeStyle = '#ffe066';
        ctx.lineWidth = 2.0;
        ctx.beginPath();
        ctx.moveTo(-6.2, -5.2); ctx.lineTo(6.2, -5.2);
        ctx.moveTo(-3.4, -11.2); ctx.lineTo(3.4, -11.2);
        ctx.stroke();
        ctx.fillStyle = '#ffe066';
        ctx.beginPath(); ctx.arc(0, -19.5, 4.0, 0, Math.PI * 2); ctx.fill();
      } else if (hat === 'hat_ny2027_crown') {
        // Gleaming 2027 Celebration Crown with pink & cyan jewel gems!
        ctx.fillStyle = '#ffd65c';
        ctx.strokeStyle = '#fff9df';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(-11, 2); ctx.lineTo(-12, -10); ctx.lineTo(-5, -4);
        ctx.lineTo(0, -14); ctx.lineTo(5, -4); ctx.lineTo(12, -10); ctx.lineTo(11, 2);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#ff6b9d'; ctx.beginPath(); ctx.arc(0, -3.5, 2.2, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#62d8ff';
        ctx.beginPath(); ctx.arc(-6, -1.5, 1.5, 0, Math.PI * 2); ctx.arc(6, -1.5, 1.5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#fffdf0';
        drawStar(ctx, 0, -15.5, 4, 3.6, 1.3, 0); ctx.fill();
      } else if (hat === 'hat_royal_scepter_crown') {
        // Imperial rose-gold & ruby crystal crown with glowing pearl tips!
        const rc = ctx.createLinearGradient(-12, -14, 12, 2);
        rc.addColorStop(0, '#ffd4e4'); rc.addColorStop(0.5, '#ffcb47'); rc.addColorStop(1, '#e895c0');
        ctx.fillStyle = rc; ctx.strokeStyle = '#fffaf0'; ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.moveTo(-11, 2); ctx.lineTo(-13, -10); ctx.lineTo(-5.5, -4);
        ctx.lineTo(0, -14.5); ctx.lineTo(5.5, -4); ctx.lineTo(13, -10); ctx.lineTo(11, 2);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#ff245e'; ctx.beginPath(); ctx.arc(0, -3.5, 2.5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.arc(-13, -10.5, 1.8, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(0, -15, 2.1, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(13, -10.5, 1.8, 0, Math.PI * 2); ctx.fill();
      } else if (hat === 'hat_halo_crown') {
        // Signature Mythic Starlight Halo Crown: floating golden halo ring framing a jeweled mini crown!
        ctx.strokeStyle = '#ffe570';
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.ellipse(0, -14.5, 14.5, 4.2, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
        ctx.lineWidth = 1.0;
        ctx.beginPath();
        ctx.ellipse(0, -15.0, 14.5, 4.2, 0, Math.PI, Math.PI * 2);
        ctx.stroke();
        // Jeweled star crown sitting gracefully inside the halo
        const cg = ctx.createLinearGradient(-9, -11, 9, 2);
        cg.addColorStop(0, '#fff7bd'); cg.addColorStop(0.5, '#ffd047'); cg.addColorStop(1, '#ff98be');
        ctx.fillStyle = cg; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.25;
        ctx.beginPath();
        ctx.moveTo(-9, 2); ctx.lineTo(-10, -7); ctx.lineTo(-4.2, -3);
        ctx.lineTo(0, -11.5); ctx.lineTo(4.2, -3); ctx.lineTo(10, -7); ctx.lineTo(9, 2);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#7de8ff'; ctx.beginPath(); ctx.arc(0, -2.5, 2.1, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#fffdf0'; drawStar(ctx, 0, -12.6, 4, 3.0, 1.1, 0); ctx.fill();
      } else if (hat === 'hat_bunny_ears') {
        // Tall plush Cloud Bunny Ears with blush pink inner ears!
        for (const side of [-1, 1]) {
          ctx.save();
          ctx.translate(side * 7.5, 2);
          ctx.rotate(side * 0.22);
          ctx.fillStyle = '#fffaf6';
          ctx.strokeStyle = '#e7d5e6';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.ellipse(0, -11, 5.0, 12.2, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#ffb5cc';
          ctx.beginPath();
          ctx.ellipse(0, -10.5, 2.6, 8.2, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
        // Sweet little pastel ribbon right between the ears
        ctx.fillStyle = '#ff85b3';
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 0.9;
        ctx.beginPath();
        ctx.ellipse(-3.2, 0, 2.8, 1.9, -0.2, 0, Math.PI * 2);
        ctx.ellipse(3.2, 0, 2.8, 1.9, 0.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#ffe27a';
        ctx.beginPath();
        ctx.arc(0, 0, 1.6, 0, Math.PI * 2);
        ctx.fill();
      } else if (hat === 'hat_cat_ears') {
        // Perky Pastel Kitty Ears with tiny golden bell!
        for (const side of [-1, 1]) {
          ctx.save();
          ctx.translate(side * 9.5, 2.5);
          ctx.rotate(side * 0.28);
          ctx.fillStyle = '#fff5fb';
          ctx.strokeStyle = '#f2b8d8';
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.moveTo(-6, 4);
          ctx.quadraticCurveTo(0, -14, 6, 4);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#ff9ec2';
          ctx.beginPath();
          ctx.moveTo(-3.2, 2.5);
          ctx.quadraticCurveTo(0, -8.2, 3.2, 2.5);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        }
        ctx.fillStyle = '#ffe066';
        ctx.strokeStyle = '#d4871e';
        ctx.lineWidth = 0.9;
        ctx.beginPath();
        ctx.arc(0, 0.8, 2.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      } else if (hat === 'hat_moon_tiara') {
        // Mythic rose-gold Celestial Tiara cradling a glowing crescent moon & pearls!
        const tg = ctx.createLinearGradient(-13, -10, 13, 2);
        tg.addColorStop(0, '#ffd4e4');
        tg.addColorStop(0.5, '#ffe899');
        tg.addColorStop(1, '#c8b5ff');
        ctx.fillStyle = tg;
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.moveTo(-12, 2);
        ctx.quadraticCurveTo(-8, -7, -3.5, -5.5);
        ctx.lineTo(0, -13);
        ctx.lineTo(3.5, -5.5);
        ctx.quadraticCurveTo(8, -7, 12, 2);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        // Floating glowing crescent moon above peak
        ctx.save();
        ctx.translate(0, -15.6);
        ctx.fillStyle = '#fff5b0';
        ctx.strokeStyle = '#d99a1e';
        ctx.lineWidth = 0.85;
        ctx.beginPath();
        ctx.arc(0, 0, 4.3, Math.PI * 0.22, Math.PI * 1.78, false);
        ctx.quadraticCurveTo(-0.5, 0, Math.cos(Math.PI * 0.22) * 4.3, Math.sin(Math.PI * 0.22) * 4.3);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
        // Shimmering pearl gems
        ctx.fillStyle = '#8ef0ff';
        ctx.beginPath();
        ctx.arc(0, -3.5, 2.0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(-6.2, -1.2, 1.35, 0, Math.PI * 2);
        ctx.arc(6.2, -1.2, 1.35, 0, Math.PI * 2);
        ctx.fill();
      } else if (hat === 'hat_wings') {
        ctx.strokeStyle = '#ffe170'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.ellipse(0, -8, 12, 4, 0, 0, Math.PI * 2); ctx.stroke();
      }
      ctx.restore();
    }

    _loadWorldProgress() {
      try {
        const raw = localStorage.getItem(STORAGE_WORLD_PROGRESS_KEY);
        const parsed = raw ? JSON.parse(raw) : {};
        return parsed && typeof parsed === 'object' ? parsed : {};
      } catch (_) {
        return {};
      }
    }

    _saveWorldProgress() {
      try {
        localStorage.setItem(STORAGE_WORLD_PROGRESS_KEY, JSON.stringify(this.worldProgress || {}));
      } catch (_) {}
      this._scheduleCloudSync(3000);
    }

    _getWorldMaxCap() {
      return this.activeWorld ? this.activeWorld.maxLevel : MAX_LEVEL;
    }

    _getWorldProgressStats(world) {
      if (!world) return { checkpoint: 0, max: 0, selected: 0 };
      const saved = (this.worldProgress && this.worldProgress[world.id]) || {};
      const isCurrent = this.activeWorld && this.activeWorld.index === world.index;
      if (world.index === 0) {
        const legacyCp = this._loadCheckpoint();
        const legacyMax = this._loadInt(STORAGE_MAX_LEVEL_KEY, 0);
        const legacySel = this._loadInt(STORAGE_SELECTED_LEVEL_KEY, legacyCp);
        const checkpoint = Math.max(legacyCp, Number(saved.checkpoint) || 0, isCurrent ? (this.checkpointLevel || 0) : 0);
        const max = Math.max(checkpoint, legacyMax, Number(saved.max) || 0, isCurrent ? (this.maxReachedLevel || 0) : 0);
        const selected = Math.max(0, Math.min(max, isCurrent ? (this.selectedStartLevel || 0) : (Number(saved.selected) || legacySel || checkpoint)));
        return { checkpoint, max, selected };
      }
      const checkpoint = Math.max(Number(saved.checkpoint) || 0, isCurrent ? (this.checkpointLevel || 0) : 0);
      const max = Math.max(checkpoint, Number(saved.max) || 0, isCurrent ? (this.maxReachedLevel || 0) : 0);
      const selected = Math.max(0, Math.min(max, isCurrent ? (this.selectedStartLevel || 0) : (Number(saved.selected) || checkpoint)));
      return { checkpoint, max, selected };
    }

    _isWorldCompleted(world) {
      if (!world) return false;
      const cap = Number(world.maxLevel) || MAX_LEVEL;
      const stats = this._getWorldProgressStats(world);
      return stats.max >= cap;
    }

    _findNextUncompletedWorld() {
      const list = Array.isArray(WORLDS) && WORLDS.length ? WORLDS : [getWorldByIndex(0)];
      for (let i = 0; i < list.length; i += 1) {
        if (!this._isWorldCompleted(list[i])) return list[i];
      }
      return null;
    }

    _saveActiveWorldState() {
      if (!this.activeWorld) return;
      this.worldProgress[this.activeWorld.id] = {
        checkpoint: this.checkpointLevel,
        max: this.maxReachedLevel,
        selected: this.selectedStartLevel,
      };
      this._saveWorldProgress();
      if (this.activeWorld.index === 0) {
        this._saveCheckpoint(this.checkpointLevel);
        this._saveInt(STORAGE_MAX_LEVEL_KEY, this.maxReachedLevel);
        this._saveInt(STORAGE_SELECTED_LEVEL_KEY, this.selectedStartLevel);
      }
    }

    selectWorld(idx) {
      // Persist current world first
      this._saveActiveWorldState();
      const w = getWorldByIndex(idx);
      this.worldIndex = w.index;
      this.activeWorld = w;

      if (w.index === 0) {
        this.checkpointLevel = this._loadCheckpoint();
        this.maxReachedLevel = Math.max(this.checkpointLevel, this._loadInt(STORAGE_MAX_LEVEL_KEY, 0));
        this.selectedStartLevel = clamp(this._loadInt(STORAGE_SELECTED_LEVEL_KEY, this.checkpointLevel), 0, this.maxReachedLevel);
      } else {
        const st = this.worldProgress[w.id] || { checkpoint: 0, max: 0, selected: 0 };
        this.checkpointLevel = clamp(st.checkpoint || 0, 0, w.maxLevel);
        this.maxReachedLevel = clamp(st.max || 0, 0, w.maxLevel);
        this.selectedStartLevel = clamp(st.selected || 0, 0, this.maxReachedLevel);
      }
      this.currentLevel = this.selectedStartLevel;
      this._applyLevelEnvironment(this.currentLevel);
      this._syncLevelUI();
      if (this.map.open) {
        this._renderWorldSwitchBar();
        this._buildWorldMapNodes();
        this._syncMapSelectionUI(this.selectedStartLevel);
        this._focusMapOnLevel(this.selectedStartLevel, true, false);
        this._renderWorldMap();
      }
    }

    _renderWorldSwitchBar() {
      if (!this.worldSwitchBar) return;
      this.worldSwitchBar.innerHTML = WORLDS.map((w) => {
        const active = w.index === this.worldIndex;
        const done = this._isWorldCompleted(w);
        return `<button type="button" class="world-pill world-planet-card${active ? ' is-active' : ''}${done ? ' is-done' : ''}" data-world-idx="${w.index}" title="${this._escapeHtml(w.name)}">
          <canvas class="world-pill-canvas" width="52" height="46" aria-hidden="true"></canvas>
          <span class="world-pill-name">${this._escapeHtml(w.shortName)}${done ? ' ✓' : ''}</span>
        </button>`;
      }).join('');

      this.worldBarCanvases = [];
      this.worldSwitchBar.querySelectorAll('.world-pill[data-world-idx]').forEach((btn) => {
        const idx = parseInt(btn.getAttribute('data-world-idx'), 10);
        const w = Number.isFinite(idx) ? getWorldByIndex(idx) : null;
        const cv = btn.querySelector('.world-pill-canvas');
        if (cv && w && typeof drawWorldPlanet === 'function') {
          const ctx = cv.getContext('2d');
          drawWorldPlanet(ctx, w, 26, 23, 13.5, idx * 0.65, { locked: false });
          this.worldBarCanvases.push({ cv, ctx, w, idx });
        }
        btn.addEventListener('click', () => {
          if (!Number.isFinite(idx)) return;
          triggerHaptic('tap');
          audio.playPop();
          this.selectWorld(idx);
        });
      });
      const activeEl = this.worldSwitchBar.querySelector('.world-pill.is-active');
      if (activeEl && activeEl.scrollIntoView) {
        activeEl.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' });
      }
    }

    _applyLevelEnvironment(lv) {
      const w = this.activeWorld || getWorldByIndex(0);
      const town =
        w.index === 0
          ? getTownForLevel(lv)
          : {
              id: w.id,
              name: w.name,
              min: 0,
              max: w.maxLevel,
              skyTop: w.skyTop,
              skyBot: w.skyBot,
              islandTop: w.islandTop,
              islandRim: w.islandRim,
              accent: w.accent,
              pathCol: '#ffffff',
              icon: w.icon,
              creatureStyle: w.creatureStyle,
            };
      const weather =
        w.index === 0
          ? getLevelWeather(lv, town)
          : (() => {
              const wt = getWorldWeather(w, lv);
              return { type: wt, ...(WEATHER_META[wt] || WEATHER_META.sunny) };
            })();
      this.activeTown = town;
      this.activeWeather = weather;
      // Blend world/town sky slightly with active weather tint for cold/hot/rainy feel
      const tTop = lerpColorRgb(hexToRgb(town.skyTop), hexToRgb(weather.topTint), weather.alpha);
      const tBot = lerpColorRgb(hexToRgb(town.skyBot), hexToRgb(weather.botTint), weather.alpha);
      const toHex = (c) =>
        '#' +
        [c.r, c.g, c.b]
          .map((v) => clamp(Math.round(v), 0, 255).toString(16).padStart(2, '0'))
          .join('');
      this.activeTheme = {
        name: `${town.name} · ${weather.label}`,
        top: toHex(tTop),
        bottom: toHex(tBot),
      };
    }

    _createWeatherParticles() {
      return Array.from({ length: 42 }, () => ({
        x: Math.random() * LOGICAL_W,
        y: Math.random() * 820,
        size: 3 + Math.random() * 5,
        speedY: 28 + Math.random() * 44,
        speedX: (Math.random() - 0.5) * 18,
        phase: Math.random() * Math.PI * 2,
        rot: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 2.4,
        alpha: 0.35 + Math.random() * 0.45,
      }));
    }

    _createWindLines() {
      return Array.from({ length: 8 }, () => ({
        x: -60 - Math.random() * LOGICAL_W,
        y: 60 + Math.random() * 640,
        len: 52 + Math.random() * 74,
        speed: 170 + Math.random() * 140,
        amp: 4 + Math.random() * 7,
        phase: Math.random() * Math.PI * 2,
        alpha: 0.16 + Math.random() * 0.22,
      }));
    }

    _syncLevelUI() {
      if (this.levelValueEl) this.levelValueEl.textContent = String(this.currentLevel);
      if (this.nextCpValueEl) this.nextCpValueEl.textContent = String(this._nextCheckpointAfter(this.currentLevel));
      if (this.startLevelValue) this.startLevelValue.textContent = String(this.selectedStartLevel);
      if (this.startMaxLevelValue) this.startMaxLevelValue.textContent = String(this.maxReachedLevel);
      if (this.finalCheckpointEl) this.finalCheckpointEl.textContent = `Lv.${this.checkpointLevel}`;
      if (this.levelProgressFill) {
        const pct = this.currentLevel >= MAX_LEVEL ? 100 : ((this.totalScore % POINTS_PER_LEVEL) / POINTS_PER_LEVEL) * 100;
        this.levelProgressFill.style.width = `${clamp(pct, 0, 100)}%`;
      }
    }

    _chooseAndStartLevel(lv) {
      const clamped = clamp(Math.floor(Number(lv) || 0), 0, this._getWorldMaxCap());
      const bounded = clamp(clamped, 0, this.maxReachedLevel);
      this.selectedStartLevel = bounded;
      this.currentLevel = bounded;
      this._applyLevelEnvironment(bounded);
      this._saveActiveWorldState();
      this._syncLevelUI();
      this.closeLevelSelect();

      const w = this.activeWorld || getWorldByIndex(0);
      // Show matching story ONCE right when the user clicks Play on a specific map/level (with Skip to launch immediately!)
      if (w.index > 0 && typeof getWorldCheckpointStory === 'function') {
        const ws = getWorldCheckpointStory(w, bounded) || (WORLD_STORIES && WORLD_STORIES[w.id]);
        if (ws) {
          this._openStory('chapter', false, {
            chapterId: ws.voiceId || ws.id,
            pages: ws.pages,
            townId: w.id,
            unlockLv: bounded,
            onDone: () => {
              audio.playStart();
              this.startGame();
            },
          });
          return;
        }
      } else if (w.index === 0 && Array.isArray(STORY_CHAPTERS) && STORY_CHAPTERS.length) {
        let chapter = STORY_CHAPTERS[0];
        for (let i = 0; i < STORY_CHAPTERS.length; i++) {
          const ch = STORY_CHAPTERS[i];
          if (ch.id === 'close_book') continue;
          if (bounded >= ch.unlockLv) chapter = ch;
        }
        if (chapter) {
          this._openStory(chapter.mode, false, {
            chapterId: chapter.id,
            pages: chapter.id === 'ending' ? undefined : chapter.pages,
            townId: chapter.townId,
            unlockLv: chapter.unlockLv,
            onDone: () => {
              audio.playStart();
              this.startGame();
            },
          });
          return;
        }
      }
      audio.playStart();
      this.startGame();
    }

    _buildWorldMapNodes() {
      const m = this.map;
      const w = this.activeWorld || getWorldByIndex(0);
      const cap = w.maxLevel || MAX_LEVEL;
      const maxLv = Math.max(0, this.maxReachedLevel);
      const stepY = m.nodeStepY;
      const W = Math.max(280, m.width);
      const centerX = W * 0.5;
      const swing = Math.min(108, W * 0.27);
      const interval = cap > 999 ? 10 : CHECKPOINT_INTERVAL;

      const levelSet = new Set();
      for (let lv = 0; lv <= cap; lv += interval) {
        levelSet.add(lv);
      }
      levelSet.add(cap);
      if (maxLv > 0) levelSet.add(Math.min(cap, maxLv));
      if (this.selectedStartLevel >= 0 && this.selectedStartLevel <= cap) {
        levelSet.add(this.selectedStartLevel);
      }
      if (m.previewLv >= 0 && m.previewLv <= cap) {
        levelSet.add(m.previewLv);
      }

      const sorted = Array.from(levelSet).sort((a, b) => a - b);
      const nodes = [];
      let y = 0;
      const swayOffsets = [0, 0.72, 0.96, 0.35, -0.58, -0.95, -0.45, 0.2];

      for (let i = 0; i < sorted.length; i++) {
        const lv = sorted[i];
        const town =
          w.index === 0
            ? getTownForLevel(lv)
            : {
                id: w.id,
                name: w.name,
                min: 0,
                max: cap,
                skyTop: w.skyTop,
                skyBot: w.skyBot,
                islandTop: w.islandTop,
                islandRim: w.islandRim,
                accent: w.accent,
                icon: w.icon,
              };
        const isTownStart = w.index === 0 ? MAP_TOWNS.some((t) => t.min === lv) : lv === 0 || lv % 200 === 0;
        if (i > 0) {
          y -= stepY + (isTownStart ? 42 : 0);
        }
        const x = isTownStart
          ? centerX
          : centerX + swayOffsets[i % swayOffsets.length] * swing;
        const unlocked = lv <= maxLv;
        const isCheckpoint = lv % interval === 0 || lv === cap;
        const isCurrentMax = lv === maxLv && maxLv > 0;
        const prof = getLevelProfile(lv);
        nodes.push({
          lv,
          x,
          y,
          town,
          isTownStart,
          unlocked,
          isCheckpoint,
          isCurrentMax,
          isFinale: lv === cap,
          label: lv === cap ? (w.index === 0 ? 'Heartlight Star' : `${w.name} Crown`) : prof.featuredLabel,
        });
      }

      m.nodes = nodes;
      const topY = nodes.length ? nodes[nodes.length - 1].y : 0;
      m.minCamY = topY - 120;
      m.maxCamY = 90;
    }

    _resizeWorldMap() {
      if (!this.worldMapCanvas || !this.levelSelectOverlay) return;
      const rect = this.levelSelectOverlay.getBoundingClientRect();
      const w = Math.max(240, rect.width || this.arenaFrame.clientWidth || 400);
      const h = Math.max(360, rect.height || this.arenaFrame.clientHeight || 720);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.map.width = w;
      this.map.height = h;
      this.map.dpr = dpr;
      this.worldMapCanvas.width = Math.round(w * dpr);
      this.worldMapCanvas.height = Math.round(h * dpr);
      if (this.map.open) {
        const keepLv = this.map.previewLv;
        this._buildWorldMapNodes();
        this._focusMapOnLevel(keepLv, true, false);
      }
    }

    _nodeForLevel(lv) {
      const nodes = this.map.nodes;
      if (!nodes.length) return null;
      let exact = nodes.find((n) => n.lv === lv);
      if (exact) return exact;
      let best = nodes[0];
      let bestDiff = Math.abs(nodes[0].lv - lv);
      for (let i = 1; i < nodes.length; i++) {
        const d = Math.abs(nodes[i].lv - lv);
        if (d < bestDiff) {
          best = nodes[i];
          bestDiff = d;
        }
      }
      return best;
    }

    _syncMapSelectionUI(lv) {
      const maxLv = Math.max(0, this.maxReachedLevel);
      const clamped = clamp(Math.floor(Number(lv) || 0), 0, maxLv);
      this.map.previewLv = clamped;
      if (this.levelPickInput && document.activeElement !== this.levelPickInput) {
        this.levelPickInput.value = String(clamped);
      }
      if (this.levelPickSlider) this.levelPickSlider.value = String(clamped);
      if (this.mapPlayBtnLabel) this.mapPlayBtnLabel.textContent = `PLAY LV. ${clamped}`;
      if (this.levelMaxHint) this.levelMaxHint.textContent = String(maxLv);
      if (this.presetStartCp) this.presetStartCp.textContent = `Cp ${this.checkpointLevel}`;
      if (this.presetStartMax) this.presetStartMax.textContent = `Max ${maxLv}`;
    }

    _focusMapOnLevel(lv, instant = false, hopPip = false) {
      const m = this.map;
      const node = this._nodeForLevel(lv);
      if (!node) return;
      const desiredCamY = clamp(node.y, m.minCamY, m.maxCamY);
      m.targetCamY = desiredCamY;
      m.velY = 0;
      if (instant) {
        m.camY = desiredCamY;
        m.pipX = node.x;
        m.pipY = node.y;
        m.pipTargetX = node.x;
        m.pipTargetY = node.y;
        m.pipHopActive = false;
      } else if (hopPip) {
        m.pipHopFrom = { x: m.pipX, y: m.pipY };
        m.pipTargetX = node.x;
        m.pipTargetY = node.y;
        m.pipHop = 0;
        m.pipHopActive = true;
      }
      const w = this.activeWorld || getWorldByIndex(0);
      const town = w.index === 0 ? getTownForLevel(lv) : { id: w.id, name: w.name, icon: w.icon };
      const rt = ROUTE_LABELS[w.routeMode] || ROUTE_LABELS.vertical;
      m.activeTownId = town.id;
      if (this.mapTownTitle) {
        this.mapTownTitle.textContent = `${town.icon} ${town.name}`;
      }
      if (this.mapRouteBadge) {
        this.mapRouteBadge.textContent = `${rt.icon} ${rt.name}`;
      }
      if (this.mapMaxCapHint) {
        this.mapMaxCapHint.textContent = String(w.maxLevel);
      }
    }

    _spawnMapPop(x, y, text, color = '#493b5c') {
      this.map.pops.push({ x, y, text, color, life: 1.05, maxLife: 1.05 });
    }

    openLevelSelect() {
      if (!this.levelSelectOverlay) return;
      if (window.DT_Loader && typeof window.DT_Loader.pulse === 'function') {
        window.DT_Loader.pulse('Opening World Map', 240);
      }
      const w = this.activeWorld || getWorldByIndex(0);
      const maxLv = Math.max(0, this.maxReachedLevel);
      if (this.levelMaxHint) this.levelMaxHint.textContent = String(maxLv);
      if (this.mapMaxCapHint) this.mapMaxCapHint.textContent = String(w.maxLevel);
      if (this.levelPickInput) {
        this.levelPickInput.max = String(maxLv);
        this.levelPickInput.value = String(clamp(this.selectedStartLevel, 0, maxLv));
      }
      if (this.levelPickSlider) {
        this.levelPickSlider.max = String(maxLv);
        this.levelPickSlider.value = String(clamp(this.selectedStartLevel, 0, maxLv));
        this.levelPickSlider.disabled = maxLv === 0;
      }
      if (this.presetStartCp) this.presetStartCp.textContent = `Cp ${this.checkpointLevel}`;
      if (this.presetStartMax) this.presetStartMax.textContent = `Max ${maxLv}`;

      this.map.open = true;
      this.map.pops = [];
      this.map.previewLv = clamp(this.selectedStartLevel, 0, maxLv);
      this.levelSelectOverlay.classList.remove('hidden');
      this._renderWorldSwitchBar();
      this._resizeWorldMap();
      this._buildWorldMapNodes();
      this._syncMapSelectionUI(this.map.previewLv);
      this._focusMapOnLevel(this.map.previewLv, true, false);
      this._renderWorldMap();
    }

    closeLevelSelect() {
      this.map.open = false;
      this.map.dragging = false;
      this.map.velY = 0;
      if (this.levelSelectOverlay) this.levelSelectOverlay.classList.add('hidden');
    }

    _getMapCameraScreenY(worldY) {
      // Shift focal point slightly upward so the bottom dock never covers the selected island
      return this.map.height * 0.44 + (worldY - this.map.camY);
    }

    _worldMapNodeAtPoint(clientX, clientY) {
      if (!this.worldMapCanvas) return null;
      const rect = this.worldMapCanvas.getBoundingClientRect();
      const px = clientX - rect.left;
      const py = clientY - rect.top;
      let hit = null;
      let hitDist = 48;
      for (let i = 0; i < this.map.nodes.length; i++) {
        const n = this.map.nodes[i];
        const sy = this._getMapCameraScreenY(n.y);
        if (sy < -60 || sy > this.map.height + 60) continue;
        const d = Math.hypot(px - n.x, py - sy);
        if (d < hitDist) {
          hitDist = d;
          hit = n;
        }
      }
      return hit;
    }

    _updateWorldMap(dt) {
      const m = this.map;
      if (!m.open) return;

      // Drifting clouds inside the map sky
      for (let i = 0; i < m.clouds.length; i++) {
        const c = m.clouds[i];
        c.x += c.speed * dt;
        if (c.x > m.width + c.w) {
          c.x = -c.w;
          c.y = Math.random() * m.height;
        }
      }

      // Camera inertia when released or smooth glide toward targetCamY
      if (!m.dragging) {
        if (Math.abs(m.velY) > 12) {
          m.camY += m.velY * dt;
          m.velY *= Math.exp(-5.2 * dt);
          m.targetCamY = clamp(m.camY, m.minCamY, m.maxCamY);
          if (m.camY < m.minCamY || m.camY > m.maxCamY) {
            m.camY = lerp(m.camY, m.targetCamY, 1 - Math.exp(-12 * dt));
            m.velY *= 0.6;
          }
        } else {
          m.velY = 0;
          m.camY = lerp(m.camY, m.targetCamY, 1 - Math.exp(-7.5 * dt));
        }
      }

      // Hopping Pip animation between islands
      if (m.pipHopActive) {
        m.pipHop += dt * 2.9;
        if (m.pipHop >= 1) {
          m.pipHop = 1;
          m.pipHopActive = false;
          m.pipX = m.pipTargetX;
          m.pipY = m.pipTargetY;
        } else {
          const e = 1 - Math.pow(1 - m.pipHop, 3);
          m.pipX = lerp(m.pipHopFrom.x, m.pipTargetX, e);
          m.pipY = lerp(m.pipHopFrom.y, m.pipTargetY, e);
        }
      } else {
        m.pipX = lerp(m.pipX, m.pipTargetX, 1 - Math.exp(-10 * dt));
        m.pipY = lerp(m.pipY, m.pipTargetY, 1 - Math.exp(-10 * dt));
      }

      if (m.lastLockShakeTimer > 0) {
        m.lastLockShakeTimer = Math.max(0, m.lastLockShakeTimer - dt);
      }

      for (let i = m.pops.length - 1; i >= 0; i--) {
        m.pops[i].life -= dt;
        m.pops[i].y -= dt * 36;
        if (m.pops[i].life <= 0) m.pops.splice(i, 1);
      }

      // Update active town title pill based on whichever node sits nearest the camera center
      let closestNode = m.nodes[0];
      if (closestNode) {
        let best = Math.abs(closestNode.y - m.camY);
        for (let i = 1; i < m.nodes.length; i++) {
          const d = Math.abs(m.nodes[i].y - m.camY);
          if (d < best) {
            best = d;
            closestNode = m.nodes[i];
          }
        }
        if (closestNode && closestNode.town.id !== m.activeTownId) {
          m.activeTownId = closestNode.town.id;
          if (this.mapTownTitle) {
            this.mapTownTitle.textContent = `${closestNode.town.icon} ${closestNode.town.name}`;
          }
        }
      }
    }

    _drawMapCloud(ctx, x, y, w, h, alpha = 0.72) {
      ctx.save();
      ctx.fillStyle = `rgba(255, 255, 255, ${alpha})`;
      ctx.beginPath();
      ctx.ellipse(x, y, w * 0.42, h * 0.56, 0, 0, Math.PI * 2);
      ctx.ellipse(x - w * 0.28, y + h * 0.12, w * 0.28, h * 0.44, 0, 0, Math.PI * 2);
      ctx.ellipse(x + w * 0.28, y + h * 0.12, w * 0.28, h * 0.44, 0, 0, Math.PI * 2);
      ctx.ellipse(x, y + h * 0.24, w * 0.46, h * 0.36, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    _drawTownIllustration(ctx, town, cx, sy, t, side) {
      ctx.save();
      ctx.translate(cx, sy);
      const s = side; // -1 left side, +1 right side
      const wob = Math.sin(t * 1.4 + cx * 0.02) * 3;
      ctx.translate(0, wob);

      // Soft floating base cloud cushion under town vignette
      this._drawMapCloud(ctx, 0, 22, 82, 22, 0.85);

      if (town.id === 'peach') {
        // Cozy peach-roof cottage + round meadow tree
        ctx.fillStyle = '#fff5e9';
        ctx.strokeStyle = '#d3a38d';
        ctx.lineWidth = 1.6;
        drawRoundedRect(ctx, -18, -8, 30, 24, 5);
        ctx.fill();
        ctx.stroke();
        // Coral triangular roof
        ctx.fillStyle = '#ff9cb0';
        ctx.beginPath();
        ctx.moveTo(-23, -6);
        ctx.lineTo(-3, -24);
        ctx.lineTo(17, -6);
        ctx.closePath();
        ctx.fill();
        // Door & warm window
        ctx.fillStyle = '#c88c72';
        drawRoundedRect(ctx, -7, 3, 9, 13, 3);
        ctx.fill();
        ctx.fillStyle = '#ffe292';
        ctx.fillRect(4, -2, 6, 6);
        // Cute round meadow tree
        ctx.fillStyle = '#c0906c';
        ctx.fillRect(20 * s, 2, 5, 14);
        ctx.fillStyle = '#89d494';
        ctx.beginPath();
        ctx.arc(22.5 * s, -4, 12, 0, Math.PI * 2);
        ctx.fill();
      } else if (town.id === 'sakura') {
        // Pink sakura blossom tree + mini wooden torii gate
        ctx.fillStyle = '#9a6b6c';
        ctx.fillRect(-19, -2, 6, 18);
        ctx.fillStyle = '#ff9fc2';
        ctx.beginPath();
        ctx.arc(-16, -12, 13, 0, Math.PI * 2);
        ctx.arc(-26, -5, 9, 0, Math.PI * 2);
        ctx.arc(-6, -6, 9, 0, Math.PI * 2);
        ctx.fill();
        // Torii gate
        ctx.fillStyle = '#ee6f8e';
        ctx.fillRect(6, -10, 4, 26);
        ctx.fillRect(22, -10, 4, 26);
        drawRoundedRect(ctx, 2, -15, 28, 5, 2);
        ctx.fill();
        drawRoundedRect(ctx, 5, -7, 22, 3.5, 1.5);
        ctx.fill();
      } else if (town.id === 'mint') {
        // Cute striped harbor lighthouse + tiny sailboat
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.moveTo(-16, 16);
        ctx.lineTo(-10, -24);
        ctx.lineTo(0, -24);
        ctx.lineTo(6, 16);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#48c3b8';
        ctx.fillRect(-12, -10, 14, 6);
        ctx.fillRect(-14, 4, 18, 6);
        ctx.fillStyle = '#ffe066';
        ctx.beginPath();
        ctx.arc(-5, -26, 6, 0, Math.PI * 2);
        ctx.fill();
        // Tiny sailboat
        ctx.fillStyle = '#d39a76';
        ctx.beginPath();
        ctx.arc(20, 11, 10, 0, Math.PI);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.moveTo(20, -10);
        ctx.lineTo(31, 9);
        ctx.lineTo(20, 9);
        ctx.closePath();
        ctx.fill();
      } else if (town.id === 'candy') {
        // Pastel candy citadel spires + pennant flags
        ctx.fillStyle = '#f8e6ff';
        drawRoundedRect(ctx, -22, -6, 18, 22, 4);
        ctx.fill();
        drawRoundedRect(ctx, 2, -12, 18, 28, 4);
        ctx.fill();
        ctx.fillStyle = '#ffb2df';
        drawRoundedRect(ctx, -9, -16, 18, 32, 4);
        ctx.fill();
        // Pointed roofs
        ctx.fillStyle = '#ff72bd';
        ctx.beginPath();
        ctx.moveTo(-25, -5); ctx.lineTo(-13, -24); ctx.lineTo(-1, -5); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#957dff';
        ctx.beginPath();
        ctx.moveTo(-12, -16); ctx.lineTo(0, -38); ctx.lineTo(12, -16); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#6bdcf0';
        ctx.beginPath();
        ctx.moveTo(0, -11); ctx.lineTo(11, -28); ctx.lineTo(22, -11); ctx.closePath(); ctx.fill();
      } else if (town.id === 'honey') {
        // Floating hot-air balloon + golden lantern pavilion
        const balY = Math.sin(t * 2.1 + cx) * 5;
        ctx.save();
        ctx.translate(-14, -20 + balY);
        ctx.strokeStyle = '#c89151';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(-4, 10); ctx.lineTo(-3, 20);
        ctx.moveTo(4, 10); ctx.lineTo(3, 20);
        ctx.stroke();
        ctx.fillStyle = '#c98849';
        drawRoundedRect(ctx, -5, 19, 10, 7, 2);
        ctx.fill();
        ctx.fillStyle = '#ffae42';
        ctx.beginPath();
        ctx.arc(0, 0, 14, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffdf7e';
        ctx.beginPath();
        ctx.ellipse(0, 0, 6.5, 14, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        // Lantern cottage
        ctx.fillStyle = '#fff5d1';
        drawRoundedRect(ctx, 6, -4, 22, 20, 4);
        ctx.fill();
        ctx.fillStyle = '#f2a13c';
        ctx.beginPath();
        ctx.moveTo(2, -4); ctx.lineTo(17, -18); ctx.lineTo(32, -4); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#ffe568';
        ctx.beginPath();
        ctx.arc(17, 6, 4.5, 0, Math.PI * 2);
        ctx.fill();
      } else if (town.id === 'aurora') {
        // Soft aurora ribbon + crystal dome observatory
        ctx.save();
        ctx.globalAlpha = 0.42;
        ctx.strokeStyle = '#6cf7de';
        ctx.lineWidth = 6;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(-36, -24);
        ctx.quadraticCurveTo(0, -40 + Math.sin(t * 1.8) * 6, 36, -20);
        ctx.stroke();
        ctx.restore();
        ctx.fillStyle = '#e8efff';
        drawRoundedRect(ctx, -16, -2, 32, 18, 5);
        ctx.fill();
        ctx.fillStyle = '#9aa8ff';
        ctx.beginPath();
        ctx.arc(0, -2, 16, Math.PI, 0);
        ctx.fill();
        ctx.fillStyle = '#68f2db';
        ctx.beginPath();
        ctx.arc(0, -20, 4 + Math.sin(t * 3) * 0.8, 0, Math.PI * 2);
        ctx.fill();
      } else {
        // Heartlight Castle — radiant spires + glowing star above
        ctx.fillStyle = '#fff8e2';
        drawRoundedRect(ctx, -20, -14, 40, 30, 5);
        ctx.fill();
        ctx.fillStyle = '#ffd55e';
        ctx.beginPath();
        ctx.moveTo(-24, -14); ctx.lineTo(-14, -32); ctx.lineTo(-4, -14); ctx.closePath(); ctx.fill();
        ctx.beginPath();
        ctx.moveTo(4, -14); ctx.lineTo(14, -32); ctx.lineTo(24, -14); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#ff96ba';
        ctx.beginPath();
        ctx.moveTo(-10, -14); ctx.lineTo(0, -42); ctx.lineTo(10, -14); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#ffe55c';
        drawStar(ctx, 0, -46 + Math.sin(t * 3.5) * 2.5, 5, 9, 4.2, Math.sin(t) * 0.15);
        ctx.fill();
      }

      ctx.restore();
    }

    _renderWorldMap() {
      const ctx = this.worldMapCtx;
      const m = this.map;
      if (!ctx || !m.open || !this.worldMapCanvas) return;
      // Gently animate 3D floating mini-planets along the top World Switch Bar
      if (this.worldBarCanvases && this.worldBarCanvases.length && typeof drawWorldPlanet === 'function') {
        const now = performance.now();
        if (!this._lastWorldBarDraw || now - this._lastWorldBarDraw > 48) {
          this._lastWorldBarDraw = now;
          const wt = now * 0.001;
          for (let i = 0; i < this.worldBarCanvases.length; i += 1) {
            const item = this.worldBarCanvases[i];
            item.ctx.clearRect(0, 0, item.cv.width, item.cv.height);
            drawWorldPlanet(item.ctx, item.w, 26, 23, 13.5, wt + item.idx * 0.65, { locked: false });
          }
        }
      }
      const W = m.width;
      const H = m.height;
      const t = this.globalTime;

      ctx.save();
      ctx.setTransform(m.dpr, 0, 0, m.dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);

      // 1. Smoothly blended sky gradient (7 towns in World 1, dedicated world sky in Worlds 2–11)
      const w = this.activeWorld || getWorldByIndex(0);
      let topRgb, botRgb, townA;
      if (w.index === 0) {
        const progress = clamp((m.maxCamY - m.camY) / Math.max(1, m.maxCamY - m.minCamY), 0, 1);
        const townFloat = progress * (MAP_TOWNS.length - 1);
        const idxA = Math.floor(townFloat);
        const idxB = Math.min(MAP_TOWNS.length - 1, idxA + 1);
        const blendT = townFloat - idxA;
        townA = MAP_TOWNS[idxA];
        const townB = MAP_TOWNS[idxB];
        topRgb = lerpColorRgb(hexToRgb(townA.skyTop), hexToRgb(townB.skyTop), blendT);
        botRgb = lerpColorRgb(hexToRgb(townA.skyBot), hexToRgb(townB.skyBot), blendT);
      } else {
        townA = { id: w.id };
        topRgb = hexToRgb(w.skyTop);
        botRgb = hexToRgb(w.skyBot);
      }

      const skyGrad = ctx.createLinearGradient(0, 0, 0, H);
      skyGrad.addColorStop(0, rgbCss(topRgb));
      skyGrad.addColorStop(1, rgbCss(botRgb));
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, W, H);

      // Soft twinkling sky sparkles / petals
      for (let i = 0; i < m.ambient.length; i++) {
        const a = m.ambient[i];
        const sx = (a.x * W + Math.sin(t * a.speed + a.phase) * 16 + W) % W;
        const sy = (a.y * H + (m.camY * 0.18 + t * 12 * a.speed) % H + H * 2) % H;
        ctx.save();
        ctx.globalAlpha = 0.28 + Math.sin(t * 2.5 + a.phase) * 0.2;
        if (townA.id === 'sakura') {
          ctx.fillStyle = '#ff96bc';
          ctx.beginPath();
          ctx.ellipse(sx, sy, a.size, a.size * 0.55, t + a.phase, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillStyle = townA.id === 'aurora' ? '#8fffe8' : '#ffffff';
          drawStar(ctx, sx, sy, 4, a.size, a.size * 0.35, t * 0.5 + a.phase);
          ctx.fill();
        }
        ctx.restore();
      }

      // 2. Parallax background drifting clouds
      for (let i = 0; i < m.clouds.length; i++) {
        const c = m.clouds[i];
        const sy = ((c.y - m.camY * c.depth) % (H + 140) + (H + 140)) % (H + 140) - 70;
        this._drawMapCloud(ctx, c.x, sy, c.w, c.h, c.alpha);
      }

      const nodes = m.nodes;

      // 3. Draw decorative Town Realm illustrations & floating realm banners behind visible nodes
      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        const sy = this._getMapCameraScreenY(n.y);
        if (sy < -140 || sy > H + 140) continue;

        if (n.isTownStart || n.lv === MAX_LEVEL) {
          const leftSide = n.lv % 2 === 0 ? -1 : 1;
          this._drawTownIllustration(ctx, n.town, W * 0.5 + leftSide * Math.min(118, W * 0.3), sy - 26, t, -leftSide);
          if (n.isTownStart) {
            this._drawTownIllustration(ctx, n.town, W * 0.5 - leftSide * Math.min(122, W * 0.31), sy + 20, t + 1.2, leftSide);
          }

          // Floating soft realm banner ribbon
          ctx.save();
          const bannerY = sy + 52;
          const bw = 188;
          const bh = 28;
          ctx.fillStyle = 'rgba(255, 255, 255, 0.88)';
          ctx.strokeStyle = n.town.accent;
          ctx.lineWidth = 2;
          drawRoundedRect(ctx, W * 0.5 - bw * 0.5, bannerY - bh * 0.5, bw, bh, 999);
          ctx.fill();
          ctx.stroke();
          ctx.font = '700 12px "Fredoka", "Nunito", sans-serif';
          ctx.fillStyle = '#493b5c';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          const bannerText = n.lv === MAX_LEVEL
            ? '👑 Heartlight Finale · Lv. 999'
            : `${n.town.icon} ${n.town.name} · Lv. ${n.town.min}+`;
          ctx.fillText(bannerText, W * 0.5, bannerY + 0.5);
          ctx.restore();
        } else if (i % 4 === 2) {
          const side = n.x > W * 0.5 ? -1 : 1;
          this._drawTownIllustration(ctx, n.town, n.x + side * Math.min(155, W * 0.42), sy - 6, t + i, side);
        }
      }

      // 4. Winding dotted cloud path connecting every node
      ctx.save();
      ctx.lineCap = 'round';
      ctx.setLineDash([7, 11]);
      for (let i = 0; i < nodes.length - 1; i++) {
        const a = nodes[i];
        const b = nodes[i + 1];
        const ya = this._getMapCameraScreenY(a.y);
        const yb = this._getMapCameraScreenY(b.y);
        if ((ya < -140 && yb < -140) || (ya > H + 140 && yb > H + 140)) continue;

        const bothUnlocked = a.unlocked && b.unlocked;
        ctx.strokeStyle = bothUnlocked ? '#ff89aa' : 'rgba(130, 118, 155, 0.32)';
        ctx.lineWidth = bothUnlocked ? 5.5 : 4;
        const midY = (ya + yb) * 0.5;
        ctx.beginPath();
        ctx.moveTo(a.x, ya);
        ctx.bezierCurveTo(a.x, midY, b.x, midY, b.x, yb);
        ctx.stroke();
      }
      ctx.restore();

      // 5. Draw each floating Cloud Town Island node
      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        const sy = this._getMapCameraScreenY(n.y);
        if (sy < -80 || sy > H + 80) continue;

        const isSelected = n.lv === m.previewLv || (Math.abs(n.lv - m.previewLv) < CHECKPOINT_INTERVAL && !nodes.some((x) => x.lv === m.previewLv) && n === this._nodeForLevel(m.previewLv));
        const shakeX = m.lastLockShakeLv === n.lv && m.lastLockShakeTimer > 0
          ? Math.sin(m.lastLockShakeTimer * 44) * 5
          : 0;
        const nx = n.x + shakeX;
        const bob = Math.sin(t * 2.2 + i * 0.6) * (n.unlocked ? 2.6 : 1.4);
        const iy = sy + bob;

        ctx.save();
        // Selection glowing halo ring
        if (isSelected) {
          ctx.fillStyle = 'rgba(255, 130, 175, 0.28)';
          ctx.beginPath();
          ctx.ellipse(nx, iy, 46 + Math.sin(t * 4) * 3, 25 + Math.sin(t * 4) * 2, 0, 0, Math.PI * 2);
          ctx.fill();
        }

        // White fluffy cloud underside under island
        this._drawMapCloud(ctx, nx, iy + 13, 74, 24, n.unlocked ? 0.96 : 0.72);

        // Island dirt/rim thickness
        ctx.fillStyle = n.unlocked ? n.town.islandRim : '#c8c4d8';
        ctx.beginPath();
        ctx.ellipse(nx, iy + 6, n.isFinale ? 38 : 30, n.isFinale ? 18 : 14, 0, 0, Math.PI * 2);
        ctx.fill();

        // Island grassy/pastel top cushion
        ctx.fillStyle = n.unlocked ? n.town.islandTop : '#e6e3f0';
        ctx.strokeStyle = isSelected ? '#ff5f8d' : '#ffffff';
        ctx.lineWidth = isSelected ? 3.2 : 2.2;
        ctx.beginPath();
        ctx.ellipse(nx, iy + 1, n.isFinale ? 38 : 30, n.isFinale ? 17 : 13.5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Tiny flag or lock on island
        ctx.font = n.isFinale ? '18px sans-serif' : '13px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        if (n.isFinale) {
          ctx.fillText(n.unlocked ? '👑' : '🌟', nx, iy - 10);
        } else if (!n.unlocked) {
          ctx.fillText('🔒', nx, iy - 1);
        } else if (n.isCurrentMax) {
          ctx.fillText('⭐', nx - 18, iy - 13);
        } else if (n.isCheckpoint) {
          ctx.fillText('🚩', nx - 18, iy - 13);
        }

        // Crisp Level pill label beside/under island
        const label = `Lv. ${n.lv}`;
        ctx.font = '700 12px "Fredoka", "Nunito", sans-serif';
        const tw = ctx.measureText(label).width;
        const pw = Math.max(46, tw + 16);
        const ph = 20;
        const py = iy + 22;
        ctx.fillStyle = isSelected ? '#ff6f99' : n.unlocked ? 'rgba(255, 255, 255, 0.94)' : 'rgba(241, 238, 248, 0.85)';
        ctx.strokeStyle = isSelected ? '#ffffff' : n.unlocked ? n.town.accent : 'rgba(160, 150, 180, 0.3)';
        ctx.lineWidth = 1.6;
        drawRoundedRect(ctx, nx - pw * 0.5, py - ph * 0.5, pw, ph, 999);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = isSelected ? '#ffffff' : n.unlocked ? '#493b5c' : '#857b96';
        ctx.fillText(label, nx, py + 0.5);

        ctx.restore();
      }

      // 6. Cute hopping Pip orb standing on the selected island!
      const hopArc = m.pipHopActive ? Math.sin(m.pipHop * Math.PI) * 58 : Math.abs(Math.sin(t * 3.8)) * 5.5;
      const pipScreenX = m.pipX;
      const pipScreenY = this._getMapCameraScreenY(m.pipY) - 18 - hopArc;

      if (pipScreenY > -50 && pipScreenY < H + 50) {
        ctx.save();
        // Ground shadow on the island
        ctx.fillStyle = 'rgba(105, 81, 138, 0.18)';
        ctx.beginPath();
        ctx.ellipse(pipScreenX, this._getMapCameraScreenY(m.pipY) + 1, 12 - Math.min(6, hopArc * 0.08), 4.5, 0, 0, Math.PI * 2);
        ctx.fill();

        // Warm glow aura
        ctx.fillStyle = 'rgba(255, 145, 185, 0.34)';
        ctx.beginPath();
        ctx.arc(pipScreenX, pipScreenY, 22 + Math.sin(t * 4) * 2, 0, Math.PI * 2);
        ctx.fill();

        // Body
        const pg = ctx.createRadialGradient(pipScreenX - 5, pipScreenY - 6, 3, pipScreenX, pipScreenY, 16);
        pg.addColorStop(0, '#ffe3ed');
        pg.addColorStop(0.55, '#ff9dbb');
        pg.addColorStop(1, '#ff6d9a');
        ctx.fillStyle = pg;
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.arc(pipScreenX, pipScreenY, 15, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Cute eyes & blush & smile
        ctx.fillStyle = '#5a3a54';
        ctx.beginPath();
        ctx.arc(pipScreenX - 4.8, pipScreenY - 1, 2.2, 0, Math.PI * 2);
        ctx.arc(pipScreenX + 4.8, pipScreenY - 1, 2.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(255, 92, 142, 0.45)';
        ctx.beginPath();
        ctx.ellipse(pipScreenX - 8.2, pipScreenY + 2.2, 2.6, 1.5, 0, 0, Math.PI * 2);
        ctx.ellipse(pipScreenX + 8.2, pipScreenY + 2.2, 2.6, 1.5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#5a3a54';
        ctx.lineWidth = 1.6;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.arc(pipScreenX, pipScreenY + 1.8, 2.8, 0.2, Math.PI - 0.2);
        ctx.stroke();

        // Tiny golden crown if player has reached Lv. 999!
        if (this.maxReachedLevel >= MAX_LEVEL) {
          ctx.fillStyle = '#ffcb47';
          ctx.strokeStyle = '#734c00';
          ctx.lineWidth = 1.3;
          ctx.beginPath();
          ctx.moveTo(pipScreenX - 7, pipScreenY - 13);
          ctx.lineTo(pipScreenX - 8, pipScreenY - 22);
          ctx.lineTo(pipScreenX - 3, pipScreenY - 17);
          ctx.lineTo(pipScreenX, pipScreenY - 24);
          ctx.lineTo(pipScreenX + 3, pipScreenY - 17);
          ctx.lineTo(pipScreenX + 8, pipScreenY - 22);
          ctx.lineTo(pipScreenX + 7, pipScreenY - 13);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        }
        ctx.restore();
      }

      // 7. Floating feedback pops (e.g., locked island hint)
      for (let i = 0; i < m.pops.length; i++) {
        const p = m.pops[i];
        ctx.save();
        ctx.globalAlpha = clamp(p.life / p.maxLife, 0, 1);
        ctx.font = '700 13px "Fredoka", "Nunito", sans-serif';
        ctx.textAlign = 'center';
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 4;
        ctx.strokeText(p.text, p.x, this._getMapCameraScreenY(p.y));
        ctx.fillStyle = p.color;
        ctx.fillText(p.text, p.x, this._getMapCameraScreenY(p.y));
        ctx.restore();
      }

      ctx.restore();
    }

    _renderStorySketch() {
      const ctx = this.storyCtx;
      const s = this.activeStory;
      if (!ctx || !s || !this.storyCanvas) return;
      const W = this.storyCanvas.width;
      const H = this.storyCanvas.height;
      const t = this.globalTime;

      // Cozy cream sketchbook paper
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = '#fff9ec';
      ctx.fillRect(0, 0, W, H);

      // Subtle ruled notebook paper lines
      ctx.strokeStyle = 'rgba(182, 165, 138, 0.22)';
      ctx.lineWidth = 1;
      for (let y = 26; y < H; y += 22) {
        ctx.beginPath();
        ctx.moveTo(10, y);
        ctx.lineTo(W - 10, y);
        ctx.stroke();
      }

      const sketchCircle = (cx, cy, r, fill, stroke = '#493b5c', lw = 2.2) => {
        ctx.save();
        if (fill) {
          ctx.fillStyle = fill;
          ctx.beginPath();
          ctx.arc(cx, cy, r, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.strokeStyle = stroke;
        ctx.lineWidth = lw;
        ctx.lineCap = 'round';
        ctx.beginPath();
        for (let i = 0; i <= 20; i++) {
          const a = (i / 20) * Math.PI * 2;
          const wob = Math.sin(a * 5 + t * 2) * 0.9;
          const px = cx + Math.cos(a) * (r + wob);
          const py = cy + Math.sin(a) * (r + wob);
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.stroke();
        ctx.restore();
      };

      const sketchPip = (cx, cy, r, face = 'happy', crown = false) => {
        ctx.fillStyle = 'rgba(255, 150, 185, 0.26)';
        ctx.beginPath();
        ctx.arc(cx, cy, r * 1.55 + Math.sin(t * 3.5) * 2, 0, Math.PI * 2);
        ctx.fill();
        sketchCircle(cx, cy, r, '#ffb7cd', '#5c3c58', 2.4);
        ctx.fillStyle = 'rgba(255,255,255,0.85)';
        ctx.beginPath();
        ctx.ellipse(cx - r * 0.34, cy - r * 0.36, r * 0.22, r * 0.13, -0.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#5c3c58';
        ctx.strokeStyle = '#5c3c58';
        ctx.lineWidth = 2;
        ctx.lineCap = 'round';
        if (face === 'scared') {
          ctx.beginPath();
          ctx.arc(cx - 6, cy - 1, 2.5, 0, Math.PI * 2);
          ctx.arc(cx + 6, cy - 1, 2.5, 0, Math.PI * 2);
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(cx, cy + 7, 2.5, 0, Math.PI * 2);
          ctx.stroke();
        } else if (face === 'proud') {
          ctx.beginPath();
          ctx.arc(cx - 6.5, cy + 1, 3, Math.PI + 0.2, Math.PI * 2 - 0.2);
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(cx + 6.5, cy + 1, 3, Math.PI + 0.2, Math.PI * 2 - 0.2);
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(cx, cy + 4, 3.8, 0.2, Math.PI - 0.2);
          ctx.stroke();
        } else {
          ctx.beginPath();
          ctx.arc(cx - 6.5, cy - 1, 2.5, 0, Math.PI * 2);
          ctx.arc(cx + 6.5, cy - 1, 2.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.beginPath();
          ctx.arc(cx, cy + 3, 3.3, 0.2, Math.PI - 0.2);
          ctx.stroke();
        }
        ctx.fillStyle = 'rgba(255, 102, 145, 0.45)';
        ctx.beginPath();
        ctx.ellipse(cx - 11, cy + 3, 3.2, 1.8, 0, 0, Math.PI * 2);
        ctx.ellipse(cx + 11, cy + 3, 3.2, 1.8, 0, 0, Math.PI * 2);
        ctx.fill();
        if (crown) {
          ctx.fillStyle = '#ffcb47';
          ctx.strokeStyle = '#6b4700';
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.moveTo(cx - 11, cy - r + 1);
          ctx.lineTo(cx - 12, cy - r - 12);
          ctx.lineTo(cx - 5, cy - r - 6);
          ctx.lineTo(cx, cy - r - 15);
          ctx.lineTo(cx + 5, cy - r - 6);
          ctx.lineTo(cx + 12, cy - r - 12);
          ctx.lineTo(cx + 11, cy - r + 1);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        }
      };

      const bob = Math.sin(t * 3.2) * 5;
      const drawSpark = (x, y, sz, col) => {
        ctx.fillStyle = col;
        drawStar(ctx, x, y, 4, sz, sz * 0.35, t * 0.8);
        ctx.fill();
      };

      const pT = clamp(this.storyPageElapsed / 3.6, 0, 1);
      const easeOut = 1 - Math.pow(1 - pT, 3);

      if (s.mode === 'intro') {
        if (s.idx === 0) {
          // Animated entrance: Pip glides happily in from the left across drifting sketched clouds!
          const pipX = lerp(-26, W * 0.5, easeOut);
          const hop = Math.abs(Math.sin(t * 5.2)) * (1 - easeOut * 0.55) * 14;
          const cloudShift = Math.sin(t * 0.7) * 12;
          ctx.fillStyle = 'rgba(182, 224, 255, 0.36)';
          ctx.beginPath();
          ctx.ellipse(W * 0.5, H * 0.52, 108, 62, 0, 0, Math.PI * 2);
          ctx.fill();
          sketchCircle(64 + cloudShift, 58, 18, '#ffffff', '#b8aec7', 1.5);
          sketchCircle(82 + cloudShift, 58, 14, '#ffffff', '#b8aec7', 1.5);
          sketchCircle(206 - cloudShift, 126, 16, '#ffffff', '#b8aec7', 1.5);
          sketchCircle(224 - cloudShift, 128, 12, '#ffffff', '#b8aec7', 1.5);
          // Trailing glow dots behind Pip
          for (let i = 1; i <= 3; i++) {
            ctx.fillStyle = `rgba(255, 160, 195, ${0.42 - i * 0.1})`;
            ctx.beginPath();
            ctx.arc(pipX - i * 18, H * 0.52 + Math.sin(t * 4 - i) * 5, 5 - i * 0.9, 0, Math.PI * 2);
            ctx.fill();
          }
          drawSpark(212, 48, 8 + Math.sin(t * 5) * 1.5, '#ffcf5c');
          drawSpark(58, 128, 7 + Math.cos(t * 4) * 1.5, '#ff9ab8');
          sketchPip(pipX, H * 0.52 - hop + bob * 0.4, 26, 'happy', false);
        } else if (s.idx === 1) {
          // Animated dodge dance: monsters swoop in while Pip dodges inside its trembling shield!
          ctx.fillStyle = 'rgba(255, 212, 226, 0.36)';
          ctx.beginPath();
          ctx.ellipse(W * 0.5, H * 0.52, 92, 64, 0, 0, Math.PI * 2);
          ctx.fill();
          const dodgeX = W * 0.5 + Math.sin(t * 3.8) * 12;
          ctx.save();
          ctx.setLineDash([5, 5]);
          ctx.strokeStyle = '#ff6f96';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(dodgeX, H * 0.5 + bob * 0.5, 42 + Math.sin(t * 8) * 3, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
          const creep = lerp(0, 28, Math.min(1, pT * 1.2)) + Math.sin(t * 3.4) * 8;
          sketchCircle(34 + creep, H * 0.54 + Math.sin(t * 4) * 6, 21, '#6ee0b2', '#28614c', 2.2);
          ctx.fillStyle = '#28614c';
          ctx.fillRect(26 + creep, H * 0.51 + Math.sin(t * 4) * 6, 4, 4);
          ctx.fillRect(38 + creep, H * 0.51 + Math.sin(t * 4) * 6, 4, 4);
          sketchCircle(242 - creep, H * 0.46 - Math.sin(t * 4) * 6, 20, '#b39af8', '#4b3882', 2.2);
          ctx.fillStyle = '#4b3882';
          ctx.fillRect(234 - creep, H * 0.43 - Math.sin(t * 4) * 6, 4, 4);
          ctx.fillRect(246 - creep, H * 0.43 - Math.sin(t * 4) * 6, 4, 4);
          ctx.font = '700 18px Fredoka, ui-rounded, sans-serif';
          ctx.fillStyle = '#f06084';
          ctx.textAlign = 'center';
          ctx.fillText('!', dodgeX - 38, 46 + Math.sin(t * 7) * 3);
          ctx.fillText('!', dodgeX + 38, 46 - Math.sin(t * 7) * 3);
          sketchPip(dodgeX, H * 0.5 + bob * 0.4, 23, 'scared', false);
        } else {
          // Animated journey along the full winding path from Lv.0 past Cp.5 flag to Lv.999 ★!
          ctx.strokeStyle = '#9f8fd1';
          ctx.lineWidth = 2.6;
          ctx.setLineDash([6, 6]);
          ctx.beginPath();
          ctx.moveTo(36, 128);
          ctx.quadraticCurveTo(96, 54, 146, 114);
          ctx.quadraticCurveTo(192, 160, 236, 64);
          ctx.stroke();
          ctx.setLineDash([]);
          ctx.strokeStyle = '#493b5c';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(146, 114);
          ctx.lineTo(146, 86);
          ctx.stroke();
          ctx.fillStyle = '#5dd8a8';
          const wave = Math.sin(t * 6) * 3;
          ctx.beginPath();
          ctx.moveTo(146, 86);
          ctx.lineTo(165, 92 + wave);
          ctx.lineTo(146, 100);
          ctx.closePath();
          ctx.fill();
          ctx.font = '700 11px Fredoka, ui-rounded, sans-serif';
          ctx.fillStyle = '#493b5c';
          ctx.textAlign = 'center';
          ctx.fillText('Lv.0', 38, 152);
          ctx.fillText('Cp.5', 146, 134);
          ctx.fillText('Lv.999', 236, 102);
          drawSpark(236, 60, 22 + Math.sin(t * 4.5) * 3, '#ffcb47');
          drawSpark(236, 60, 12, '#fff9df');
          // Compute smooth point along the two quadratic Bezier curves
          const u = clamp(this.storyPageElapsed / 4.2, 0, 1);
          let px, py;
          if (u < 0.5) {
            const k = u * 2;
            px = (1-k)*(1-k)*36 + 2*(1-k)*k*96 + k*k*146;
            py = (1-k)*(1-k)*128 + 2*(1-k)*k*54 + k*k*114;
          } else {
            const k = (u - 0.5) * 2;
            px = (1-k)*(1-k)*146 + 2*(1-k)*k*192 + k*k*236;
            py = (1-k)*(1-k)*114 + 2*(1-k)*k*160 + k*k*64;
          }
          sketchPip(px, py - 6, 16, 'happy', false);
        }
      } else if (s.mode === 'close_book' || s.renderCloseBook) {
        // Animated hardcover storybook gently closing shut with a golden heart seal & bookmark ribbon!
        const closeT = clamp(this.storyPageElapsed / 3.4, 0, 1);
        const ease = 1 - Math.pow(1 - closeT, 3);
        const isFinalPage = s.idx >= s.pages.length - 1;
        const spread = isFinalPage ? lerp(1, 0, ease) : 1;

        // Soft glowing background halo
        ctx.fillStyle = 'rgba(255, 224, 148, 0.34)';
        ctx.beginPath();
        ctx.arc(W * 0.5, H * 0.52, 74 + Math.sin(t * 2.5) * 4, 0, Math.PI * 2);
        ctx.fill();

        const cx = W * 0.5;
        const cy = H * 0.55;
        const pageW = 68;
        const bookH = 92;

        // Floating little stars waving around the book
        for (let i = 0; i < 5; i++) {
          const a = t * 0.9 + (i * Math.PI * 2) / 5;
          drawSpark(cx + Math.cos(a) * 92, cy - 10 + Math.sin(a) * 48, 7.5, i % 2 === 0 ? '#ffcb47' : '#ff98b8');
        }

        // Cute Pip peeking happily above the book & waving goodbye!
        const pipY = cy - bookH * 0.5 - 12 + Math.sin(t * 3) * 3;
        sketchPip(cx, pipY, 17, 'proud', true);

        // Right hardcover base (always flat)
        ctx.fillStyle = '#ff98b8';
        ctx.strokeStyle = '#70445e';
        ctx.lineWidth = 2.4;
        drawRoundedRect(ctx, cx - pageW * 0.5 * (1 - spread), cy - bookH * 0.5, pageW, bookH, 7);
        ctx.fill();
        ctx.stroke();

        // Inner cream pages peeking when open
        if (spread > 0.06) {
          ctx.fillStyle = '#fffdf5';
          ctx.strokeStyle = '#d4c3b0';
          ctx.lineWidth = 1.6;
          drawRoundedRect(ctx, cx - pageW * spread, cy - bookH * 0.5 + 4, pageW * spread, bookH - 8, 4);
          ctx.fill();
          ctx.stroke();
          drawRoundedRect(ctx, cx, cy - bookH * 0.5 + 4, pageW * spread, bookH - 8, 4);
          ctx.fill();
          ctx.stroke();
        }

        // Left cover folding over to close the book!
        const coverShiftX = cx - pageW * 0.5 * (1 - spread);
        if (spread > 0.08) {
          ctx.fillStyle = '#ffadc6';
          ctx.strokeStyle = '#70445e';
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.moveTo(cx, cy - bookH * 0.5);
          ctx.lineTo(cx - pageW * spread, cy - bookH * 0.5 - Math.sin(spread * Math.PI) * 8);
          ctx.lineTo(cx - pageW * spread, cy + bookH * 0.5 - Math.sin(spread * Math.PI) * 8);
          ctx.lineTo(cx, cy + bookH * 0.5);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        }

        // Embossed golden heart seal & hanging ribbon bookmark when closed!
        if (spread < 0.35) {
          ctx.save();
          ctx.globalAlpha = clamp((0.35 - spread) / 0.3, 0, 1);
          // Silk gold ribbon bookmark peeking from bottom
          ctx.fillStyle = '#ffcb47';
          ctx.strokeStyle = '#996400';
          ctx.lineWidth = 1.3;
          ctx.beginPath();
          ctx.moveTo(coverShiftX + pageW * 0.5 - 6, cy + bookH * 0.5 - 6);
          ctx.lineTo(coverShiftX + pageW * 0.5 - 6, cy + bookH * 0.5 + 16);
          ctx.lineTo(coverShiftX + pageW * 0.5, cy + bookH * 0.5 + 10);
          ctx.lineTo(coverShiftX + pageW * 0.5 + 6, cy + bookH * 0.5 + 16);
          ctx.lineTo(coverShiftX + pageW * 0.5 + 6, cy + bookH * 0.5 - 6);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          // Golden star emblem on closed cover
          drawSpark(coverShiftX + pageW * 0.5, cy - 6, 16, '#ffe169');
          ctx.font = '700 10px Fredoka, ui-rounded, sans-serif';
          ctx.fillStyle = '#ffffff';
          ctx.textAlign = 'center';
          ctx.fillText('THE END', coverShiftX + pageW * 0.5, cy + 24);
          ctx.restore();
        }
      } else if (s.mode === 'chapter') {
        // Custom cozy town OR world sketch for each chapter!
        const wObj = WORLDS.find((x) => x.id === s.townId);
        const town =
          MAP_TOWNS.find((x) => x.id === s.townId) ||
          (wObj
            ? { id: wObj.id, skyTop: wObj.skyTop, skyBot: wObj.skyBot, accent: wObj.accent, icon: wObj.icon }
            : MAP_TOWNS[0]);
        ctx.fillStyle = town.skyTop;
        ctx.fillRect(0, 0, W, H);
        ctx.fillStyle = town.skyBot;
        ctx.beginPath();
        ctx.ellipse(W * 0.5, H * 0.92, 195, 110, 0, Math.PI, 0);
        ctx.fill();
        if (wObj && wObj.index > 0) {
          ctx.font = '38px sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.globalAlpha = 0.35;
          ctx.fillText(wObj.icon, W * 0.24, H * 0.58 + Math.sin(t * 2) * 5);
          ctx.fillText(wObj.icon, W * 0.78, H * 0.62 + Math.cos(t * 2) * 5);
          ctx.globalAlpha = 1;
        } else {
          this._drawTownIllustration(ctx, town, W * 0.72, H * 0.62, t, 1);
          this._drawTownIllustration(ctx, town, W * 0.28, H * 0.68, t + 1.1, -1);
        }
        // Drifting accent sparkles/petals
        for (let i = 0; i < 6; i++) {
          const sx = ((i * 53 + t * 18) % (W + 20)) - 10;
          const sy = ((i * 37 + Math.sin(t * 2 + i) * 18) % (H - 30)) + 15;
          drawSpark(sx, sy, 6 + Math.sin(t * 3 + i) * 1.5, i % 2 === 0 ? town.accent : '#ffffff');
        }
        const flyX = lerp(W * 0.26, W * 0.5, easeOut);
        sketchPip(flyX, H * 0.44 + bob * 0.7, 24, s.idx === 0 ? 'happy' : 'proud', s.unlockLv >= 900);
      } else {
        // Finale Lv. 999 triumphant rise & expanding rainbow watercolor rings!
        const riseY = lerp(H * 0.72, H * 0.52, easeOut);
        ctx.fillStyle = 'rgba(255, 224, 125, 0.34)';
        ctx.beginPath();
        ctx.arc(W * 0.5, riseY, 74 + Math.sin(t * 3.5) * 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(255, 136, 174, 0.38)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(W * 0.5, riseY, 44 + ((t * 32) % 48), 0, Math.PI * 2);
        ctx.stroke();
        for (let i = 0; i < 6; i++) {
          const a = t * 1.1 + (i * Math.PI * 2) / 6;
          drawSpark(W * 0.5 + Math.cos(a) * 86, riseY + Math.sin(a) * 52, 8.5, i % 2 === 0 ? '#ffcb47' : '#ff8da6');
        }
        sketchPip(W * 0.5, riseY + bob * 0.6, 27, 'proud', true);
      }
    }

    _clearStoryAutoTimer() {
      if (this.storyAutoTimer) {
        clearTimeout(this.storyAutoTimer);
        this.storyAutoTimer = null;
      }
      audio.stopSpeech();
    }

    openStoryLibrary() {
      if (!this.storyLibraryOverlay || !this.storyChapterList) return;
      const w1Prog = (this.worldProgress && this.worldProgress.pastel_sky) || { max: 0 };
      const unlockedMax = this.worldIndex === 0 ? Math.max(this.maxReachedLevel, this.checkpointLevel) : Math.max(w1Prog.max || 0, this._loadInt(STORAGE_MAX_LEVEL_KEY, 0));
      const worldChapters = WORLDS.filter((w) => w.index > 0 && WORLD_STORIES && WORLD_STORIES[w.id]).map((w) => {
        const ws = WORLD_STORIES[w.id];
        return {
          id: ws.id,
          worldIdx: w.index,
          unlockLv: 0,
          icon: w.icon,
          kicker: `World ${w.index + 1} · ${w.name}`,
          title: ws.title,
          teaser: ws.teaser,
          mode: 'chapter',
          townId: w.id,
          pages: ws.pages,
          isWorldStory: true,
        };
      });
      const allChapters = [...STORY_CHAPTERS, ...worldChapters];
      const unlockedCount = allChapters.filter((c) => c.isWorldStory || unlockedMax >= c.unlockLv).length;
      if (this.storyLibProgress) {
        this.storyLibProgress.textContent = `${unlockedCount} / ${allChapters.length} Chapters Unlocked`;
      }

      this.storyChapterList.innerHTML = allChapters.map((ch) => {
        const unlocked = Boolean(ch.isWorldStory) || unlockedMax >= ch.unlockLv;
        return `
          <button
            class="story-chapter-card${unlocked ? '' : ' is-locked'}${ch.isEpilogue ? ' is-epilogue' : ''}"
            type="button"
            data-chapter-id="${ch.id}"
            ${unlocked ? '' : 'disabled'}
          >
            <span class="story-ch-icon" aria-hidden="true">${unlocked ? ch.icon : '🔒'}</span>
            <span class="story-ch-meta">
              <span class="story-ch-kicker">${ch.kicker}</span>
              <span class="story-ch-title">${unlocked ? ch.title : 'Locked Chapter'}</span>
              <span class="story-ch-desc">${unlocked ? ch.teaser : `Reach Lv. ${ch.unlockLv} to unlock!`}</span>
            </span>
            <span class="story-ch-pill">${unlocked ? 'Read' : `Lv. ${ch.unlockLv}`}</span>
          </button>
        `;
      }).join('');

      this.storyChapterList.querySelectorAll('.story-chapter-card[data-chapter-id]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const id = btn.getAttribute('data-chapter-id');
          const ch = allChapters.find((c) => c.id === id);
          if (!ch) return;
          triggerHaptic('tap');
          audio.playPop();
          this.closeStoryLibrary();
          this._openStory(ch.mode, false, {
            chapterId: ch.id,
            pages: ch.pages,
            townId: ch.townId,
            unlockLv: ch.unlockLv,
            fromLibrary: true,
          });
        });
      });

      this.storyLibraryOverlay.classList.remove('hidden');
    }

    closeStoryLibrary() {
      if (this.storyLibraryOverlay) this.storyLibraryOverlay.classList.add('hidden');
    }

    _openStory(mode, startAfter = false, opts = {}) {
      this._clearStoryAutoTimer();
      const pages = opts.pages
        ? opts.pages
        : mode === 'ending'
        ? [...ENDING_STORY, ...STORY_CHAPTERS.find((c) => c.id === 'close_book').pages]
        : mode === 'close_book'
        ? STORY_CHAPTERS.find((c) => c.id === 'close_book').pages
        : INTRO_STORY;
      this.activeStory = {
        mode,
        chapterId: opts.chapterId || mode,
        pages,
        idx: 0,
        startAfter,
        townId: opts.townId || 'peach',
        unlockLv: opts.unlockLv || 0,
        fromLibrary: Boolean(opts.fromLibrary),
        onDone: typeof opts.onDone === 'function' ? opts.onDone : null,
      };
      // Unlock AudioContext + reusable voice element BEFORE starting voiceover & music!
      audio.unlock();
      if (!audio.isMuted() && typeof audio.getMusicTrack === 'function' && audio.getMusicTrack() !== 'off') {
        if (!audio.musicPlaying) audio.startMusic(this.currentLevel || 0);
      }
      if (mode === 'ending' || mode === 'close_book') {
        audio.playEndingFanfare();
      } else {
        audio.playStoryChime();
      }
      this._renderStoryPage();
      this.storyOverlay.classList.remove('hidden');
    }

    _renderStoryPage() {
      const s = this.activeStory;
      if (!s) return;
      this._clearStoryAutoTimer();
      const page = s.pages[s.idx];
      // Show Closing Book animation automatically on the final 2 pages of ending!
      const isAutoClosePage =
        s.mode === 'ending' && s.pages.length > ENDING_STORY.length && s.idx >= ENDING_STORY.length;
      if (isAutoClosePage) {
        s.renderCloseBook = true;
      } else {
        s.renderCloseBook = false;
      }
      this.storyPageElapsed = 0;
      this.storyAutoDuration = Math.max(4.6, Math.min(8.5, page.text.length * 0.055 + 1.8));
      if (this.storyAutoFill) this.storyAutoFill.style.width = '0%';
      if (this.storyVoicePill) {
        this.storyVoicePill.textContent = audio.isMuted() ? '🔇 Auto' : '🔊 Voice';
      }
      const i18n = window.DT_I18n;
      const curLang = i18n ? i18n.getLang() : 'en-US';
      const token = (this.storyRenderToken = (this.storyRenderToken || 0) + 1);

      const paintAndSpeak = (displayPage) => {
        if (this.storyRenderToken !== token || this.activeStory !== s) return;
        this.storyBadge.textContent = displayPage.badge;
        this.storyEmoji.textContent = displayPage.emoji;
        this.storyTitle.textContent = displayPage.title;
        this.storyText.textContent = displayPage.text;
        this.storyAutoDuration = Math.max(4.8, Math.min(9.5, String(displayPage.text || '').length * 0.06 + 2.0));

        const scheduleAdvance = (delayMs) => {
          if (this.storyAutoTimer) clearTimeout(this.storyAutoTimer);
          this.storyAutoTimer = setTimeout(() => {
            if (this.activeStory === s && this.storyRenderToken === token) {
              this._advanceStory();
            }
          }, delayMs);
        };

        // English uses our soft neural Ava MP3 voiceovers; other 11 languages read the TRANSLATED text
        // using our scored natural & soft storyteller voice picker!
        let spoken = false;
        if (curLang === 'en-US') {
          let voiceFile = null;
          if (s.mode === 'ending' && s.idx >= ENDING_STORY.length) {
            voiceFile = `assets/audio/close_book-${s.idx - ENDING_STORY.length}.mp3`;
          } else {
            voiceFile = `assets/audio/${s.chapterId || s.mode}-${s.idx}.mp3`;
          }
          spoken = audio.playVoiceFile(
            voiceFile,
            () => {
              if (this.activeStory === s && this.storyRenderToken === token) scheduleAdvance(900);
            },
            `${displayPage.title}. ${displayPage.text}`,
            'en-US'
          );
        } else if (typeof audio.speakText === 'function') {
          spoken = audio.speakText(`${displayPage.title}. ${displayPage.text}`, curLang, () => {
            if (this.activeStory === s && this.storyRenderToken === token) scheduleAdvance(950);
          });
        }
        scheduleAdvance(spoken ? 19000 : Math.round(this.storyAutoDuration * 1000));
      };

      this.storyDots.innerHTML = s.pages
        .map((_, i) => `<span class="story-dot${i === s.idx ? ' active' : ''}"></span>`)
        .join('');
      const isLast = s.idx >= s.pages.length - 1;
      this.storyNextLabel.textContent = isLast
        ? s.fromLibrary
          ? 'DONE'
          : s.mode === 'ending' || s.mode === 'close_book'
          ? 'CLOSE'
          : (i18n ? i18n.t('story_start', 'START') : 'START')
        : (i18n ? i18n.t('story_next', 'NEXT') : 'NEXT');

      if (curLang === 'en-US' || !i18n) {
        paintAndSpeak(page);
      } else {
        // Show instant cached/built-in translation right away; otherwise translate TEXT FIRST before speaking!
        const quick = i18n.translateStoryPage(page);
        const alreadyTranslated = quick.title !== page.title || quick.text !== page.text;
        if (alreadyTranslated) {
          paintAndSpeak(quick);
        } else if (typeof i18n.translateStoryPageAsync === 'function') {
          this.storyBadge.textContent = page.badge;
          this.storyEmoji.textContent = page.emoji;
          this.storyTitle.textContent = '…';
          this.storyText.textContent = '';
          i18n.translateStoryPageAsync(page, curLang).then((translated) => {
            if (this.storyRenderToken !== token || this.activeStory !== s) return;
            paintAndSpeak(translated || page);
          }).catch(() => {
            if (this.storyRenderToken !== token || this.activeStory !== s) return;
            paintAndSpeak(page);
          });
        } else {
          paintAndSpeak(quick);
        }
      }
    }

    _advanceStory() {
      const s = this.activeStory;
      if (!s) return;
      this._clearStoryAutoTimer();
      audio.playPop();
      if (s.idx < s.pages.length - 1) {
        s.idx += 1;
        this._renderStoryPage();
        return;
      }
      this._closeStory(true);
    }

    _closeStory() {
      const s = this.activeStory;
      this._clearStoryAutoTimer();
      this.activeStory = null;
      this.storyOverlay.classList.add('hidden');
      if (!s) return;
      if (s.onDone) {
        s.onDone();
        return;
      }
      if (s.fromLibrary) {
        this.openStoryLibrary();
        return;
      }
      if (s.mode === 'intro') {
        this.storySeen = true;
        this._saveFlag(STORAGE_STORY_SEEN_KEY, true);
      } else if (s.mode === 'ending' || s.mode === 'close_book') {
        this.endingSeen = true;
        this._saveFlag(STORAGE_ENDING_SEEN_KEY, true);
      }
      if (s.startAfter) {
        // Open the Level Map so the player chooses where to start (never auto-launch into last level!)
        this.openLevelSelect();
      } else if (s.mode === 'ending' || s.mode === 'close_book') {
        this.goToMenu();
      }
    }

    _loadHistory() {
      try {
        const raw = localStorage.getItem(STORAGE_HISTORY_KEY);
        const parsed = raw ? JSON.parse(raw) : [];
        return Array.isArray(parsed) ? parsed.slice(0, MAX_HISTORY_ENTRIES) : [];
      } catch (_) {
        return [];
      }
    }

    _saveHistory() {
      try {
        localStorage.setItem(STORAGE_HISTORY_KEY, JSON.stringify(this.history.slice(0, MAX_HISTORY_ENTRIES)));
      } catch (_) {}
      this._scheduleCloudSync(2500);
    }

    _loadNickname() {
      try {
        return onlineBoard ? onlineBoard.sanitizeName(localStorage.getItem(STORAGE_NICKNAME_KEY) || '') : '';
      } catch (_) {
        return '';
      }
    }

    _saveNickname(name) {
      try {
        localStorage.setItem(STORAGE_NICKNAME_KEY, name);
      } catch (_) {}
      this._scheduleCloudSync(2500);
    }

    _escapeHtml(str) {
      return String(str || '').replace(/[<>&"']/g, (ch) => ({
        '<': '&lt;',
        '>': '&gt;',
        '&': '&amp;',
        '"': '&quot;',
        "'": '&#39;',
      }[ch]));
    }

    _setNicknameStatus(msg, kind = 'ok') {
      if (!this.nicknameStatus) return;
      if (!msg) {
        this.nicknameStatus.classList.add('hidden');
        this.nicknameStatus.textContent = '';
        return;
      }
      this.nicknameStatus.classList.remove('hidden', 'is-error', 'is-info');
      if (kind === 'error') this.nicknameStatus.classList.add('is-error');
      if (kind === 'info') this.nicknameStatus.classList.add('is-info');
      this.nicknameStatus.textContent = msg;
    }

    async refreshGlobalLeaderboard(targetContainer, limit = 15) {
      if (!onlineBoard) return;
      if (!onlineBoard.isConfigured()) {
        if (targetContainer) {
          targetContainer.innerHTML =
            '<div class="lb-empty">Global database not linked yet — connect Google Firebase in <code>src/leaderboard.js</code> (see <code>FIREBASE_SETUP.md</code>).</div>';
        }
        return;
      }
      this.globalLoading = true;
      this.globalError = null;
      if (targetContainer) {
        targetContainer.innerHTML = window.DT_Loader && typeof window.DT_Loader.inline === 'function'
          ? window.DT_Loader.inline('Loading global scores…')
          : '<div class="lb-empty">Loading global scores…</div>';
      }
      try {
        const res = await onlineBoard.fetchGlobalTop(limit);
        this.globalRows = res.rows || [];
      } catch (err) {
        this.globalError = 'Could not load online scores right now.';
      } finally {
        this.globalLoading = false;
      }
      if (targetContainer) {
        this._renderGlobalRows(targetContainer, limit);
      }
    }

    _renderGlobalRows(container, limit = 15) {
      if (!container) return;
      if (!onlineBoard || !onlineBoard.isConfigured()) {
        container.innerHTML =
          '<div class="lb-empty">Global database not linked yet — connect Google Firebase in <code>src/leaderboard.js</code>!</div>';
        return;
      }
      if (this.globalError && !this.pendingGlobalEntry) {
        container.innerHTML = `<div class="lb-empty">${this._escapeHtml(this.globalError)}</div>`;
        return;
      }
      // Always merge the just-finished run immediately so the player sees their name & score highlighted right away!
      let rows = Array.isArray(this.globalRows) ? this.globalRows.slice() : [];
      if (this.pendingGlobalEntry) {
        const alreadyPresent = rows.some((r) =>
          (this.currentGlobalEntryId && r.id === this.currentGlobalEntryId) ||
          r.id === this.pendingGlobalEntry.id
        );
        if (!alreadyPresent) {
          rows.push(this.pendingGlobalEntry);
        }
        rows.sort((a, b) => b.score - a.score || a.ts - b.ts);
      }
      if (!rows.length) {
        container.innerHTML = '<div class="lb-empty">No global scores yet — be the first!</div>';
        return;
      }
      const currentTargetId = this.currentGlobalEntryId || (this.pendingGlobalEntry && this.pendingGlobalEntry.id) || null;
      const topRows = rows.slice(0, limit);
      const curIdxAll = currentTargetId ? rows.findIndex((r) => r.id === currentTargetId) : -1;
      const displayItems = topRows.map((entry, idx) => ({ entry, rank: idx + 1 }));
      // If the player's just-finished score is below Top 15, still pin it at the bottom with its exact rank!
      if (curIdxAll >= limit) {
        displayItems.push({ entry: rows[curIdxAll], rank: curIdxAll + 1 });
      }
      container.innerHTML = displayItems
        .map(({ entry, rank }) => {
          const rankClass = rank <= 3 ? `rank-${rank}` : '';
          const isCurrent = Boolean(currentTargetId && entry.id === currentTargetId);
          const safeName = this._escapeHtml(entry.nickname || 'Player');
          const safeStage = this._escapeHtml(entry.stageLabel || 'Easy');
          const safeColor = String(entry.stageColor || '#5dd8a8').replace(/[^#a-fA-F0-9]/g, '');
          const bonusText = entry.bonus > 0 ? ` · +${entry.bonus}` : '';
          return `
            <div class="lb-row${isCurrent ? ' is-current' : ''}">
              <div class="lb-rank ${rankClass}">${rank}</div>
              <div class="lb-meta">
                <div class="lb-primary">
                  <span class="lb-stage-dot" style="background:${safeColor}"></span>
                  <span class="lb-player-name">${safeName}</span>
                  ${isCurrent ? '<span class="lb-now-tag">YOU</span>' : ''}
                </div>
                <div class="lb-sub">${safeStage} · ${entry.time}s${bonusText}</div>
              </div>
              <div class="lb-score">${entry.score}</div>
            </div>
          `;
        })
        .join('');
      const curEl = container.querySelector('.lb-row.is-current');
      if (curEl) {
        requestAnimationFrame(() => {
          try { curEl.scrollIntoView({ block: 'center', behavior: 'smooth' }); } catch (_) {}
        });
      }
    }

    async submitCurrentScore(opts = {}) {
      if (!onlineBoard) return;
      const rawName = (opts && opts.name) || (this.nicknameInput ? this.nicknameInput.value : '');
      const cleanName = onlineBoard.sanitizeName(rawName);
      if (!cleanName) {
        if (!opts.silent) {
          this._setNicknameStatus('Please enter a nickname first.', 'error');
          if (this.nicknameInput) this.nicknameInput.focus();
        }
        return;
      }
      if (this.nicknameInput) this.nicknameInput.value = cleanName;
      this.savedNickname = cleanName;
      this._saveNickname(cleanName);

      // Attach nickname to local history entry immediately
      const localEntry = this.currentRunId
        ? this.history.find((h) => h.id === this.currentRunId)
        : null;
      if (localEntry) {
        localEntry.nickname = cleanName;
        this._saveHistory();
      }

      if (!onlineBoard.isConfigured()) {
        this._setNicknameStatus(`Saved locally as ${cleanName}! (Link Firebase for global board)`, 'info');
        if (this.activeLbTab !== 'global') {
          this._renderLeaderboard(this.gameOverLeaderboardList, this.activeLbTab, 6);
        }
        return;
      }

      if (this.currentRunSubmittedScore === this.totalScore) {
        this._setNicknameStatus(`Auto-posted as ${cleanName}!`, 'ok');
        return;
      }

      if (this.saveScoreBtn) {
        this.saveScoreBtn.disabled = true;
        this.saveScoreBtn.textContent = 'Saving…';
      }
      this._setNicknameStatus(opts.silent ? `Posting score as ${cleanName}…` : '', 'info');
      try {
        const stage = getStageForTime(this.elapsed);
        // Show the player's name & last score highlighted immediately while posting!
        this.pendingGlobalEntry = {
          id: this.currentGlobalEntryId || '__current_run__',
          nickname: cleanName,
          score: this.totalScore,
          time: this.timeScore,
          bonus: this.bonusScore,
          stageLabel: stage.label,
          stageColor: stage.dotColor,
          ts: Date.now(),
        };
        if (this.activeLbTab === 'global' && this.gameOverLeaderboardList && !this.globalLoading) {
          this._renderGlobalRows(this.gameOverLeaderboardList, 25);
        }
        const res = await onlineBoard.submitScore({
          nickname: cleanName,
          score: this.totalScore,
          time: this.timeScore,
          bonus: this.bonusScore,
          stageLabel: stage.label,
          stageColor: stage.dotColor,
        });
        this.currentRunSubmittedScore = this.totalScore;
        this.currentGlobalEntryId = res.id || null;
        if (this.pendingGlobalEntry && res.id) {
          this.pendingGlobalEntry.id = res.id;
        }
        this._setNicknameStatus(
          opts.silent ? `Posted as ${cleanName} ✓` : `Posted globally as ${cleanName}! 🎉`,
          'ok'
        );
        if (this.activeLbTab === 'global') {
          this.refreshGlobalLeaderboard(this.gameOverLeaderboardList, 25);
        } else if (!opts.silent) {
          this.setLeaderboardTab('global');
        }
      } catch (err) {
        console.warn('Leaderboard submit failed:', err);
        this._setNicknameStatus('Could not post online — saved locally.', 'error');
      } finally {
        if (this.saveScoreBtn) {
          this.saveScoreBtn.disabled = false;
          this.saveScoreBtn.textContent = 'Save';
        }
      }
    }

    _loadAdsRemoved() {
      try {
        return localStorage.getItem(STORAGE_ADS_REMOVED_KEY) === '1';
      } catch (_) {
        return false;
      }
    }

    _saveAdsRemoved(owned) {
      try {
        localStorage.setItem(STORAGE_ADS_REMOVED_KEY, owned ? '1' : '0');
      } catch (_) {}
      this._scheduleCloudSync(1500);
    }

    // ---- Cloud Journey Save (Username + Password -> Google Firebase Firestore) ----

    _bindCloudSaveEvents() {
      const open = () => {
        triggerHaptic('tap');
        audio.playPop();
        this.openCloudSave();
      };
      if (this.cloudSaveBtnStart) this.cloudSaveBtnStart.addEventListener('click', open);
      if (this.cloudSaveBtnGameOver) this.cloudSaveBtnGameOver.addEventListener('click', open);
      if (this.closeCloudSaveBtn) this.closeCloudSaveBtn.addEventListener('click', () => this.closeCloudSave());
      if (this.cloudCloseDoneBtn) this.cloudCloseDoneBtn.addEventListener('click', () => this.closeCloudSave());

      if (this.cloudTabSignup) {
        this.cloudTabSignup.addEventListener('click', () => this._setCloudAuthMode('signup'));
      }
      if (this.cloudTabLogin) {
        this.cloudTabLogin.addEventListener('click', () => this._setCloudAuthMode('login'));
      }
      if (this.cloudPwToggleBtn && this.cloudPasswordInput) {
        this.cloudPwToggleBtn.addEventListener('click', () => {
          const showing = this.cloudPasswordInput.type === 'text';
          this.cloudPasswordInput.type = showing ? 'password' : 'text';
          this.cloudPwToggleBtn.textContent = showing ? '👁' : '🙈';
        });
      }
      if (this.cloudAuthForm) {
        this.cloudAuthForm.addEventListener('submit', (e) => {
          e.preventDefault();
          this._submitCloudAuth();
        });
      }
      if (this.cloudSyncNowBtn) {
        this.cloudSyncNowBtn.addEventListener('click', () => {
          triggerHaptic('tap');
          audio.playPop();
          this._performCloudSync(true);
        });
      }
      if (this.cloudLogoutBtn) {
        this.cloudLogoutBtn.addEventListener('click', () => {
          if (this.cloudSave) this.cloudSave.logout();
          this.cloudSession = null;
          if (this.cloudSyncTimer) {
            clearTimeout(this.cloudSyncTimer);
            this.cloudSyncTimer = null;
          }
          this._setCloudStatus(this.cloudAccountStatus, '', '');
          this._syncCloudUI();
          this.openCloudSave();
        });
      }

      if (this.cloudForgotBtn) {
        this.cloudForgotBtn.addEventListener('click', () => this._openCloudResetView());
      }
      if (this.cloudGoogleBtn) {
        this.cloudGoogleBtn.addEventListener('click', () => this._startGoogleSignIn());
      }
      window.__dontTouchOnGoogleSignIn = (payloadJson) => {
        try {
          const data = typeof payloadJson === 'string' ? JSON.parse(payloadJson) : payloadJson;
          this._completeGoogleSignIn(data || {});
        } catch (err) {
          this._setCloudStatus(this.cloudStatus, 'Google sign-in returned invalid data.', '');
          if (this.cloudGoogleBtn) this.cloudGoogleBtn.disabled = false;
        }
      };
      window.__dontTouchOnGoogleError = (msg) => {
        if (this.cloudGoogleBtn) this.cloudGoogleBtn.disabled = false;
        if (window.DT_Loader && typeof window.DT_Loader.hide === 'function') window.DT_Loader.hide(true);
        this._setCloudStatus(this.cloudStatus, msg || 'Google sign-in canceled.', '');
      };
      if (this.cloudBackLoginBtn) {
        this.cloudBackLoginBtn.addEventListener('click', () => {
          if (this.cloudResetView) this.cloudResetView.classList.add('hidden');
          if (this.cloudAuthView) this.cloudAuthView.classList.remove('hidden');
          this._setCloudAuthMode('login');
        });
      }
      if (this.cloudSendCodeBtn) {
        this.cloudSendCodeBtn.addEventListener('click', () => this._requestPasswordResetCode());
      }
      if (this.cloudConfirmResetBtn) {
        this.cloudConfirmResetBtn.addEventListener('click', () => this._confirmPasswordReset());
      }
      if (this.cloudSaveEmailBtn) {
        this.cloudSaveEmailBtn.addEventListener('click', async () => {
          const val = String(this.cloudAccountEmailInput ? this.cloudAccountEmailInput.value : '').trim().toLowerCase();
          if (!val) {
            this.savedRecoveryEmail = '';
            try { localStorage.removeItem('dont_touch_recovery_email_v1'); } catch (_) {}
            this._scheduleCloudSync(400);
            this._setCloudStatus(this.cloudAccountStatus, 'Recovery email cleared.', 'ok');
            return;
          }
          if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) {
            this._setCloudStatus(this.cloudAccountStatus, 'Please enter a valid email address.', '');
            return;
          }
          this._setCloudStatus(this.cloudAccountStatus, 'Checking & saving recovery email…', 'loading');
          try {
            if (this.cloudSave && this.cloudSession && typeof this.cloudSave.checkEmailAvailable === 'function') {
              const available = await this.cloudSave.checkEmailAvailable(val, this.cloudSession.usernameKey);
              if (!available) {
                this._setCloudStatus(this.cloudAccountStatus, 'That email is already linked to another username.', '');
                return;
              }
            }
            this.savedRecoveryEmail = val;
            try { localStorage.setItem('dont_touch_recovery_email_v1', val); } catch (_) {}
            await this._performCloudSync(false);
            if (this.cloudSave && this.cloudSession && typeof this.cloudSave.notifyRecoveryEmailSaved === 'function') {
              await this.cloudSave.notifyRecoveryEmailSaved(this.cloudSession.usernameKey, this.cloudSession.displayName, val);
              this._setCloudStatus(this.cloudAccountStatus, `Saved! Confirmation sent to ${val}`, 'ok');
            } else {
              this._setCloudStatus(this.cloudAccountStatus, 'Recovery email saved!', 'ok');
            }
          } catch (err) {
            this._setCloudStatus(this.cloudAccountStatus, `Saved! (Email pending: ${err && err.message ? err.message : 'check Resend domain'})`, 'ok');
          }
        });
      }

      // Music Picker bindings
      if (this.musicBtnStart) {
        this.musicBtnStart.addEventListener('click', () => {
          triggerHaptic('tap');
          audio.playPop();
          this.openMusicPicker();
        });
      }
      if (this.closeMusicBtn) this.closeMusicBtn.addEventListener('click', () => this.closeMusicPicker());
      if (this.musicDoneBtn) this.musicDoneBtn.addEventListener('click', () => this.closeMusicPicker());
      this._syncMusicUI();
      // Gently start home screen music as soon as the browser allows audio (first tap/click or unlocked WebView)
      if (!audio.isMuted() && typeof audio.getMusicTrack === 'function' && audio.getMusicTrack() !== 'off') {
        audio.startMusic(this.currentLevel || 0);
      }
      const unlockHomeMusic = () => {
        if (this.state === 'start' && !audio.isMuted() && typeof audio.getMusicTrack === 'function' && audio.getMusicTrack() !== 'off') {
          audio.unlock();
          if (!audio.musicPlaying) {
            audio.startMusic(this.currentLevel || 0);
          }
        }
      };
      document.addEventListener('pointerdown', unlockHomeMusic, { passive: true });
      document.addEventListener('keydown', unlockHomeMusic, { passive: true });
    }

    _setCloudAuthMode(mode) {
      this.cloudAuthMode = mode === 'login' ? 'login' : 'signup';
      const isSignup = this.cloudAuthMode === 'signup';
      if (this.cloudTabSignup) {
        this.cloudTabSignup.classList.toggle('active', isSignup);
        this.cloudTabSignup.setAttribute('aria-selected', String(isSignup));
      }
      if (this.cloudTabLogin) {
        this.cloudTabLogin.classList.toggle('active', !isSignup);
        this.cloudTabLogin.setAttribute('aria-selected', String(!isSignup));
      }
      if (this.cloudSubmitLabel) {
        this.cloudSubmitLabel.textContent = isSignup ? 'CREATE & SAVE' : 'LOG IN & RESTORE';
      }
      if (this.cloudEmailField) {
        this.cloudEmailField.classList.toggle('hidden', !isSignup);
      }
      if (this.cloudForgotBtn) {
        this.cloudForgotBtn.classList.toggle('hidden', isSignup);
      }
      if (this.cloudResetView) {
        this.cloudResetView.classList.add('hidden');
      }
      if (this.cloudPasswordInput) {
        this.cloudPasswordInput.autocomplete = isSignup ? 'new-password' : 'current-password';
      }
      this._setCloudStatus(this.cloudStatus, '', '');
    }

    _setCloudStatus(el, msg, kind) {
      if (!el) return;
      if (!msg) {
        el.textContent = '';
        el.className = 'cloud-status hidden';
        return;
      }
      el.textContent = msg;
      el.className = `cloud-status${kind ? ` is-${kind}` : ''}`;
    }

    _formatCloudTime(iso) {
      if (!iso) return 'Synced';
      try {
        const diffSec = Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 1000));
        if (diffSec < 15) return 'Synced just now';
        if (diffSec < 60) return `Synced ${diffSec}s ago`;
        const mins = Math.floor(diffSec / 60);
        if (mins < 60) return `Synced ${mins}m ago`;
        const hrs = Math.floor(mins / 60);
        if (hrs < 24) return `Synced ${hrs}h ago`;
        return `Synced ${new Date(iso).toLocaleDateString()}`;
      } catch (_) {
        return 'Synced';
      }
    }

    _buildJourneySnapshot() {
      if (this.activeWorld) {
        this.worldProgress[this.activeWorld.id] = {
          checkpoint: this.checkpointLevel,
          max: this.maxReachedLevel,
          selected: this.selectedStartLevel,
        };
      }
      const w1 = (this.worldProgress && this.worldProgress.pastel_sky) || {
        checkpoint: this.checkpointLevel,
        max: this.maxReachedLevel,
        selected: this.selectedStartLevel,
      };
      const maxLevelOverall = Math.max(
        this.maxReachedLevel || 0,
        ...Object.values(this.worldProgress || {}).map((w) => Number(w && w.max) || 0)
      );
      return {
        bestScore: Math.max(0, Math.floor(Number(this.bestScore) || 0)),
        checkpointLevel: Math.max(0, Math.floor(Number(w1.checkpoint) || 0)),
        maxReachedLevel: Math.max(0, Math.floor(Number(w1.max) || 0)),
        selectedStartLevel: Math.max(0, Math.floor(Number(w1.selected) || 0)),
        maxLevelOverall,
        worldIndex: Math.max(0, Math.floor(Number(this.worldIndex) || 0)),
        worldProgress: this.worldProgress || {},
        storySeen: Boolean(this._loadFlag(STORAGE_STORY_SEEN_KEY)),
        endingSeen: Boolean(this._loadFlag(STORAGE_ENDING_SEEN_KEY)),
        coins: Math.max(0, Math.floor(Number(this.coins) || 0)),
        ownedCostumes: Array.from(this.ownedCostumes || []),
        equippedCostume: this.equippedCostume ? { ...this.equippedCostume } : { ...DEFAULT_EQUIPPED },
        adsRemoved: Boolean(this.adsRemoved),
        nickname: this.savedNickname || '',
        email: this.savedRecoveryEmail || '',
        selectedMusic: (typeof audio.getMusicTrack === 'function' ? audio.getMusicTrack() : 'auto'),
        friends: Array.isArray(this.versusFriends) ? this.versusFriends.slice(0, 20) : [],
        history: Array.isArray(this.history) ? this.history.slice(0, MAX_HISTORY_ENTRIES) : [],
      };
    }

    _applyJourneySnapshot(journey) {
      if (!journey || typeof journey !== 'object') return;
      this.bestScore = Math.max(this.bestScore || 0, Math.floor(Number(journey.bestScore) || 0));
      try { localStorage.setItem(STORAGE_BEST_KEY, String(this.bestScore)); } catch (_) {}

      if (journey.worldProgress && typeof journey.worldProgress === 'object') {
        this.worldProgress = { ...this.worldProgress, ...journey.worldProgress };
        try { localStorage.setItem(STORAGE_WORLD_PROGRESS_KEY, JSON.stringify(this.worldProgress)); } catch (_) {}
      }

      const w1 = (this.worldProgress && this.worldProgress.pastel_sky) || {};
      const cp1 = Math.max(Number(journey.checkpointLevel) || 0, Number(w1.checkpoint) || 0);
      const max1 = Math.max(cp1, Number(journey.maxReachedLevel) || 0, Number(w1.max) || 0);
      const sel1 = Math.max(0, Math.min(max1, Number(journey.selectedStartLevel) || Number(w1.selected) || cp1));
      this._saveCheckpoint(cp1);
      this._saveInt(STORAGE_MAX_LEVEL_KEY, max1);
      this._saveInt(STORAGE_SELECTED_LEVEL_KEY, sel1);

      if (this.activeWorld && this.activeWorld.index === 0) {
        this.checkpointLevel = cp1;
        this.maxReachedLevel = max1;
        this.selectedStartLevel = sel1;
      } else if (this.activeWorld && this.worldProgress[this.activeWorld.id]) {
        const aw = this.worldProgress[this.activeWorld.id];
        this.checkpointLevel = Number(aw.checkpoint) || 0;
        this.maxReachedLevel = Math.max(this.checkpointLevel, Number(aw.max) || 0);
        this.selectedStartLevel = Math.max(0, Math.min(this.maxReachedLevel, Number(aw.selected) || this.checkpointLevel));
      }

      if (journey.storySeen) {
        this.storySeen = true;
        try { localStorage.setItem(STORAGE_STORY_SEEN_KEY, '1'); } catch (_) {}
      }
      if (journey.endingSeen) {
        this.endingSeen = true;
        try { localStorage.setItem(STORAGE_ENDING_SEEN_KEY, '1'); } catch (_) {}
      }

      if (Number.isFinite(Number(journey.coins))) {
        this.coins = Math.max(0, Math.floor(Number(journey.coins)));
        try { localStorage.setItem(STORAGE_COINS_KEY, String(this.coins)); } catch (_) {}
      }

      if (Array.isArray(journey.ownedCostumes)) {
        const freeIds = (Array.isArray(WARDROBE_ITEMS) ? WARDROBE_ITEMS : [])
          .filter((item) => item && item.price === 0)
          .map((item) => item.id);
        this.ownedCostumes = new Set(['col_pink', 'col_sky', 'col_mint', 'col_lemon', 'col_lavender', 'hat_none', 'outfit_none', 'eyes_classic', ...freeIds, ...journey.ownedCostumes]);
        try { localStorage.setItem(STORAGE_OWNED_COSTUMES_KEY, JSON.stringify(Array.from(this.ownedCostumes))); } catch (_) {}
      }

      if (journey.equippedCostume && typeof journey.equippedCostume === 'object') {
        this.equippedCostume = { ...DEFAULT_EQUIPPED, ...journey.equippedCostume };
        try { localStorage.setItem(STORAGE_EQUIPPED_COSTUME_KEY, JSON.stringify(this.equippedCostume)); } catch (_) {}
      }

      if (journey.adsRemoved) {
        this.adsRemoved = true;
        try { localStorage.setItem(STORAGE_ADS_REMOVED_KEY, '1'); } catch (_) {}
      }

      if (journey.nickname && !this.savedNickname) {
        this.savedNickname = onlineBoard ? onlineBoard.sanitizeName(journey.nickname) : String(journey.nickname).slice(0, 18);
        try { localStorage.setItem(STORAGE_NICKNAME_KEY, this.savedNickname); } catch (_) {}
      }

      if (journey.email) {
        this.savedRecoveryEmail = String(journey.email).trim().toLowerCase().slice(0, 120);
        try { localStorage.setItem('dont_touch_recovery_email_v1', this.savedRecoveryEmail); } catch (_) {}
      }

      if (journey.selectedMusic && typeof audio.setMusicTrack === 'function') {
        audio.setMusicTrack(journey.selectedMusic, false);
        this._syncMusicUI();
      }

      if (Array.isArray(journey.friends) && journey.friends.length) {
        this.versusFriends = Array.from(new Set([...(this.versusFriends || []), ...journey.friends])).slice(0, 20);
        this._saveVersusFriends(false);
      }

      if (Array.isArray(journey.history)) {
        this.history = journey.history.slice(0, MAX_HISTORY_ENTRIES);
        try { localStorage.setItem(STORAGE_HISTORY_KEY, JSON.stringify(this.history)); } catch (_) {}
      }

      this._syncStartBestUI();
      this._syncCoinUI();
      this._syncAdsRemovedUI();
      if (this.wardrobeOverlay && !this.wardrobeOverlay.classList.contains('hidden')) {
        this._renderWardrobeGrid();
      }
      this._syncCloudUI();
    }

    _syncCloudUI() {
      const loggedIn = Boolean(this.cloudSession && this.cloudSession.usernameKey);
      if (this.cloudSaveBtnStart) {
        this.cloudSaveBtnStart.classList.toggle('is-synced', loggedIn);
      }
      if (this.cloudDotStart) {
        this.cloudDotStart.classList.toggle('is-synced', loggedIn && !this.cloudSyncBusy);
        this.cloudDotStart.classList.toggle('is-syncing', this.cloudSyncBusy);
      }
      if (this.cloudLabelStart) {
        if (this.cloudSyncBusy && loggedIn) {
          this.cloudLabelStart.textContent = `@${this.cloudSession.displayName}…`;
        } else if (loggedIn) {
          this.cloudLabelStart.textContent = `@${this.cloudSession.displayName} · Synced`;
        } else {
          this.cloudLabelStart.textContent = 'Save';
        }
      }
      if (this.cloudSaveBtnGameOver) {
        this.cloudSaveBtnGameOver.classList.toggle('hidden', loggedIn);
      }
      if (this.cloudAuthView) this.cloudAuthView.classList.toggle('hidden', loggedIn);
      if (this.cloudAccountView) this.cloudAccountView.classList.toggle('hidden', !loggedIn);

      if (loggedIn) {
        const snap = this._buildJourneySnapshot();
        const isAdmin = this._isAdminUnlimitedCoins();
        if (this.cloudUserDisplay) {
          this.cloudUserDisplay.innerHTML = isAdmin
            ? `@${this._escapeHtml(this.cloudSession.displayName)} <span class="dev-coins-badge">DEV ∞</span>`
            : `@${this._escapeHtml(this.cloudSession.displayName)}`;
        }
        if (this.cloudLastSync) this.cloudLastSync.textContent = this._formatCloudTime(this.cloudSession.lastSyncAt);
        if (this.cloudStatBest) this.cloudStatBest.textContent = String(snap.bestScore);
        if (this.cloudStatLevel) this.cloudStatLevel.textContent = String(snap.maxLevelOverall);
        if (this.cloudStatCoins) this.cloudStatCoins.textContent = isAdmin ? '∞' : String(snap.coins);
        if (this.cloudStatLooks) this.cloudStatLooks.textContent = String(snap.ownedCostumes.length);
        if (this.cloudAccountEmailInput) this.cloudAccountEmailInput.value = this.savedRecoveryEmail || '';
      }
      if (this.cloudResetView && !this.cloudResetView.classList.contains('hidden')) {
        if (this.cloudAuthView) this.cloudAuthView.classList.add('hidden');
      }
    }

    openCloudSave() {
      if (!this.cloudSaveOverlay) return;
      this._setCloudStatus(this.cloudStatus, '', '');
      this._setCloudStatus(this.cloudAccountStatus, '', '');
      if (!this.cloudSession) {
        this._setCloudAuthMode(this.cloudAuthMode || 'signup');
      }
      this._syncCloudUI();
      this.cloudSaveOverlay.classList.remove('hidden');
    }

    closeCloudSave() {
      if (this.cloudSaveOverlay) this.cloudSaveOverlay.classList.add('hidden');
    }

    _loadRecoveryEmail() {
      try { return String(localStorage.getItem('dont_touch_recovery_email_v1') || '').trim().toLowerCase(); } catch (_) { return ''; }
    }

    _openCloudResetView() {
      if (this.cloudAuthView) this.cloudAuthView.classList.add('hidden');
      if (this.cloudAccountView) this.cloudAccountView.classList.add('hidden');
      if (this.cloudResetView) this.cloudResetView.classList.remove('hidden');
      if (this.cloudResetStep1) this.cloudResetStep1.classList.remove('hidden');
      if (this.cloudResetStep2) this.cloudResetStep2.classList.add('hidden');
      if (this.cloudResetUserInput && this.cloudUsernameInput) {
        this.cloudResetUserInput.value = this.cloudUsernameInput.value || '';
      }
      this._setCloudStatus(this.cloudResetStatus, '', '');
      this.cloudResetState = null;
    }

    async _requestPasswordResetCode() {
      if (!this.cloudSave) return;
      const email = this.cloudResetEmailInput ? this.cloudResetEmailInput.value : '';
      if (this.cloudSendCodeBtn) this.cloudSendCodeBtn.disabled = true;
      if (this.cloudSendCodeLabel) this.cloudSendCodeLabel.textContent = 'SENDING…';
      this._setCloudStatus(this.cloudResetStatus, 'Finding account & sending 6-digit code…', 'loading');
      try {
        const state = await this.cloudSave.requestPasswordReset(email);
        this.cloudResetState = state;
        if (this.cloudResetStep1) this.cloudResetStep1.classList.add('hidden');
        if (this.cloudResetStep2) this.cloudResetStep2.classList.remove('hidden');
        this._setCloudStatus(this.cloudResetStatus, `Code sent to ${state.email} for @${state.displayName}!`, 'ok');
      } catch (err) {
        this._setCloudStatus(this.cloudResetStatus, err && err.message ? err.message : 'Could not send reset code.', '');
      } finally {
        if (this.cloudSendCodeBtn) this.cloudSendCodeBtn.disabled = false;
        if (this.cloudSendCodeLabel) this.cloudSendCodeLabel.textContent = 'SEND RESET CODE';
      }
    }

    async _confirmPasswordReset() {
      if (!this.cloudSave || !this.cloudResetState) return;
      const code = this.cloudResetCodeInput ? this.cloudResetCodeInput.value : '';
      const newPassword = this.cloudResetNewPwInput ? this.cloudResetNewPwInput.value : '';
      if (this.cloudConfirmResetBtn) this.cloudConfirmResetBtn.disabled = true;
      if (this.cloudConfirmResetLabel) this.cloudConfirmResetLabel.textContent = 'RESETTING…';
      this._setCloudStatus(this.cloudResetStatus, 'Verifying code & updating password…', 'loading');
      try {
        const res = await this.cloudSave.completePasswordReset({
          usernameKey: this.cloudResetState.usernameKey,
          email: this.cloudResetState.email,
          code,
          token: this.cloudResetState.token,
          newPassword,
          localJourney: this._buildJourneySnapshot(),
        });
        this.cloudSession = res.session;
        this._applyJourneySnapshot(res.journey);
        if (this.cloudResetView) this.cloudResetView.classList.add('hidden');
        this._setCloudStatus(this.cloudAccountStatus, 'Password updated & logged in!', 'ok');
        this._syncCloudUI();
      } catch (err) {
        this._setCloudStatus(this.cloudResetStatus, err && err.message ? err.message : 'Reset failed.', '');
      } finally {
        if (this.cloudConfirmResetBtn) this.cloudConfirmResetBtn.disabled = false;
        if (this.cloudConfirmResetLabel) this.cloudConfirmResetLabel.textContent = 'RESET & LOG IN';
      }
    }

    _syncMusicUI() {
      const cur = typeof audio.getMusicTrack === 'function' ? audio.getMusicTrack() : 'auto';
      const tracks = typeof audio.getMusicTracks === 'function' ? audio.getMusicTracks() : [];
      const meta = tracks.find((t) => t.id === cur) || { id: 'auto', name: 'Auto' };
      if (this.musicLabelStart) {
        const shortName = meta.id === 'auto' ? 'Auto' : meta.id === 'off' ? 'Off' : meta.name.split(' ')[0];
        this.musicLabelStart.textContent = shortName;
      }
      if (this.musicTrackList) {
        this.musicTrackList.innerHTML = tracks.map((t) => `
          <button type="button" class="music-track-btn${t.id === cur ? ' is-active' : ''}" data-track="${t.id}">
            <span>${t.icon} ${this._escapeHtml(t.name)}</span>
            <span>${t.id === cur ? '✓' : '▶'}</span>
          </button>
        `).join('');
        this.musicTrackList.querySelectorAll('.music-track-btn').forEach((btn) => {
          btn.addEventListener('click', () => {
            const id = btn.getAttribute('data-track') || 'auto';
            if (typeof audio.setMusicTrack === 'function') {
              audio.setMusicTrack(id, true);
            }
            triggerHaptic('tap');
            this._syncMusicUI();
            this._scheduleCloudSync(800);
          });
        });
      }
    }

    openMusicPicker() {
      if (!this.musicOverlay) return;
      this._syncMusicUI();
      this.musicOverlay.classList.remove('hidden');
    }

    closeMusicPicker() {
      if (this.musicOverlay) this.musicOverlay.classList.add('hidden');
      // Keep the chosen soundtrack playing smoothly on Play Home!
      if (this.state === 'start' && !audio.isMuted() && typeof audio.getMusicTrack === 'function' && audio.getMusicTrack() !== 'off') {
        audio.unlock();
        if (!audio.musicPlaying) audio.startMusic(this.currentLevel || 0);
      }
    }

    _loadGoogleGsiScript() {
      if (window.google && window.google.accounts && (window.google.accounts.oauth2 || window.google.accounts.id)) {
        return Promise.resolve(true);
      }
      if (this._gsiLoadPromise) return this._gsiLoadPromise;
      this._gsiLoadPromise = new Promise((resolve) => {
        const existing = document.querySelector('script[src="https://accounts.google.com/gsi/client"]');
        if (existing) {
          existing.addEventListener('load', () => resolve(true), { once: true });
          existing.addEventListener('error', () => { this._gsiLoadPromise = null; resolve(false); }, { once: true });
          return;
        }
        const s = document.createElement('script');
        s.src = 'https://accounts.google.com/gsi/client';
        s.async = true;
        s.onload = () => resolve(true);
        s.onerror = () => { this._gsiLoadPromise = null; resolve(false); };
        document.head.appendChild(s);
      });
      return this._gsiLoadPromise;
    }

    async _startGoogleSignIn() {
      if (!this.cloudSave || this.cloudSyncBusy) return;
      triggerHaptic('tap');
      audio.playPop();

      // 1. Inside Google Play Android APK: use native Credential Manager Google Sign-In!
      if (window.AndroidBridge && typeof window.AndroidBridge.signInWithGoogle === 'function') {
        if (this.cloudGoogleBtn) this.cloudGoogleBtn.disabled = true;
        this._setCloudStatus(this.cloudStatus, 'Opening Google Sign-In…', 'loading');
        window.AndroidBridge.signInWithGoogle();
        return;
      }

      // 2. Web guard: Google OAuth never allows file:// origins
      if (window.location && window.location.protocol === 'file:') {
        this._setCloudStatus(
          this.cloudStatus,
          'Google Sign-In requires http://localhost or https:// (not file://).',
          ''
        );
        return;
      }

      const clientId = typeof this.cloudSave.getGoogleWebClientId === 'function'
        ? this.cloudSave.getGoogleWebClientId()
        : '';
      if (!clientId) {
        this._setCloudStatus(
          this.cloudStatus,
          'Google Sign-In needs your OAuth Web Client ID in src/cloudsave.js!',
          ''
        );
        return;
      }

      if (this.cloudGoogleBtn) this.cloudGoogleBtn.disabled = true;
      this._setCloudStatus(this.cloudStatus, 'Loading Google Sign-In…', 'loading');
      const ok = await this._loadGoogleGsiScript();
      if (!ok || !window.google || !window.google.accounts) {
        if (this.cloudGoogleBtn) this.cloudGoogleBtn.disabled = false;
        this._setCloudStatus(this.cloudStatus, 'Could not load Google Sign-In right now.', '');
        return;
      }

      const resetBtn = (msg) => {
        if (this.cloudGoogleBtn) this.cloudGoogleBtn.disabled = false;
        if (msg) this._setCloudStatus(this.cloudStatus, msg, '');
      };

      // 3. Preferred Web button flow: OAuth 2.0 Token Client popup (reliable on click, never suppressed by One Tap)
      if (window.google.accounts.oauth2 && typeof window.google.accounts.oauth2.initTokenClient === 'function') {
        try {
          const tokenClient = window.google.accounts.oauth2.initTokenClient({
            client_id: clientId,
            scope: 'openid email profile',
            error_callback: (err) => {
              const type = err && err.type ? String(err.type) : '';
              if (type === 'popup_closed') {
                resetBtn('Google sign-in popup closed.');
              } else if (type === 'popup_failed_to_open') {
                resetBtn('Popup blocked by browser — please allow popups and try again.');
              } else {
                resetBtn(`Google sign-in error (${type || 'unauthorized origin'}).`);
              }
            },
            callback: async (resp) => {
              if (!resp || !resp.access_token) {
                resetBtn(resp && resp.error ? `Google sign-in error: ${resp.error}` : 'Google sign-in canceled.');
                return;
              }
              this._setCloudStatus(this.cloudStatus, 'Fetching your Google account…', 'loading');
              try {
                const uRes = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
                  headers: { Authorization: `Bearer ${resp.access_token}` },
                });
                if (!uRes.ok) throw new Error('Could not read Google profile.');
                const profile = await uRes.json();
                await this._completeGoogleSignIn({
                  email: profile && profile.email ? profile.email : '',
                  name: profile && profile.name ? profile.name : '',
                });
              } catch (fetchErr) {
                resetBtn(fetchErr && fetchErr.message ? fetchErr.message : 'Google sign-in failed.');
              }
            },
          });
          this._setCloudStatus(this.cloudStatus, 'Opening Google popup…', 'loading');
          tokenClient.requestAccessToken({ prompt: 'select_account' });
          return;
        } catch (err) {
          resetBtn('Could not start Google Sign-In popup.');
          return;
        }
      }

      // 4. Fallback: Google One Tap if oauth2 client isn't available
      if (window.google.accounts.id) {
        try {
          window.google.accounts.id.initialize({
            client_id: clientId,
            callback: (resp) => {
              if (resp && resp.credential) {
                this._completeGoogleSignIn({ idToken: resp.credential });
              } else {
                resetBtn('Google sign-in canceled.');
              }
            },
          });
          window.google.accounts.id.prompt((notification) => {
            if (notification && (notification.isNotDisplayed() || notification.isSkippedMoment())) {
              resetBtn('Popup blocked or dismissed — try again or use manual login.');
            }
          });
        } catch (err) {
          resetBtn('Could not start Google Sign-In.');
        }
      } else {
        resetBtn('Google Sign-In is unavailable in this browser.');
      }
    }

    async _completeGoogleSignIn(profile) {
      if (!this.cloudSave || this.cloudSyncBusy) return;
      this.cloudSyncBusy = true;
      if (window.DT_Loader && typeof window.DT_Loader.show === 'function') {
        window.DT_Loader.show('Signing in with Google');
      }
      this._setCloudStatus(this.cloudStatus, 'Linking Google account & restoring progress…', 'loading');
      try {
        const res = await this.cloudSave.loginWithGoogleProfile({
          idToken: profile.idToken || '',
          email: profile.email || '',
          name: profile.name || '',
          localJourney: this._buildJourneySnapshot(),
        });
        this.cloudSession = res.session;
        if (profile.email) {
          this.savedRecoveryEmail = String(profile.email).trim().toLowerCase();
          try { localStorage.setItem('dont_touch_recovery_email_v1', this.savedRecoveryEmail); } catch (_) {}
        }
        this._applyJourneySnapshot(res.journey);
        triggerHaptic('bonus');
        audio.playNewBest();
        this._setCloudStatus(
          this.cloudAccountStatus,
          res.isNew ? 'Signed in with Google & saved!' : 'Welcome back! Google progress restored.',
          'ok'
        );
      } catch (err) {
        this._setCloudStatus(this.cloudStatus, err && err.message ? err.message : 'Google sign-in failed.', '');
      } finally {
        this.cloudSyncBusy = false;
        if (this.cloudGoogleBtn) this.cloudGoogleBtn.disabled = false;
        if (window.DT_Loader && typeof window.DT_Loader.hide === 'function') window.DT_Loader.hide();
        this._syncCloudUI();
      }
    }

    async _submitCloudAuth() {
      if (!this.cloudSave || this.cloudSyncBusy) return;
      const username = this.cloudUsernameInput ? this.cloudUsernameInput.value : '';
      const password = this.cloudPasswordInput ? this.cloudPasswordInput.value : '';
      this.cloudSyncBusy = true;
      if (this.cloudSubmitBtn) this.cloudSubmitBtn.disabled = true;
      this._setCloudStatus(
        this.cloudStatus,
        this.cloudAuthMode === 'signup' ? 'Creating account & saving journey…' : 'Checking login & restoring journey…',
        'loading'
      );
      if (window.DT_Loader && typeof window.DT_Loader.show === 'function') {
        window.DT_Loader.show(this.cloudAuthMode === 'signup' ? 'Saving Your Journey' : 'Loading Your Journey');
      }
      this._syncCloudUI();

      try {
        const localSnap = this._buildJourneySnapshot();
        const emailVal = this.cloudEmailInput ? this.cloudEmailInput.value : '';
        const res = this.cloudAuthMode === 'signup'
          ? await this.cloudSave.registerAccount(username, password, localSnap, emailVal)
          : await this.cloudSave.loginAccount(username, password, localSnap);
        this.cloudSession = res.session;
        this._applyJourneySnapshot(res.journey);
        if (this.cloudPasswordInput) this.cloudPasswordInput.value = '';
        triggerHaptic('bonus');
        audio.playPop();
        this._setCloudStatus(
          this.cloudAccountStatus,
          this.cloudAuthMode === 'signup' ? 'Account created & journey saved!' : 'Welcome back! Progress restored.',
          'ok'
        );
      } catch (err) {
        this._setCloudStatus(this.cloudStatus, err && err.message ? err.message : 'Could not connect.', '');
      } finally {
        if (window.DT_Loader && typeof window.DT_Loader.hide === 'function') window.DT_Loader.hide();
        this.cloudSyncBusy = false;
        if (this.cloudSubmitBtn) this.cloudSubmitBtn.disabled = false;
        this._syncCloudUI();
      }
    }

    _scheduleCloudSync(delayMs = 2500) {
      if (!this.cloudSave || !this.cloudSession) return;
      if (this.cloudSyncTimer) clearTimeout(this.cloudSyncTimer);
      this.cloudSyncTimer = setTimeout(() => {
        this.cloudSyncTimer = null;
        this._performCloudSync(false);
      }, delayMs);
    }

    async _performCloudSync(manual = false) {
      if (!this.cloudSave || !this.cloudSession || this.cloudSyncBusy) return;
      this.cloudSyncBusy = true;
      if (manual && this.cloudSyncNowBtn) this.cloudSyncNowBtn.disabled = true;
      if (manual && this.cloudSyncNowLabel) this.cloudSyncNowLabel.textContent = 'SYNCING…';
      this._syncCloudUI();

      try {
        const res = await this.cloudSave.syncAccount(this.cloudSession, this._buildJourneySnapshot());
        if (res && res.session) {
          this.cloudSession = res.session;
          this._applyJourneySnapshot(res.journey);
          if (manual) {
            this._setCloudStatus(this.cloudAccountStatus, 'Journey synced to Google Cloud!', 'ok');
          }
        }
      } catch (err) {
        if (manual) {
          this._setCloudStatus(this.cloudAccountStatus, err && err.message ? err.message : 'Sync failed.', '');
        }
      } finally {
        this.cloudSyncBusy = false;
        if (manual && this.cloudSyncNowBtn) this.cloudSyncNowBtn.disabled = false;
        if (manual && this.cloudSyncNowLabel) this.cloudSyncNowLabel.textContent = 'SYNC NOW';
        this._syncCloudUI();
      }
    }

    // ---- 4-Player Versus Multiplayer (Max 4 Players, Completed Worlds, Invites, PvP Clash, 1.5s Respawn) ----

    _loadVersusFriends() {
      try {
        const raw = localStorage.getItem('dont_touch_vs_friends_v1');
        const arr = raw ? JSON.parse(raw) : [];
        return Array.isArray(arr) ? arr.filter((u) => typeof u === 'string' && u.length >= 3).slice(0, 20) : [];
      } catch (_) {
        return [];
      }
    }

    _saveVersusFriends(syncCloud = true) {
      try {
        localStorage.setItem('dont_touch_vs_friends_v1', JSON.stringify((this.versusFriends || []).slice(0, 20)));
      } catch (_) {}
      if (syncCloud) this._scheduleCloudSync(2000);
    }

    _rememberVersusFriend(usernameKey) {
      const clean = this.versus ? this.versus.normalizeUser(usernameKey) : String(usernameKey || '').trim().toLowerCase();
      if (!clean || clean.length < 3) return;
      if (this.cloudSession && clean === this.cloudSession.usernameKey) return;
      const list = Array.isArray(this.versusFriends) ? this.versusFriends : [];
      this.versusFriends = [clean, ...list.filter((u) => u !== clean)].slice(0, 20);
      this._saveVersusFriends(true);
    }

    _myOrbColorHex() {
      const colItem = getWardrobeItem(this.equippedCostume && this.equippedCostume.color);
      return (colItem && colItem.mid) ? colItem.mid : '#ff9dbb';
    }

    _bindVersusEvents() {
      if (this.versusBtnStart) {
        this.versusBtnStart.addEventListener('click', () => {
          triggerHaptic('tap');
          audio.playPop();
          this.openVersus();
        });
      }
      if (this.closeVersusBtn) this.closeVersusBtn.addEventListener('click', () => this.closeVersus());
      if (this.vsDurationRow) {
        this.vsDurationRow.querySelectorAll('.vs-dur-btn').forEach((btn) => {
          btn.addEventListener('click', () => {
            triggerHaptic('tap');
            const sec = parseInt(btn.getAttribute('data-sec'), 10) || 60;
            this.versusDurationSec = Math.max(60, Math.min(120, sec));
            this.vsDurationRow.querySelectorAll('.vs-dur-btn').forEach((b) => b.classList.toggle('active', b === btn));
          });
        });
      }
      if (this.vsInviteSendBtn) {
        this.vsInviteSendBtn.addEventListener('click', () => this._sendVersusInvite());
      }
      if (this.vsInviteInput) {
        this.vsInviteInput.addEventListener('keydown', (e) => {
          if (e.key === 'Enter') {
            e.preventDefault();
            this._sendVersusInvite();
          }
        });
      }
      if (this.vsStartMatchBtn) {
        this.vsStartMatchBtn.addEventListener('click', () => this._hostStartVersusMatch());
      }
      if (this.vsBackWorldsBtn) {
        this.vsBackWorldsBtn.addEventListener('click', () => this._showVersusWorldPicker());
      }
      if (this.vsLeaveRoomBtn) {
        this.vsLeaveRoomBtn.addEventListener('click', () => this._leaveVersusRoom(true));
      }
      if (this.vsInviteAcceptBtn) {
        this.vsInviteAcceptBtn.addEventListener('click', () => this._acceptVersusInvite());
      }
      if (this.vsInviteDeclineBtn) {
        this.vsInviteDeclineBtn.addEventListener('click', () => this._declineVersusInvite());
      }
      if (this.vsRematchBtn) {
        this.vsRematchBtn.addEventListener('click', () => this._rematchVersus());
      }
      if (this.vsResultsHomeBtn) {
        this.vsResultsHomeBtn.addEventListener('click', () => this._exitVersusToHome());
      }
    }

    _startVersusInvitePolling() {
      if (this.versusInvitePollTimer) clearInterval(this.versusInvitePollTimer);
      this.versusInvitePollTimer = setInterval(async () => {
        // Poll on EVERY screen (Home, World Map, Story, Closet, Shop, Leaderboard, Pause, Game Over, & Solo Play)
        // Only suppress while inside an active Versus match!
        if (!this.versus || !this.cloudSession || this.versusMode) return;
        if (this.versusRoom && this.versusRoom.status === 'playing') return;
        try {
          const inv = await this.versus.fetchMyInvite(this.cloudSession.usernameKey);
          if (!inv || (this.versusRoom && this.versusRoom.roomId === inv.roomId)) {
            if (this.versusPendingInvite && (!inv || this.versusPendingInvite.roomId === inv.roomId)) {
              this.versusPendingInvite = null;
              if (this.versusInviteBanner) this.versusInviteBanner.classList.add('hidden');
            }
            return;
          }
          this.versusPendingInvite = inv;
          if (this.vsInviteTitle) this.vsInviteTitle.textContent = `⚔️ @${inv.hostName || inv.hostKey} invited you!`;
          if (this.vsInviteSub) this.vsInviteSub.textContent = `${inv.worldName || 'Pastel Sky'} · ${inv.durationSec}s Match`;
          if (this.versusInviteBanner) this.versusInviteBanner.classList.remove('hidden');
        } catch (_) {}
      }, 3500);
    }

    _closeAllForVersusJoin() {
      // Stop any running story narration / autoplay or solo match so the joiner lands cleanly in the lobby
      this._clearVersusAutoHome();
      if (typeof this._clearStoryAutoTimer === 'function') this._clearStoryAutoTimer();
      this.activeStory = null;
      if (this.state === 'playing' || this.state === 'paused' || this.state === 'hit' || this.state === 'gameover') {
        this.state = 'start';
        this.pointerActive = false;
        this.pointerId = null;
        this.dragStartPtr = null;
        this.dragStartOrb = null;
        this.orbExplosion = null;
      }
      if (this.hud) this.hud.classList.add('hidden');
      if (this.dragHint) this.dragHint.classList.add('hidden');
      [
        'levelSelectOverlay',
        'wardrobeOverlay',
        'coinShopOverlay',
        'storyLibraryOverlay',
        'storyOverlay',
        'pauseOverlay',
        'boardOverlay',
        'gameOverOverlay',
        'adOverlay',
        'rewardAdOverlay',
        'coffeeOverlay',
        'musicOverlay',
        'cloudSaveOverlay',
        'versusResultOverlay',
        'versusHud',
        'vsRespawnToast',
      ].forEach((id) => {
        const el = document.getElementById(id);
        if (el) el.classList.add('hidden');
      });
      if (this.startMoreMenu) this.startMoreMenu.classList.add('hidden');
      if (this.startOverlay) this.startOverlay.classList.remove('hidden');
    }

    _clearVersusAutoHome() {
      if (this.versusAutoHomeTimer) {
        clearInterval(this.versusAutoHomeTimer);
        this.versusAutoHomeTimer = null;
      }
      this.versusAutoHomeSec = 0;
    }

    _startVersusAutoHome(seconds = 10) {
      this._clearVersusAutoHome();
      this.versusAutoHomeSec = seconds;
      const paint = () => {
        if (this.vsResultsHomeLabel) this.vsResultsHomeLabel.textContent = `BACK HOME (${this.versusAutoHomeSec}s)`;
        if (this.vsAutoHomeNote) {
          this.vsAutoHomeNote.textContent = this.versusAutoHomeSec > 0
            ? `Returning home automatically in ${this.versusAutoHomeSec}s…`
            : 'Returning home…';
        }
      };
      paint();
      this.versusAutoHomeTimer = setInterval(() => {
        this.versusAutoHomeSec -= 1;
        if (this.versusAutoHomeSec <= 0) {
          this._clearVersusAutoHome();
          this._exitVersusToHome();
          return;
        }
        paint();
      }, 1000);
    }

    async _acceptVersusInvite() {
      const inv = this.versusPendingInvite;
      if (!inv || !this.versus || !this.cloudSession) return;
      if (this.versusInviteBanner) this.versusInviteBanner.classList.add('hidden');
      this.versusPendingInvite = null;
      triggerHaptic('bonus');
      audio.playPop();
      this._closeAllForVersusJoin();
      if (window.DT_Loader && typeof window.DT_Loader.show === 'function') {
        window.DT_Loader.show('Joining Versus Match');
      }
      try {
        await this.versus.respondInvite(this.cloudSession.usernameKey, inv, 'accepted');
        const room = await this.versus.joinRoom({
          roomId: inv.roomId,
          myKey: this.cloudSession.usernameKey,
          myName: this.cloudSession.displayName,
          colorHex: this._myOrbColorHex(),
        });
        this.versusRoom = room;
        this._rememberVersusFriend(inv.hostKey);
        if (this.versusOverlay) this.versusOverlay.classList.remove('hidden');
        this._showVersusLobby();
        this._startVersusLobbyPolling();
      } catch (err) {
        if (this.versusOverlay) this.versusOverlay.classList.remove('hidden');
        this._showVersusWorldPicker();
        this._setCloudStatus(this.vsStatus, err && err.message ? err.message : 'Could not join room.', '');
      } finally {
        if (window.DT_Loader && typeof window.DT_Loader.hide === 'function') window.DT_Loader.hide();
      }
    }

    async _declineVersusInvite() {
      const inv = this.versusPendingInvite;
      this.versusPendingInvite = null;
      if (this.versusInviteBanner) this.versusInviteBanner.classList.add('hidden');
      if (inv && this.versus && this.cloudSession) {
        await this.versus.respondInvite(this.cloudSession.usernameKey, inv, 'declined');
      }
    }

    openVersus() {
      if (!this.cloudSession) {
        this.openCloudSave();
        this._setCloudStatus(this.cloudStatus, 'Create a quick username first to play Versus!', 'loading');
        return;
      }
      if (!this.versusOverlay) return;
      this._setCloudStatus(this.vsStatus, '', '');
      this._setCloudStatus(this.vsLobbyStatus, '', '');
      if (this.versusRoom && this.versusRoom.status === 'lobby') {
        this._showVersusLobby();
        this._startVersusLobbyPolling();
      } else {
        this._showVersusWorldPicker();
      }
      this.versusOverlay.classList.remove('hidden');
    }

    closeVersus() {
      if (this.versusOverlay) this.versusOverlay.classList.add('hidden');
      if (this.versusLobbyPollTimer && !this.versusMode) {
        clearInterval(this.versusLobbyPollTimer);
        this.versusLobbyPollTimer = null;
      }
    }

    _showVersusWorldPicker() {
      if (this.versusWorldView) this.versusWorldView.classList.remove('hidden');
      if (this.versusLobbyView) this.versusLobbyView.classList.add('hidden');
      if (this.versusLobbyPollTimer) {
        clearInterval(this.versusLobbyPollTimer);
        this.versusLobbyPollTimer = null;
      }
      if (!this.vsWorldGrid) return;
      const list = Array.isArray(WORLDS) ? WORLDS : [getWorldByIndex(0)];
      this.vsWorldGrid.innerHTML = '';
      list.forEach((w) => {
        const done = this._isWorldCompleted(w);
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `vs-world-item${done ? '' : ' is-locked'}`;
        btn.innerHTML = `
          <canvas class="vs-world-planet" width="64" height="58" aria-hidden="true"></canvas>
          <span class="vs-world-name">${this._escapeHtml(w.shortName || w.name)}</span>
          <span class="vs-world-badge">${done ? '✓ Completed · Host' : `🔒 Beat Lv. ${w.maxLevel}`}</span>
        `;
        const pCanvas = btn.querySelector('.vs-world-planet');
        if (pCanvas && typeof drawWorldPlanet === 'function') {
          drawWorldPlanet(pCanvas.getContext('2d'), w, 32, 29, 17, w.index * 0.7, { locked: !done });
        }
        btn.addEventListener('click', () => {
          if (!done) {
            triggerHaptic('tap');
            this._setCloudStatus(this.vsStatus, `Finish ${w.name} (Lv. ${w.maxLevel}) first, or join a friend's invite!`, '');
            return;
          }
          this._hostCreateVersusRoom(w);
        });
        this.vsWorldGrid.appendChild(btn);
      });
    }

    async _hostCreateVersusRoom(world) {
      if (!this.versus || !this.cloudSession) return;
      triggerHaptic('tap');
      audio.playPop();
      this._setCloudStatus(this.vsStatus, `Creating ${world.name} room…`, 'loading');
      if (window.DT_Loader && typeof window.DT_Loader.show === 'function') {
        window.DT_Loader.show(`Creating ${world.name}`);
      }
      try {
        const room = await this.versus.createRoom({
          hostKey: this.cloudSession.usernameKey,
          hostName: this.cloudSession.displayName,
          world,
          durationSec: this.versusDurationSec || 60,
          colorHex: this._myOrbColorHex(),
        });
        this.versusRoom = room;
        this._setCloudStatus(this.vsStatus, '', '');
        this._showVersusLobby();
        this._startVersusLobbyPolling();
      } catch (err) {
        this._setCloudStatus(this.vsStatus, err && err.message ? err.message : 'Could not create room.', '');
      } finally {
        if (window.DT_Loader && typeof window.DT_Loader.hide === 'function') window.DT_Loader.hide();
      }
    }

    _showVersusLobby() {
      if (this.versusWorldView) this.versusWorldView.classList.add('hidden');
      if (this.versusLobbyView) this.versusLobbyView.classList.remove('hidden');
      this._renderVersusLobby();
    }

    _renderVersusLobby() {
      const r = this.versusRoom;
      if (!r) return;
      const w = getWorldByIndex(r.worldIndex);
      const isHost = this.cloudSession && r.hostKey === this.cloudSession.usernameKey;
      if (this.vsLobbyWorldLabel) this.vsLobbyWorldLabel.textContent = `${w.icon || '☁️'} ${r.worldName}`;
      if (this.vsLobbyTimeLabel) this.vsLobbyTimeLabel.textContent = r.durationSec === 120 ? '2 min' : `${r.durationSec}s`;
      if (this.vsPlayerCount) this.vsPlayerCount.textContent = String((r.memberKeys || []).length);

      if (this.vsPlayerList) {
        const rows = [];
        (r.memberKeys || []).forEach((k) => {
          const name = (r.memberNames && r.memberNames[k]) || k;
          const crown = k === r.hostKey ? '👑 ' : '';
          rows.push(`
            <div class="vs-player-row">
              <span class="vs-player-left"><span class="vs-chip-dot" style="background:${k === (this.cloudSession && this.cloudSession.usernameKey) ? this._myOrbColorHex() : '#8cd0ff'}"></span>${crown}@${this._escapeHtml(name)}</span>
              <span class="vs-player-tag" style="color:#1c7c54;">Joined</span>
            </div>
          `);
        });
        (r.invitedKeys || []).forEach((k) => {
          rows.push(`
            <div class="vs-player-row" style="opacity:0.7;">
              <span class="vs-player-left"><span class="vs-chip-dot" style="background:#d6cce6"></span>@${this._escapeHtml(k)}</span>
              <span class="vs-player-tag">Invited…</span>
            </div>
          `);
        });
        this.vsPlayerList.innerHTML = rows.join('');
      }

      if (this.vsInviteBox) this.vsInviteBox.classList.toggle('hidden', !isHost);
      if (this.vsBackWorldsBtn) this.vsBackWorldsBtn.classList.toggle('hidden', !isHost);
      if (this.vsStartMatchBtn) {
        this.vsStartMatchBtn.disabled = !isHost;
        if (this.vsStartMatchLabel) {
          this.vsStartMatchLabel.textContent = isHost ? 'START MATCH' : 'WAITING FOR HOST…';
        }
      }

      if (this.vsRecentFriends && isHost) {
        const friends = (this.versusFriends || []).filter((k) => !(r.memberKeys || []).includes(k));
        this.vsRecentFriends.innerHTML = '';
        friends.slice(0, 8).forEach((k) => {
          const chip = document.createElement('button');
          chip.type = 'button';
          chip.className = 'vs-friend-chip';
          chip.textContent = `+ @${k}`;
          chip.addEventListener('click', () => this._sendVersusInvite(k));
          this.vsRecentFriends.appendChild(chip);
        });
      }
    }

    async _sendVersusInvite(prefillUser) {
      if (!this.versus || !this.versusRoom || !this.cloudSession) return;
      const raw = typeof prefillUser === 'string' ? prefillUser : (this.vsInviteInput ? this.vsInviteInput.value : '');
      const targetKey = this.versus.normalizeUser(raw);
      if (targetKey.length < 3) {
        this._setCloudStatus(this.vsLobbyStatus, 'Enter a friend username (3+ chars).', '');
        return;
      }
      if (targetKey === this.cloudSession.usernameKey) {
        this._setCloudStatus(this.vsLobbyStatus, 'You are already in the room!', '');
        return;
      }
      if ((this.versusRoom.memberKeys || []).length >= 4) {
        this._setCloudStatus(this.vsLobbyStatus, 'Room is full (max 4 players).', '');
        return;
      }
      this._setCloudStatus(this.vsLobbyStatus, `Inviting @${targetKey}…`, 'loading');
      try {
        const found = await this.versus.userExists(targetKey);
        if (!found) {
          this._setCloudStatus(this.vsLobbyStatus, `@${targetKey} hasn't created a Cloud Save yet.`, '');
          return;
        }
        await this.versus.sendInvite({ targetKey, room: this.versusRoom });
        if (!this.versusRoom.invitedKeys.includes(targetKey)) {
          this.versusRoom.invitedKeys.push(targetKey);
        }
        this.versusRoom = await this.versus.writeRoom(this.versusRoom);
        this._rememberVersusFriend(targetKey);
        if (this.vsInviteInput) this.vsInviteInput.value = '';
        this._setCloudStatus(this.vsLobbyStatus, `Invited @${found.displayName}! Waiting to join…`, 'ok');
        this._renderVersusLobby();
      } catch (err) {
        this._setCloudStatus(this.vsLobbyStatus, err && err.message ? err.message : 'Invite failed.', '');
      }
    }

    _startVersusLobbyPolling() {
      if (this.versusLobbyPollTimer) clearInterval(this.versusLobbyPollTimer);
      this.versusLobbyPollTimer = setInterval(async () => {
        if (!this.versus || !this.versusRoom || this.versusMode) return;
        try {
          const fresh = await this.versus.fetchRoom(this.versusRoom.roomId);
          if (!fresh) return;
          this.versusRoom = fresh;
          this._renderVersusLobby();
          if (fresh.status === 'playing' && !this.versusMode) {
            this._beginVersusMatch(fresh);
          }
        } catch (_) {}
      }, 1500);
    }

    async _hostStartVersusMatch() {
      if (!this.versus || !this.versusRoom || !this.cloudSession) return;
      if (this.versusRoom.hostKey !== this.cloudSession.usernameKey) return;
      const now = Date.now();
      this.versusRoom.status = 'playing';
      this.versusRoom.startedAtMs = now;
      this.versusRoom.endsAtMs = now + (this.versusRoom.durationSec * 1000);
      if (window.DT_Loader && typeof window.DT_Loader.show === 'function') {
        window.DT_Loader.show('Starting Versus Match');
      }
      try {
        this.versusRoom = await this.versus.writeRoom(this.versusRoom);
        this._beginVersusMatch(this.versusRoom);
      } catch (err) {
        this._setCloudStatus(this.vsLobbyStatus, err && err.message ? err.message : 'Could not start match.', '');
      } finally {
        if (window.DT_Loader && typeof window.DT_Loader.hide === 'function') window.DT_Loader.hide();
      }
    }

    async _leaveVersusRoom(backToHome) {
      const r = this.versusRoom;
      this.versusRoom = null;
      if (this.versusLobbyPollTimer) {
        clearInterval(this.versusLobbyPollTimer);
        this.versusLobbyPollTimer = null;
      }
      if (r && this.versus && this.cloudSession) {
        await this.versus.leaveRoom(r.roomId, this.cloudSession.usernameKey);
      }
      if (backToHome) this.closeVersus();
    }

    _beginVersusMatch(room) {
      if (this.versusLobbyPollTimer) {
        clearInterval(this.versusLobbyPollTimer);
        this.versusLobbyPollTimer = null;
      }
      if (this.versusOverlay) this.versusOverlay.classList.add('hidden');
      if (this.versusResultOverlay) this.versusResultOverlay.classList.add('hidden');
      if (this.versusInviteBanner) this.versusInviteBanner.classList.add('hidden');

      this._clearVersusAutoHome();
      this.versusRoom = room;
      this.versusMode = true;
      this.versusMatchEnded = false;
      this.versusPlayersMap = {};
      this.versusRespawnTimer = 0;
      this.versusShieldTimer = 1.2;
      this.versusKos = 0;
      this.versusKnockVx = 0;
      this.versusKnockVy = 0;
      this.versusPushLockTimer = 0;
      this.versusLastPushedBy = null;
      this.versusPendingEvent = null;
      this.versusPendingEventTimer = 0;
      this.versusPendingEventSent = false;
      this.versusSeenPushIds = new Set();
      this.versusSeenKoIds = new Set();
      this.versusSyncAccum = 0;
      this.versusSyncInFlight = false;
      this.versusFlushWanted = false;
      this.versusLastHudKey = '';
      this.versusLastTimerSec = -1;
      this.versusLastRespawnTxt = '';

      // Switch visual arena world to match the hosted map (even if invited player hasn't unlocked it yet!)
      const w = getWorldByIndex(room.worldIndex);
      this.activeWorld = w;
      this.worldIndex = w.index;
      this._applyLevelEnvironment(0);

      this.startGame();
      this.hud.classList.add('hidden');
      if (this.versusHud) this.versusHud.classList.remove('hidden');
      if (this.vsRespawnToast) this.vsRespawnToast.classList.add('hidden');
      this._renderVersusHud();
      audio.playStart();
    }

    _stopVersusModeUI() {
      this._clearVersusAutoHome();
      this.versusMode = false;
      this.versusMatchEnded = false;
      this.versusFlushWanted = false;
      this.versusRespawnTimer = 0;
      this.versusShieldTimer = 0;
      if (this.versusHud) this.versusHud.classList.add('hidden');
      if (this.vsRespawnToast) this.vsRespawnToast.classList.add('hidden');
      if (this.versusResultOverlay) this.versusResultOverlay.classList.add('hidden');
    }

    _triggerVersusKo(hitOb) {
      if (this.versusRespawnTimer > 0 || this.versusShieldTimer > 0) return;
      this.versusRespawnTimer = 1.5;
      this.shakeMag = 10;
      this.versusKnockVx = 0;
      this.versusKnockVy = 0;
      this.versusPushLockTimer = 0;
      triggerHaptic('hit');
      audio.playHit();

      this.orbExplosion = {
        x: this.orb.x,
        y: this.orb.y,
        elapsed: 0,
        duration: 0.72,
        shards: Array.from({ length: 12 }, (_, i) => {
          const a = (i / 12) * Math.PI * 2;
          const spd = 110 + Math.random() * 140;
          return {
            x: this.orb.x,
            y: this.orb.y,
            vx: Math.cos(a) * spd,
            vy: Math.sin(a) * spd - 40,
            r: 5 + Math.random() * 5.5,
            color: i % 3 === 0 ? '#ff6f96' : i % 3 === 1 ? '#ffa6c2' : '#ffe3ed',
          };
        }),
      };

      if (hitOb) hitOb.expr = 'caught';

      // Credit +10 KO bonus to the rival who pushed us within the last 2.4s!
      const pusher = this.versusLastPushedBy;
      this.versusLastPushedBy = null;
      if (pusher && Date.now() - pusher.ts <= 2400 && pusher.key !== (this.cloudSession && this.cloudSession.usernameKey)) {
        this.versusPendingEvent = {
          type: 'ko',
          id: `${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          toKey: pusher.key,
          byName: this.cloudSession ? this.cloudSession.displayName : 'Rival',
        };
        this.versusPendingEventTimer = 1.6;
        this.versusPendingEventSent = false;
        this._tickVersusNetwork(true);
        if (this.vsRespawnTitle) this.vsRespawnTitle.textContent = `KO'D BY @${pusher.name}!`;
      } else if (this.vsRespawnTitle) {
        this.vsRespawnTitle.textContent = 'BONKED!';
      }

      if (this.vsRespawnToast) this.vsRespawnToast.classList.remove('hidden');
      if (this.vsRespawnSub) this.vsRespawnSub.textContent = 'Respawning in 1.5s…';
      this.pointerActive = false;
      this.pointerId = null;
      this.dragStartPtr = null;
      this.dragStartOrb = null;
    }

    _updateVersusPlaying(dt) {
      if (!this.versusRoom) return;
      const now = Date.now();
      const leftMs = Math.max(0, (this.versusRoom.endsAtMs || (now + 60000)) - now);
      if (leftMs <= 0) {
        this._finishVersusMatch();
        return;
      }

      if (this.versusPendingEventTimer > 0) {
        this.versusPendingEventTimer -= dt;
        // Only clear an event once it has actually been written to Firestore at least once
        if (this.versusPendingEventTimer <= 0 && this.versusPendingEventSent) {
          this.versusPendingEvent = null;
        }
      }

      if (this.versusRespawnTimer > 0) {
        this.versusRespawnTimer = Math.max(0, this.versusRespawnTimer - dt);
        if (this.vsRespawnSub) {
          const txt = `Respawning in ${this.versusRespawnTimer.toFixed(1)}s…`;
          if (txt !== this.versusLastRespawnTxt) {
            this.versusLastRespawnTxt = txt;
            this.vsRespawnSub.textContent = txt;
          }
        }
        if (this.versusRespawnTimer <= 0) {
          // Respawn safely with 1.4s shield!
          this.orb.x = LOGICAL_W * 0.5;
          this.orb.y = this.logicalH - 135;
          this.orb.targetX = this.orb.x;
          this.orb.targetY = this.orb.y;
          this.orb.trail = [];
          this.orb.shocked = false;
          this.orbExplosion = null;
          this.versusShieldTimer = 1.4;
          this.versusLastRespawnTxt = '';
          if (this.vsRespawnToast) this.vsRespawnToast.classList.add('hidden');
          this.novaRings.push({ x: this.orb.x, y: this.orb.y, r: 12, maxR: 88, life: 0.38, maxLife: 0.38, color: '#7cc4fa' });
        }
      } else {
        if (this.versusShieldTimer > 0) this.versusShieldTimer = Math.max(0, this.versusShieldTimer - dt);
        if (this.versusPushLockTimer > 0) this.versusPushLockTimer = Math.max(0, this.versusPushLockTimer - dt);

        // Apply strong, unmistakable knockback shove from rival clash (~100-140px slide!)
        if (Math.abs(this.versusKnockVx) > 3 || Math.abs(this.versusKnockVy) > 3) {
          const nextX = this.orb.x + this.versusKnockVx * dt;
          const nextY = this.orb.y + this.versusKnockVy * dt;
          const minX = WALL_PAD + ORB_RADIUS;
          const maxX = LOGICAL_W - WALL_PAD - ORB_RADIUS;
          const minY = 96 + ORB_RADIUS;
          const maxY = Math.max(minY + 40, this.logicalH - 28 - ORB_RADIUS);

          // Hard wall slam after rival push => KO!
          if ((nextX <= minX || nextX >= maxX) && Math.abs(this.versusKnockVx) > 155 && this.versusLastPushedBy && Date.now() - this.versusLastPushedBy.ts <= 2000) {
            this.orb.x = clamp(nextX, minX, maxX);
            this.orb.y = clamp(nextY, minY, maxY);
            this._triggerVersusKo(null);
            return;
          }
          this.orb.x = clamp(nextX, minX, maxX);
          this.orb.y = clamp(nextY, minY, maxY);
          this.orb.targetX = this.orb.x;
          this.orb.targetY = this.orb.y;
          // Sync drag anchor so the player's finger doesn't snap Pip right back!
          if (this.dragStartOrb && this.versusPushLockTimer > 0) {
            this.dragStartOrb.x = this.orb.x;
            this.dragStartOrb.y = this.orb.y;
            if (this.lastDragPtr) {
              this.dragStartPtr = { x: this.lastDragPtr.x, y: this.lastDragPtr.y };
            }
          }
          // Whoosh trail sparkles during a big shove
          if (Math.hypot(this.versusKnockVx, this.versusKnockVy) > 140 && Math.random() < 0.65) {
            this.particles.push({
              x: this.orb.x + (Math.random() - 0.5) * 14,
              y: this.orb.y + (Math.random() - 0.5) * 14,
              vx: -this.versusKnockVx * 0.14 + (Math.random() - 0.5) * 28,
              vy: -this.versusKnockVy * 0.14 + (Math.random() - 0.5) * 28,
              r: 3 + Math.random() * 3.5,
              life: 0.28,
              maxLife: 0.28,
              color: '#ffe38f',
            });
          }
          const decay = Math.exp(-3.4 * dt);
          this.versusKnockVx *= decay;
          this.versusKnockVy *= decay;
        }
      }

      // Smoothly interpolate rival orb positions every frame + instant predicted knockback bounce!
      const myKey = this.cloudSession ? this.cloudSession.usernameKey : '';
      const lerpAlpha = 1 - Math.exp(-13 * dt);
      const minXRv = WALL_PAD + ORB_RADIUS;
      const maxXRv = LOGICAL_W - WALL_PAD - ORB_RADIUS;
      const minYRv = 96 + ORB_RADIUS;
      const maxYRv = Math.max(minYRv + 40, this.logicalH - 28 - ORB_RADIUS);
      const rivals = Object.values(this.versusPlayersMap);
      for (let i = 0; i < rivals.length; i += 1) {
        const rv = rivals[i];
        if (!rv || rv.usernameKey === myKey) continue;
        if (typeof rv.renderX !== 'number') {
          rv.renderX = rv.x;
          rv.renderY = rv.y;
        } else if (rv.knockLockTimer > 0) {
          // Local instant bounce prediction so host & joiner see rivals fly apart with 0ms delay!
          rv.knockLockTimer = Math.max(0, rv.knockLockTimer - dt);
          rv.renderX = clamp(rv.renderX + (rv.knockVx || 0) * dt, minXRv, maxXRv);
          rv.renderY = clamp(rv.renderY + (rv.knockVy || 0) * dt, minYRv, maxYRv);
          const kDecay = Math.exp(-3.4 * dt);
          rv.knockVx = (rv.knockVx || 0) * kDecay;
          rv.knockVy = (rv.knockVy || 0) * kDecay;
          if (Math.hypot(rv.knockVx, rv.knockVy) > 120 && Math.random() < 0.45) {
            this.particles.push({
              x: rv.renderX + (Math.random() - 0.5) * 12,
              y: rv.renderY + (Math.random() - 0.5) * 12,
              vx: -rv.knockVx * 0.14,
              vy: -rv.knockVy * 0.14,
              r: 2.5 + Math.random() * 2.5,
              life: 0.24,
              maxLife: 0.24,
              color: '#ffe38f',
            });
          }
        } else {
          rv.renderX += (rv.x - rv.renderX) * lerpAlpha;
          rv.renderY += (rv.y - rv.renderY) * lerpAlpha;
        }
      }

      // PvP Clash check against smoothly-interpolated live rival orbs!
      if (this.versusRespawnTimer <= 0 && now - this.versusLastClashAt > 340) {
        for (let i = 0; i < rivals.length; i += 1) {
          const rv = rivals[i];
          if (!rv || rv.usernameKey === myKey || rv.respawnMs > 0) continue;
          const rx = typeof rv.renderX === 'number' ? rv.renderX : rv.x;
          const ry = typeof rv.renderY === 'number' ? rv.renderY : rv.y;
          const dx = this.orb.x - rx;
          const dy = this.orb.y - ry;
          const dist = Math.hypot(dx, dy);
          const hitDist = ORB_RADIUS * 2 + 6;
          if (dist > 0.1 && dist < hitDist) {
            const nx = dx / dist;
            const ny = dy / dist;
            this.versusLastClashAt = now;
            // Big tactile bounce for yourself + instant predicted bounce on rival + immediate network flush!
            this.versusKnockVx += nx * 390;
            this.versusKnockVy += ny * 240;
            this.versusPushLockTimer = 0.24;
            this.versusLastPushedBy = { key: rv.usernameKey, name: rv.displayName, ts: now };
            // Immediately animate rival bouncing away locally (fixes host/master bounce delay!)
            rv.knockVx = -nx * 560;
            rv.knockVy = -ny * 320;
            rv.knockLockTimer = 0.48;
            this.shakeMag = 8;
            audio.playPop();
            triggerHaptic('bonus');
            this.novaRings.push({ x: (this.orb.x + rx) / 2, y: (this.orb.y + ry) / 2, r: 8, maxR: 68, life: 0.3, maxLife: 0.3, color: '#ffcf5c' });
            this.floatingTexts.push({ x: clamp(this.orb.x, 60, LOGICAL_W - 60), y: this.orb.y - 34, text: 'BONK!', life: 0.65, maxLife: 0.65, color: '#e04d78' });
            this.versusPendingEvent = {
              type: 'push',
              id: `${now}_${Math.random().toString(36).slice(2, 6)}`,
              toKey: rv.usernameKey,
              dvx: -nx * 560,
              dvy: -ny * 320,
              byKey: myKey,
              byName: this.cloudSession ? this.cloudSession.displayName : 'Rival',
            };
            this.versusPendingEventTimer = 0.95;
            this.versusPendingEventSent = false;
            this._tickVersusNetwork(true);
            break;
          }
        }
      }

      // Snappy Firestore live sync (~180ms, parallel read/write with timeout + immediate flush on clash!)
      this.versusSyncAccum += dt;
      if (this.versusSyncAccum >= 0.18 && !this.versusSyncInFlight) {
        this.versusSyncAccum = 0;
        this._tickVersusNetwork(false);
      }

      this._renderVersusHud();
    }

    async _tickVersusNetwork(forceFlush) {
      if (!this.versus || !this.versusRoom || !this.cloudSession || this.versusMatchEnded) return;
      if (this.versusSyncInFlight) {
        if (forceFlush) this.versusFlushWanted = true;
        return;
      }
      this.versusSyncInFlight = true;
      this.versusSyncAccum = 0;
      const myKey = this.cloudSession.usernameKey;
      const sentEvent = this.versusPendingEvent;
      try {
        const writeTask = this.versus.writePlayerState({
          roomId: this.versusRoom.roomId,
          usernameKey: myKey,
          displayName: this.cloudSession.displayName,
          colorHex: this._myOrbColorHex(),
          x: this.orb.x,
          y: this.orb.y,
          vx: this.versusKnockVx,
          vy: this.versusKnockVy,
          score: this.totalScore,
          kos: this.versusKos,
          respawnMs: Math.round(this.versusRespawnTimer * 1000),
          shieldMs: Math.round(this.versusShieldTimer * 1000),
          pushEvent: sentEvent,
        });
        const readTask = this.versus.fetchPlayers(this.versusRoom.roomId, this.versusRoom.memberKeys, myKey);

        const [writeRes, playersRes] = await Promise.allSettled([writeTask, readTask]);
        if (writeRes.status === 'fulfilled' && sentEvent && this.versusPendingEvent && this.versusPendingEvent.id === sentEvent.id) {
          this.versusPendingEventSent = true;
        }
        if (this.versusMatchEnded || !this.versusMode) return;
        if (playersRes.status === 'fulfilled' && Array.isArray(playersRes.value)) {
          const players = playersRes.value;
          const prevMap = this.versusPlayersMap || {};
          const nextMap = {};
          players.forEach((p) => {
            const old = prevMap[p.usernameKey];
            p.renderX = old && typeof old.renderX === 'number' ? old.renderX : p.x;
            p.renderY = old && typeof old.renderY === 'number' ? old.renderY : p.y;
            // Preserve active local clash bounce prediction so stale in-flight packets never snap rival backward!
            if (old && old.knockLockTimer > 0) {
              p.knockLockTimer = old.knockLockTimer;
              p.knockVx = old.knockVx;
              p.knockVy = old.knockVy;
            }
            nextMap[p.usernameKey] = p;
            if (p.usernameKey === myKey) return;
            const ev = p.pushEvent;
            if (!ev || !ev.id || ev.toKey !== myKey) return;
            if (ev.type === 'push' && !this.versusSeenPushIds.has(ev.id)) {
              this.versusSeenPushIds.add(ev.id);
              if (this.versusRespawnTimer <= 0 && this.versusShieldTimer <= 0) {
                this.versusKnockVx = (this.versusKnockVx * 0.25) + (Number(ev.dvx) || 0);
                this.versusKnockVy = (this.versusKnockVy * 0.25) + (Number(ev.dvy) || 0);
                this.versusPushLockTimer = 0.28;
                this.versusLastPushedBy = { key: ev.byKey || p.usernameKey, name: ev.byName || p.displayName, ts: Date.now() };
                this.shakeMag = 9;
                audio.playPop();
                triggerHaptic('hit');
                this.novaRings.push({ x: this.orb.x, y: this.orb.y, r: 10, maxR: 68, life: 0.3, maxLife: 0.3, color: '#ff8ea9' });
                this.floatingTexts.push({ x: clamp(this.orb.x, 60, LOGICAL_W - 60), y: this.orb.y - 34, text: 'PUSHED!', life: 0.72, maxLife: 0.72, color: '#e04d78' });
                this.versusFlushWanted = true;
              }
            } else if (ev.type === 'ko' && !this.versusSeenKoIds.has(ev.id)) {
              this.versusSeenKoIds.add(ev.id);
              this.versusKos += 1;
              this.bonusScore += 10;
              this.totalScore = this.timeScore + this.bonusScore;
              audio.playPowerUp();
              triggerHaptic('bonus');
              this.floatingTexts.push({ x: clamp(this.orb.x, 60, LOGICAL_W - 60), y: this.orb.y - 46, text: `KO @${ev.byName}! +10`, life: 1.1, maxLife: 1.1, color: '#ff9c2a' });
            }
          });
          this.versusPlayersMap = nextMap;
        }
      } catch (_) {}
      finally {
        this.versusSyncInFlight = false;
        if (this.versusFlushWanted && this.versusMode && !this.versusMatchEnded) {
          this.versusFlushWanted = false;
          this._tickVersusNetwork(false);
        }
      }
    }

    _renderVersusHud() {
      if (!this.versusRoom) return;
      const leftSec = Math.max(0, Math.ceil(((this.versusRoom.endsAtMs || Date.now()) - Date.now()) / 1000));
      if (leftSec !== this.versusLastTimerSec) {
        this.versusLastTimerSec = leftSec;
        const mm = Math.floor(leftSec / 60);
        const ss = String(leftSec % 60).padStart(2, '0');
        if (this.vsHudTimer) {
          this.vsHudTimer.textContent = `${mm}:${ss}`;
          this.vsHudTimer.classList.toggle('is-urgent', leftSec <= 10);
        }
      }
      if (!this.vsHudScores) return;
      const myKey = this.cloudSession ? this.cloudSession.usernameKey : '';
      const list = (this.versusRoom.memberKeys || []).map((k) => {
        if (k === myKey) {
          return {
            key: k,
            name: this.cloudSession.displayName,
            color: this._myOrbColorHex(),
            score: this.totalScore,
            ko: this.versusRespawnTimer > 0,
            isMe: true,
          };
        }
        const rv = this.versusPlayersMap[k];
        return {
          key: k,
          name: (rv && rv.displayName) || (this.versusRoom.memberNames && this.versusRoom.memberNames[k]) || k,
          color: (rv && rv.colorHex) || '#8cd0ff',
          score: (rv && rv.score) || 0,
          ko: Boolean(rv && rv.respawnMs > 0),
          isMe: false,
        };
      }).sort((a, b) => b.score - a.score);

      // Dirty-check so we NEVER rebuild DOM every 16ms frame (fixes mobile/desktop lag!)
      const sig = list.map((p) => `${p.key}:${p.score}:${p.ko ? 1 : 0}:${p.color}`).join('|');
      if (sig === this.versusLastHudKey) return;
      this.versusLastHudKey = sig;

      this.vsHudScores.innerHTML = list.map((p) => `
        <div class="vs-score-chip${p.isMe ? ' is-me' : ''}${p.ko ? ' is-ko' : ''}">
          <span class="vs-chip-dot" style="background:${p.color}"></span>
          <span>${this._escapeHtml(p.name)}</span>
          <span class="vs-chip-score">${p.ko ? 'KO' : p.score}</span>
        </div>
      `).join('');
    }

    _renderVersusRivals(ctx) {
      const myKey = this.cloudSession ? this.cloudSession.usernameKey : '';
      const rivals = Object.values(this.versusPlayersMap);
      for (let i = 0; i < rivals.length; i += 1) {
        const rv = rivals[i];
        if (!rv || rv.usernameKey === myKey) continue;
        const rx = typeof rv.renderX === 'number' ? rv.renderX : rv.x;
        const ry = typeof rv.renderY === 'number' ? rv.renderY : rv.y;
        ctx.save();
        try {
          ctx.translate(rx, ry);
          const isKo = rv.respawnMs > 0;
          if (isKo) ctx.globalAlpha = 0.28;

          // Soft glowing rival aura
          const grad = ctx.createRadialGradient(-ORB_RADIUS * 0.3, -ORB_RADIUS * 0.35, 3, 0, 0, ORB_RADIUS);
          grad.addColorStop(0, '#ffffff');
          grad.addColorStop(0.55, rv.colorHex || '#8cd0ff');
          grad.addColorStop(1, rv.colorHex || '#5fa8f0');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(0, 0, ORB_RADIUS, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = 'rgba(255,255,255,0.9)';
          ctx.lineWidth = 2.5;
          ctx.stroke();

          // Cute rival eyes
          ctx.fillStyle = '#332445';
          ctx.beginPath();
          ctx.arc(-6, -2, 2.5, 0, Math.PI * 2);
          ctx.arc(6, -2, 2.5, 0, Math.PI * 2);
          ctx.fill();

          if (rv.shieldMs > 0) {
            ctx.strokeStyle = 'rgba(124, 196, 250, 0.85)';
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.arc(0, 0, ORB_RADIUS + 7, 0, Math.PI * 2);
            ctx.stroke();
          }

          // Crisp username pill above rival orb (safe fallback for WebViews without ctx.roundRect!)
          ctx.globalAlpha = 0.94;
          const label = `@${rv.displayName}`;
          ctx.font = '700 11px Fredoka, sans-serif';
          const tw = ctx.measureText(label).width;
          const pw = tw + 12;
          const ph = 18;
          const px = -pw / 2;
          const py = -ORB_RADIUS - 26;
          ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
          ctx.beginPath();
          if (typeof ctx.roundRect === 'function') {
            ctx.roundRect(px, py, pw, ph, 9);
          } else {
            const rr = 9;
            ctx.moveTo(px + rr, py);
            ctx.lineTo(px + pw - rr, py);
            ctx.quadraticCurveTo(px + pw, py, px + pw, py + rr);
            ctx.lineTo(px + pw, py + ph - rr);
            ctx.quadraticCurveTo(px + pw, py + ph, px + pw - rr, py + ph);
            ctx.lineTo(px + rr, py + ph);
            ctx.quadraticCurveTo(px, py + ph, px, py + ph - rr);
            ctx.lineTo(px, py + rr);
            ctx.quadraticCurveTo(px, py, px + rr, py);
          }
          ctx.fill();
          ctx.fillStyle = '#493b5c';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(label, 0, -ORB_RADIUS - 17);
        } finally {
          ctx.restore();
        }
      }
    }

    _renderVersusStandings(myKey) {
      const standings = (this.versusRoom ? this.versusRoom.memberKeys : [myKey]).map((k) => {
        if (k === myKey) {
          return { key: k, name: this.cloudSession ? this.cloudSession.displayName : 'You', color: this._myOrbColorHex(), score: this.totalScore, kos: this.versusKos };
        }
        const rv = this.versusPlayersMap[k];
        return {
          key: k,
          name: (rv && rv.displayName) || (this.versusRoom && this.versusRoom.memberNames && this.versusRoom.memberNames[k]) || k,
          color: (rv && rv.colorHex) || '#8cd0ff',
          score: (rv && rv.score) || 0,
          kos: (rv && rv.kos) || 0,
        };
      }).sort((a, b) => b.score - a.score || b.kos - a.kos);

      const winner = standings[0];
      if (winner && this.vsResultTitle) this.vsResultTitle.textContent = `👑 @${winner.name} Wins!`;
      if (this.vsResultSub) this.vsResultSub.textContent = `${this.versusRoom ? this.versusRoom.worldName : 'Match'} · Final Standings`;
      if (this.vsRankingList) {
        const medals = ['🥇', '🥈', '🥉', '4️⃣'];
        this.vsRankingList.innerHTML = standings.map((p, i) => `
          <div class="vs-rank-row${i === 0 ? ' is-winner' : ''}">
            <span class="vs-player-left"><span>${medals[i] || (i + 1)}</span><span class="vs-chip-dot" style="background:${p.color}"></span>@${this._escapeHtml(p.name)}</span>
            <span>${p.score} pts · ${p.kos} KO</span>
          </div>
        `).join('');
      }
    }

    _finishVersusMatch() {
      if (this.versusMatchEnded) return;
      this.versusMatchEnded = true;
      this.versusFinishEpoch = (this.versusFinishEpoch || 0) + 1;
      const finishEpoch = this.versusFinishEpoch;
      const roomSnapshot = this.versusRoom ? { ...this.versusRoom } : null;
      const myKey = this.cloudSession ? this.cloudSession.usernameKey : '';

      // Immediately release gameplay & input state so host AND joiner NEVER lag or freeze on finish!
      this.versusMode = false;
      this.versusFlushWanted = false;
      this.versusSyncInFlight = false;
      this.versusPendingEvent = null;
      this.versusPendingEventSent = false;
      this.versusRespawnTimer = 0;
      this.versusShieldTimer = 0;
      this.versusKnockVx = 0;
      this.versusKnockVy = 0;
      this.versusPushLockTimer = 0;
      this.pointerActive = false;
      this.pointerId = null;
      this.dragStartPtr = null;
      this.dragStartOrb = null;
      this.orbExplosion = null;
      this.state = 'gameover';

      if (this.vsRespawnToast) this.vsRespawnToast.classList.add('hidden');
      if (this.versusHud) this.versusHud.classList.add('hidden');
      audio.playNewBest();

      // Show Results overlay INSTANTLY (0ms wait) + start 10s auto-return countdown to Home!
      this._renderVersusStandings(myKey);
      if (this.versusResultOverlay) this.versusResultOverlay.classList.remove('hidden');
      this._startVersusAutoHome(10);

      // Refresh final scores & reset room status in the background (never blocks UI!)
      if (this.versus && roomSnapshot && this.cloudSession) {
        const writeFinal = this.versus.writePlayerState({
          roomId: roomSnapshot.roomId,
          usernameKey: myKey,
          displayName: this.cloudSession.displayName,
          colorHex: this._myOrbColorHex(),
          x: this.orb.x,
          y: this.orb.y,
          vx: 0,
          vy: 0,
          score: this.totalScore,
          kos: this.versusKos,
          respawnMs: 0,
          shieldMs: 0,
          pushEvent: null,
        });
        const fetchFinal = this.versus.fetchPlayers(roomSnapshot.roomId, roomSnapshot.memberKeys, myKey);
        Promise.allSettled([writeFinal, fetchFinal]).then(([, latestRes]) => {
          if (this.versusFinishEpoch !== finishEpoch || !this.versusMatchEnded) return;
          if (latestRes.status === 'fulfilled' && Array.isArray(latestRes.value)) {
            latestRes.value.forEach((p) => { this.versusPlayersMap[p.usernameKey] = p; });
            this._renderVersusStandings(myKey);
          }
        }).catch(() => {});

        if (roomSnapshot.hostKey === myKey) {
          roomSnapshot.status = 'lobby';
          roomSnapshot.startedAtMs = 0;
          roomSnapshot.endsAtMs = 0;
          this.versusRoom = roomSnapshot;
          this.versus.writeRoom(roomSnapshot).catch(() => {});
        }
      }
    }

    _rematchVersus() {
      this._clearVersusAutoHome();
      if (this.versusResultOverlay) this.versusResultOverlay.classList.add('hidden');
      this.versusMode = false;
      this.versusMatchEnded = false;
      if (this.versusRoom) {
        this.versusRoom.status = 'lobby';
        this.openVersus();
      } else {
        this.goToMenu();
      }
    }

    _exitVersusToHome() {
      this._stopVersusModeUI();
      this._leaveVersusRoom(false);
      this.goToMenu();
    }

    _syncAdsRemovedUI() {
      document.body.classList.toggle('ads-removed', this.adsRemoved);
      // Re-measure arena canvas since hiding mobile web bottom banner expands vertical play height!
      requestAnimationFrame(() => this._handleResize());
      if (this.coffeeBtnStart) {
        this.coffeeBtnStart.classList.toggle('is-owned', this.adsRemoved);
        this.coffeeLabelStart.textContent = this.adsRemoved ? 'Ad-Free ♥' : 'No Ads';
      }
      if (this.coffeeBtnGameOver) {
        this.coffeeBtnGameOver.classList.toggle('is-owned', this.adsRemoved);
        this.coffeeLabelGameOver.textContent = this.adsRemoved ? 'Ad-Free ♥' : `No Ads · ${this.coffeePriceText}`;
      }
      if (this.coffeeBtnAd) {
        this.coffeeBtnAd.classList.toggle('hidden', this.adsRemoved);
        const adSpan = this.coffeeBtnAd.querySelector('span:last-child');
        if (adSpan) adSpan.textContent = `Remove Ads Forever · ${this.coffeePriceText}`;
      }
      if (this.continueBtn && !this.continueUsed) {
        this.continueIcon.textContent = this.adsRemoved ? '♥' : '▶';
        this.continueLabel.textContent = this.adsRemoved ? 'Continue' : 'Watch Ad';
      }
    }

    openCoffeeModal() {
      if (this.adsRemoved) {
        this.coffeeModalTitle.textContent = 'Thank You! ♥';
        this.coffeeModalDesc.innerHTML = 'You already unlocked <strong>ad-free play forever</strong>. Enjoy <strong>Don\'t Touch</strong>!';
        this.buyCoffeeConfirmBtn.classList.add('hidden');
      } else {
        this.coffeeModalTitle.textContent = 'Buy a Coffee';
        this.coffeeModalDesc.innerHTML = 'Support the indie maker &amp; enjoy <strong>Don\'t Touch</strong> completely <strong>ad-free forever</strong>!';
        this.buyCoffeeConfirmBtn.classList.remove('hidden');
        this.buyCoffeeConfirmLabel.textContent = `SUPPORT · ${this.coffeePriceText}`;
      }
      this.coffeeOverlay.classList.remove('hidden');
    }

    closeCoffeeModal() {
      this.coffeeOverlay.classList.add('hidden');
    }

    purchaseCoffee() {
      // 1. Inside Android app: always use Google Play Billing (remove_ads_coffee)
      try {
        if (window.AndroidBridge && typeof window.AndroidBridge.purchaseRemoveAds === 'function') {
          const handled = window.AndroidBridge.purchaseRemoveAds();
          if (handled) return; // Native Play Billing callback will invoke __dontTouchSetAdsRemoved(true)
        }
      } catch (_) {}

      // 2. On Website: redirect to Stripe Payment Link (prod_Vrwfhm9pR6oVL6 / price_1UqCmUDNth5LolmHLXqHUF3H)
      const link = String((window.DT_STRIPE_PAYMENT_LINK || STRIPE_CONFIG.paymentLinkUrl) || '').trim();
      if (link && /^https:\/\/(buy|checkout)\.stripe\.com\//i.test(link)) {
        window.location.href = link;
        return;
      }

      // Friendly setup hint until the Stripe Payment Link URL is pasted in STRIPE_SETUP.md / src/game.js
      if (this.coffeeModalDesc) {
        this.coffeeModalDesc.textContent =
          'Stripe checkout link is not connected yet. Paste your Payment Link URL for price_1UqCmUDNth5LolmHLXqHUF3H in src/game.js (see STRIPE_SETUP.md).';
      }
    }

    restoreCoffeePurchase() {
      try {
        if (window.AndroidBridge && typeof window.AndroidBridge.restorePurchases === 'function') {
          this.coffeeModalDesc.textContent = 'Checking your Google Play purchases…';
          window.AndroidBridge.restorePurchases();
          return; // Native callback (__dontTouchOnRestoreResult) will update UI
        }
      } catch (_) {}
      this._syncAdsRemovedUI();
      this.closeCoffeeModal();
    }

    _maybeShowInterstitialAd() {
      if (this.adsRemoved) return;
      this.runsSinceAd += 1;
      if (this.runsSinceAd < ADS_EVERY_N_RUNS) return;
      this.runsSinceAd = 0;

      // Try native Google AdMob interstitial first (when configured in Android release)
      try {
        if (window.AndroidBridge && typeof window.AndroidBridge.showInterstitialAd === 'function') {
          if (window.AndroidBridge.showInterstitialAd()) return;
        }
      } catch (_) {}

      // Show clean preview slot modal (strictly ZERO score points awarded for ads)
      this.adOverlay.classList.remove('hidden');
      this.closeAdBtn.disabled = true;
      let secsLeft = 3;
      this.closeAdLabel.textContent = `Continue in ${secsLeft}s`;
      if (this.adCountdownTimer) clearInterval(this.adCountdownTimer);
      this.adCountdownTimer = setInterval(() => {
        secsLeft -= 1;
        if (secsLeft <= 0) {
          clearInterval(this.adCountdownTimer);
          this.adCountdownTimer = null;
          this.closeAdBtn.disabled = false;
          this.closeAdLabel.textContent = 'Continue';
        } else {
          this.closeAdLabel.textContent = `Continue in ${secsLeft}s`;
        }
      }, 1000);
    }

    _closeAdOverlay() {
      if (this.adCountdownTimer) {
        clearInterval(this.adCountdownTimer);
        this.adCountdownTimer = null;
      }
      this.adOverlay.classList.add('hidden');
    }

    _closeRewardAdOverlay() {
      if (this.rewardCountdownTimer) {
        clearInterval(this.rewardCountdownTimer);
        this.rewardCountdownTimer = null;
      }
      this.rewardAdOverlay.classList.add('hidden');
    }

    requestContinueRun() {
      if (this.continueUsed || this.state !== 'gameover') return;
      // Ad-free Coffee supporters get 1 instant Free Continue per run!
      if (this.adsRemoved) {
        this.reviveRun();
        return;
      }

      // 1. Try native Android AdMob Rewarded Ad first
      try {
        if (window.AndroidBridge && typeof window.AndroidBridge.showRewardedAd === 'function') {
          if (window.AndroidBridge.showRewardedAd()) return;
        }
      } catch (_) {}

      // 2. Try Google AdSense H5 Games Ad Placement API only when explicitly enabled (after H5 Beta approval)
      if (window.DT_ENABLE_H5_REWARDED === true && typeof window.adBreak === 'function') {
        try {
          let rewarded = false;
          window.adBreak({
            type: 'reward',
            name: 'continue-run',
            beforeReward: (showAdFn) => showAdFn(),
            adViewed: () => { rewarded = true; },
            adDismissed: () => {},
            adBreakDone: () => {
              if (rewarded) this.reviveRun();
            },
          });
          return;
        } catch (_) {}
      }

      // 3. Clean web/dev preview modal (revives run ONLY — strictly ZERO bonus points!)
      this.rewardAdOverlay.classList.remove('hidden');
      this.claimContinueBtn.disabled = true;
      let secsLeft = 4;
      this.claimContinueLabel.textContent = `Revive in ${secsLeft}s`;
      if (this.rewardCountdownTimer) clearInterval(this.rewardCountdownTimer);
      this.rewardCountdownTimer = setInterval(() => {
        secsLeft -= 1;
        if (secsLeft <= 0) {
          clearInterval(this.rewardCountdownTimer);
          this.rewardCountdownTimer = null;
          this.claimContinueBtn.disabled = false;
          this.claimContinueLabel.textContent = 'Continue Now!';
        } else {
          this.claimContinueLabel.textContent = `Revive in ${secsLeft}s`;
        }
      }, 1000);
    }

    reviveRun() {
      this._closeRewardAdOverlay();
      this._closeAdOverlay();
      if (this.pauseOverlay) this.pauseOverlay.classList.add('hidden');
      this.continueUsed = true;
      this.isSuspended = false;
      this.state = 'playing';
      this.hitTimer = 0;
      this.lastFrameTime = performance.now();

      // CRITICAL FIX: Reset ALL stuck pointer/capture/keyboard drag state after AdMob / Game Over!
      this.pointerActive = false;
      this.pointerId = null;
      this.dragStartPtr = null;
      this.dragStartOrb = null;
      this.keys = { left: false, right: false, up: false, down: false };

      const minX = WALL_PAD + ORB_RADIUS;
      const maxX = LOGICAL_W - WALL_PAD - ORB_RADIUS;
      const minY = 96 + ORB_RADIUS;
      const maxY = Math.max(minY + 40, (this.logicalH || 700) - 28 - ORB_RADIUS);
      const safeX = Number.isFinite(this.orb.x) ? clamp(this.orb.x, minX, maxX) : LOGICAL_W * 0.5;
      const safeY = Number.isFinite(this.orb.y) ? clamp(this.orb.y, minY, maxY) : (this.logicalH || 700) * 0.72;
      this.orb.x = safeX;
      this.orb.y = safeY;
      this.orb.targetX = safeX;
      this.orb.targetY = safeY;
      this.orb.vx = 0;
      this.orb.vy = 0;
      this.orb.shocked = false;
      this.orb.auraFlash = 1;
      this.orbExplosion = null;
      this.powerGraceTimer = 2.4; // Generous safe blinking shield on revive
      this.shakeMag = 0;

      // Gently clear nearby obstacles so player never dies instantly on revive!
      const isHoriz = this.activeWorld && this.activeWorld.routeMode === 'horizontal';
      for (let i = this.obstacles.length - 1; i >= 0; i--) {
        const ob = this.obstacles[i];
        const tooClose = Math.hypot(ob.x - this.orb.x, ob.y - this.orb.y) < 190;
        const pastBehind = isHoriz ? ob.x < this.orb.x + 80 : ob.y > this.orb.y - 60;
        if (tooClose || pastBehind) {
          this._spawnBurst(ob.x, ob.y, [ob.color.fill, '#ffffff'], 6, 35, 110, 'circle');
          this.obstacles.splice(i, 1);
        }
      }

      // Keep exact score/time/bonus unchanged — ZERO points added for watching an ad!
      this.gameOverOverlay.classList.add('hidden');
      this.hud.classList.remove('hidden');
      audio.resume();
      audio.startMusic(this.currentLevel);
      audio.playPowerUp();
      triggerHaptic('bonus');
      this._spawnBurst(this.orb.x, this.orb.y, ['#7be6bc', '#ffffff', '#ffda66'], 18, 60, 190, 'star');
      this.floatingTexts.push({
        x: clamp(this.orb.x, 76, LOGICAL_W - 76),
        y: this.orb.y - 38,
        text: '💖 Revived!',
        life: 1.0,
        maxLife: 1.0,
        color: '#2ea176',
      });
    }

    _recordRun() {
      const stage = getStageForTime(this.elapsed);
      const existing = this.currentRunId
        ? this.history.find((h) => h.id === this.currentRunId)
        : null;
      if (existing) {
        // Update same run in-place after a rewarded Continue so leaderboard never duplicates it!
        existing.score = this.totalScore;
        existing.time = this.timeScore;
        existing.bonus = this.bonusScore;
        existing.stageId = stage.id;
        existing.stageLabel = stage.label;
        existing.stageColor = stage.dotColor;
        existing.ts = Date.now();
        this._saveHistory();
        return;
      }
      const entry = {
        id: `${Date.now()}_${Math.floor(Math.random() * 10000)}`,
        score: this.totalScore,
        time: this.timeScore,
        bonus: this.bonusScore,
        stageId: stage.id,
        stageLabel: stage.label,
        stageColor: stage.dotColor,
        ts: Date.now(),
      };
      this.currentRunId = entry.id;
      this.history.unshift(entry);
      if (this.history.length > MAX_HISTORY_ENTRIES) {
        this.history.length = MAX_HISTORY_ENTRIES;
      }
      this._saveHistory();
    }

    _formatRelativeTime(ts) {
      const diffSec = Math.max(0, Math.floor((Date.now() - ts) / 1000));
      if (diffSec < 60) return 'just now';
      if (diffSec < 3600) return `${Math.floor(diffSec / 60)}m ago`;
      if (diffSec < 86400) return `${Math.floor(diffSec / 3600)}h ago`;
      return `${Math.floor(diffSec / 86400)}d ago`;
    }

    _renderLeaderboard(container, mode, limit) {
      if (!container) return;
      if (!this.history.length) {
        container.innerHTML = '<div class="lb-empty">Play a round to start your history!</div>';
        return;
      }

      const items =
        mode === 'recent'
          ? this.history.slice(0, limit)
          : [...this.history]
              .sort((a, b) => b.score - a.score || b.ts - a.ts)
              .slice(0, limit);

      container.innerHTML = items
        .map((entry, idx) => {
          const rank = idx + 1;
          const rankClass = mode === 'top' && rank <= 3 ? `rank-${rank}` : '';
          const isCurrent = entry.id && entry.id === this.currentRunId;
          const safeName = entry.nickname ? this._escapeHtml(entry.nickname) : '';
          const safeStage = this._escapeHtml(entry.stageLabel || 'Easy');
          const safeColor = String(entry.stageColor || '#5dd8a8').replace(/[^#a-fA-F0-9]/g, '');
          const bonusText = entry.bonus > 0 ? ` · +${entry.bonus}` : '';
          const whenText = isCurrent ? 'this run' : this._formatRelativeTime(entry.ts);
          return `
            <div class="lb-row${isCurrent ? ' is-current' : ''}">
              <div class="lb-rank ${rankClass}">${mode === 'top' ? rank : '•'}</div>
              <div class="lb-meta">
                <div class="lb-primary">
                  <span class="lb-stage-dot" style="background:${safeColor}"></span>
                  <span class="lb-player-name">${safeName || safeStage}</span>
                  ${isCurrent ? '<span class="lb-now-tag">NOW</span>' : ''}
                </div>
                <div class="lb-sub">${safeName ? `${safeStage} · ` : ''}${entry.time}s${bonusText} · ${whenText}</div>
              </div>
              <div class="lb-score">${entry.score}</div>
            </div>
          `;
        })
        .join('');
    }

    openBoardModal() {
      this.boardOverlay.classList.remove('hidden');
      this.setModalTab(onlineBoard && onlineBoard.isConfigured() ? 'global' : 'top');
    }

    setModalTab(mode) {
      this.activeModalTab = mode === 'global' ? 'global' : 'top';
      if (this.modalTabGlobal) {
        this.modalTabGlobal.classList.toggle('active', this.activeModalTab === 'global');
        this.modalTabGlobal.setAttribute('aria-selected', String(this.activeModalTab === 'global'));
      }
      if (this.modalTabTop) {
        this.modalTabTop.classList.toggle('active', this.activeModalTab === 'top');
        this.modalTabTop.setAttribute('aria-selected', String(this.activeModalTab === 'top'));
      }
      if (this.activeModalTab === 'global') {
        this.refreshGlobalLeaderboard(this.startLeaderboardList, 25);
      } else {
        this._renderLeaderboard(this.startLeaderboardList, 'top', 10);
      }
    }

    closeBoardModal() {
      this.boardOverlay.classList.add('hidden');
    }

    setLeaderboardTab(mode) {
      this.activeLbTab = mode === 'recent' ? 'recent' : mode === 'global' ? 'global' : 'top';
      if (this.lbTabGlobal) {
        this.lbTabGlobal.classList.toggle('active', this.activeLbTab === 'global');
        this.lbTabGlobal.setAttribute('aria-selected', String(this.activeLbTab === 'global'));
      }
      this.lbTabTop.classList.toggle('active', this.activeLbTab === 'top');
      this.lbTabTop.setAttribute('aria-selected', String(this.activeLbTab === 'top'));
      this.lbTabRecent.classList.toggle('active', this.activeLbTab === 'recent');
      this.lbTabRecent.setAttribute('aria-selected', String(this.activeLbTab === 'recent'));
      if (this.activeLbTab === 'global') {
        this.refreshGlobalLeaderboard(this.gameOverLeaderboardList, 15);
      } else {
        this._renderLeaderboard(this.gameOverLeaderboardList, this.activeLbTab, 6);
      }
    }

    _createClouds() {
      const arr = [];
      for (let i = 0; i < 6; i++) {
        arr.push({
          x: Math.random() * LOGICAL_W,
          y: Math.random() * 820,
          w: 62 + Math.random() * 58,
          h: 22 + Math.random() * 14,
          speed: 14 + Math.random() * 14,
          alpha: 0.34 + Math.random() * 0.25,
        });
      }
      return arr;
    }

    _createTwinkles() {
      const arr = [];
      for (let i = 0; i < 18; i++) {
        arr.push({
          x: 18 + Math.random() * (LOGICAL_W - 36),
          y: Math.random() * 820,
          size: 2.2 + Math.random() * 3.2,
          phase: Math.random() * Math.PI * 2,
          speed: 10 + Math.random() * 18,
          alpha: 0.28 + Math.random() * 0.32,
        });
      }
      return arr;
    }

    _bindEvents() {
      window.addEventListener('resize', () => this._handleResize());

      this.playBtn.addEventListener('click', () => {
        triggerHaptic('tap');
        audio.unlock();
        if (!audio.isMuted() && typeof audio.getMusicTrack === 'function' && audio.getMusicTrack() !== 'off') {
          if (!audio.musicPlaying) audio.startMusic(this.currentLevel || 0);
        }
        audio.playPop();

        // Jump straight to the World Map (no duplicate story before showing the map!)
        // The story now plays once when the user clicks Play on a specific map/level.
        const nextUncompleted = this._findNextUncompletedWorld();
        const currentWorld = this.activeWorld || getWorldByIndex(0);
        if (nextUncompleted && this._isWorldCompleted(currentWorld)) {
          this.selectWorld(nextUncompleted.index);
        }
        this.openLevelSelect();
      });

      if (this.storyBtnStart) {
        this.storyBtnStart.addEventListener('click', () => {
          triggerHaptic('tap');
          audio.playPop();
          this.openStoryLibrary();
        });
      }

      if (this.closeStoryLibBtn) {
        this.closeStoryLibBtn.addEventListener('click', () => {
          triggerHaptic('tap');
          this.closeStoryLibrary();
        });
      }

      if (this.storyLibDoneBtn) {
        this.storyLibDoneBtn.addEventListener('click', () => {
          triggerHaptic('tap');
          this.closeStoryLibrary();
        });
      }

      // Pip's Closet & Coin Shop bindings
      if (this.closetBtnStart) {
        this.closetBtnStart.addEventListener('click', () => {
          triggerHaptic('tap');
          audio.playPop();
          this.openWardrobe();
        });
      }
      if (this.closeWardrobeBtn) {
        this.closeWardrobeBtn.addEventListener('click', () => this.closeWardrobe());
      }
      if (this.wardrobeDoneBtn) {
        this.wardrobeDoneBtn.addEventListener('click', () => this.closeWardrobe());
      }
      if (this.wardrobeBuyBtn) {
        this.wardrobeBuyBtn.addEventListener('click', () => this._purchasePreviewItem());
      }
      if (this.startMoreBtn && this.startMoreMenu) {
        const setMoreOpen = (open) => {
          this.startMoreMenu.classList.toggle('hidden', !open);
          this.startMoreBtn.setAttribute('aria-expanded', String(open));
          this.startMoreBtn.classList.toggle('is-open', open);
        };
        this.startMoreBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          audio.unlock();
          audio.playPop();
          triggerHaptic('tap');
          setMoreOpen(this.startMoreMenu.classList.contains('hidden'));
        });
        document.addEventListener('pointerdown', (e) => {
          if (this.startMoreWrap && !this.startMoreWrap.contains(e.target)) {
            setMoreOpen(false);
          }
        }, { passive: true });
        document.addEventListener('keydown', (e) => {
          if (e.key === 'Escape') setMoreOpen(false);
        });
      }
      if (this.coinBadgeStart) {
        this.coinBadgeStart.addEventListener('click', (e) => {
          e.stopPropagation();
          if (this.startMoreMenu) this.startMoreMenu.classList.add('hidden');
          if (this.startMoreBtn) {
            this.startMoreBtn.setAttribute('aria-expanded', 'false');
            this.startMoreBtn.classList.remove('is-open');
          }
          this.openCoinShop();
        });
      }
      this._syncNotifDots();
      if (this.notifBellBtn && this.notifMenu) {
        const setNotifOpen = (open) => {
          this.notifMenu.classList.toggle('hidden', !open);
          this.notifBellBtn.setAttribute('aria-expanded', String(open));
          this.notifBellBtn.classList.toggle('is-open', open);
          if (open) {
            this.notifOpenedOnce = true;
            this._markNotifSeen();
          }
        };
        this.notifBellBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          audio.unlock();
          audio.playPop();
          triggerHaptic('tap');
          if (this.startMoreMenu) this.startMoreMenu.classList.add('hidden');
          if (this.startMoreBtn) {
            this.startMoreBtn.setAttribute('aria-expanded', 'false');
            this.startMoreBtn.classList.remove('is-open');
          }
          setNotifOpen(this.notifMenu.classList.contains('hidden'));
        });
        document.addEventListener('pointerdown', (e) => {
          if (this.startNotifWrap && !this.startNotifWrap.contains(e.target)) {
            setNotifOpen(false);
          }
        }, { passive: true });
        document.addEventListener('keydown', (e) => {
          if (e.key === 'Escape') setNotifOpen(false);
        });
      }
      if (this.nyEventBtnStart) {
        this.nyEventBtnStart.addEventListener('click', (e) => {
          e.stopPropagation();
          if (this.notifMenu) this.notifMenu.classList.add('hidden');
          if (this.notifBellBtn) {
            this.notifBellBtn.setAttribute('aria-expanded', 'false');
            this.notifBellBtn.classList.remove('is-open');
          }
          triggerHaptic('tap');
          this.openNyEvent();
        });
      }
      if (this.closeNyEventBtn) {
        this.closeNyEventBtn.addEventListener('click', () => this.closeNyEvent());
      }
      if (this.nyClaimGiftBtn) {
        this.nyClaimGiftBtn.addEventListener('click', () => this.claimNyEventGift());
      }
      if (this.nyOpenClosetBtn) {
        this.nyOpenClosetBtn.addEventListener('click', () => {
          this.closeNyEvent();
          this.openWardrobe();
        });
      }
      if (this.coinBadgeWardrobe) {
        this.coinBadgeWardrobe.addEventListener('click', () => this.openCoinShop());
      }
      if (this.closeCoinShopBtn) {
        this.closeCoinShopBtn.addEventListener('click', () => this.closeCoinShop());
      }
      if (this.coinShopDoneBtn) {
        this.coinShopDoneBtn.addEventListener('click', () => this.closeCoinShop());
      }
      document.querySelectorAll('.wardrobe-tab[data-slot]').forEach((tab) => {
        tab.addEventListener('click', () => {
          const slot = tab.getAttribute('data-slot');
          if (!slot) return;
          this.activeWardrobeSlot = slot;
          document.querySelectorAll('.wardrobe-tab').forEach((t) => t.classList.toggle('active', t === tab));
          audio.playPop();
          this._renderWardrobeGrid();
        });
      });

      if (this.storyNextBtn) {
        this.storyNextBtn.addEventListener('click', () => {
          triggerHaptic('tap');
          this._advanceStory();
        });
      }

      if (this.storySkipBtn) {
        this.storySkipBtn.addEventListener('click', () => {
          triggerHaptic('tap');
          this._closeStory();
        });
      }

      if (this.startLevelBadge) {
        this.startLevelBadge.addEventListener('click', () => {
          triggerHaptic('tap');
          audio.playPop();
          this.openLevelSelect();
        });
      }

      if (this.closeLevelSelectBtn) {
        this.closeLevelSelectBtn.addEventListener('click', () => {
          triggerHaptic('tap');
          this.closeLevelSelect();
        });
      }

      if (this.levelSelectDoneBtn) {
        this.levelSelectDoneBtn.addEventListener('click', () => {
          triggerHaptic('tap');
          this.closeLevelSelect();
        });
      }

      if (this.levelPickSlider && this.levelPickInput) {
        this.levelPickSlider.addEventListener('input', () => {
          this.levelPickInput.value = this.levelPickSlider.value;
        });
        this.levelPickInput.addEventListener('input', () => {
          const raw = parseInt(this.levelPickInput.value, 10);
          const v = clamp(Number.isFinite(raw) ? raw : 0, 0, this.maxReachedLevel);
          this.levelPickSlider.value = String(v);
          this._syncMapSelectionUI(v);
          if (this.map.open) this._focusMapOnLevel(v, false, true);
        });
      }

      if (this.levelPickGoBtn && this.levelPickInput) {
        this.levelPickGoBtn.addEventListener('click', () => {
          triggerHaptic('tap');
          audio.playPop();
          this._chooseAndStartLevel(this.levelPickInput.value);
        });
      }

      const jumpMapTo = (lv) => {
        const v = clamp(Math.floor(Number(lv) || 0), 0, this.maxReachedLevel);
        triggerHaptic('tap');
        audio.playPop();
        if (this.levelPickInput) this.levelPickInput.value = String(v);
        if (this.levelPickSlider) this.levelPickSlider.value = String(v);
        this._syncMapSelectionUI(v);
        this._focusMapOnLevel(v, false, true);
      };

      if (this.presetStart0) {
        this.presetStart0.addEventListener('click', () => jumpMapTo(0));
      }
      if (this.presetStartCp) {
        this.presetStartCp.addEventListener('click', () => jumpMapTo(this.checkpointLevel));
      }
      if (this.presetStartMax) {
        this.presetStartMax.addEventListener('click', () => jumpMapTo(this.maxReachedLevel));
      }
      if (this.mapJumpMaxBtn) {
        this.mapJumpMaxBtn.addEventListener('click', () => jumpMapTo(this.maxReachedLevel));
      }

      // Interactive panning camera & island taps on the full-screen Cloud Sky World Map
      if (this.worldMapCanvas) {
        this.worldMapCanvas.addEventListener('pointerdown', (e) => {
          if (!this.map.open) return;
          this.worldMapCanvas.setPointerCapture(e.pointerId);
          this.map.dragging = true;
          this.map.pointerId = e.pointerId;
          this.map.dragStartX = e.clientX;
          this.map.dragStartY = e.clientY;
          this.map.lastY = e.clientY;
          this.map.lastMoveTime = performance.now();
          this.map.velY = 0;
          this.map.moved = false;
        });

        this.worldMapCanvas.addEventListener('pointermove', (e) => {
          if (!this.map.dragging || e.pointerId !== this.map.pointerId) return;
          const now = performance.now();
          const dy = e.clientY - this.map.lastY;
          const dtMs = Math.max(8, now - this.map.lastMoveTime);
          if (Math.hypot(e.clientX - this.map.dragStartX, e.clientY - this.map.dragStartY) > 8) {
            this.map.moved = true;
          }
          // Rubber-band slightly past bounds for a cozy elastic feel
          const next = this.map.camY - dy;
          if (next < this.map.minCamY || next > this.map.maxCamY) {
            this.map.camY -= dy * 0.35;
          } else {
            this.map.camY = next;
          }
          this.map.targetCamY = clamp(this.map.camY, this.map.minCamY, this.map.maxCamY);
          this.map.velY = (-dy / dtMs) * 1000;
          this.map.lastY = e.clientY;
          this.map.lastMoveTime = now;
        });

        const endMapDrag = (e) => {
          if (!this.map.dragging || e.pointerId !== this.map.pointerId) return;
          this.map.dragging = false;
          this.map.pointerId = null;
          if (!this.map.moved) {
            const node = this._worldMapNodeAtPoint(e.clientX, e.clientY);
            if (node) {
              if (!node.unlocked) {
                triggerHaptic('tap');
                audio.playPop();
                this.map.lastLockShakeLv = node.lv;
                this.map.lastLockShakeTimer = 0.38;
                this._spawnMapPop(node.x, node.y - 26, `Reach Lv. ${node.lv}!`, '#d94c72');
              } else if (node.lv === this.map.previewLv) {
                triggerHaptic('bonus');
                this._chooseAndStartLevel(node.lv);
              } else {
                triggerHaptic('tap');
                audio.playPop();
                if (this.levelPickInput) this.levelPickInput.value = String(node.lv);
                this._syncMapSelectionUI(node.lv);
                this._focusMapOnLevel(node.lv, false, true);
              }
            }
          }
        };

        this.worldMapCanvas.addEventListener('pointerup', endMapDrag);
        this.worldMapCanvas.addEventListener('pointercancel', endMapDrag);

        this.worldMapCanvas.addEventListener(
          'wheel',
          (e) => {
            if (!this.map.open) return;
            e.preventDefault();
            this.map.velY = 0;
            this.map.targetCamY = clamp(this.map.targetCamY + e.deltaY * 0.9, this.map.minCamY, this.map.maxCamY);
          },
          { passive: false }
        );
      }

      this.restartBtn.addEventListener('click', () => {
        triggerHaptic('tap');
        audio.playStart();
        this.startGame();
      });

      this.resumeBtn.addEventListener('click', () => {
        triggerHaptic('tap');
        audio.playPop();
        this.resumeGame();
      });

      this.quitBtn.addEventListener('click', () => {
        triggerHaptic('tap');
        audio.playPop();
        this.goToMenu();
      });

      this.boardBtnStart.addEventListener('click', () => {
        triggerHaptic('tap');
        audio.playPop();
        this.openBoardModal();
      });

      this.closeBoardBtn.addEventListener('click', () => {
        triggerHaptic('tap');
        audio.playPop();
        this.closeBoardModal();
      });

      this.boardDoneBtn.addEventListener('click', () => {
        triggerHaptic('tap');
        audio.playPop();
        this.closeBoardModal();
      });

      this.lbTabGlobal.addEventListener('click', () => {
        triggerHaptic('tap');
        this.setLeaderboardTab('global');
      });

      this.lbTabTop.addEventListener('click', () => {
        triggerHaptic('tap');
        this.setLeaderboardTab('top');
      });

      this.lbTabRecent.addEventListener('click', () => {
        triggerHaptic('tap');
        this.setLeaderboardTab('recent');
      });

      this.modalTabGlobal.addEventListener('click', () => {
        triggerHaptic('tap');
        this.setModalTab('global');
      });

      this.modalTabTop.addEventListener('click', () => {
        triggerHaptic('tap');
        this.setModalTab('top');
      });

      this.saveScoreBtn.addEventListener('click', () => {
        triggerHaptic('tap');
        this.submitCurrentScore();
      });

      this.nicknameInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          this.submitCurrentScore();
        }
      });

      [this.coffeeBtnStart, this.coffeeBtnGameOver, this.coffeeBtnAd].forEach((btn) => {
        if (!btn) return;
        btn.addEventListener('click', () => {
          triggerHaptic('tap');
          audio.playPop();
          this.openCoffeeModal();
        });
      });

      this.buyCoffeeConfirmBtn.addEventListener('click', () => {
        triggerHaptic('bonus');
        this.purchaseCoffee();
      });

      this.restoreCoffeeBtn.addEventListener('click', () => {
        triggerHaptic('tap');
        this.restoreCoffeePurchase();
      });

      this.closeCoffeeBtn.addEventListener('click', () => {
        triggerHaptic('tap');
        this.closeCoffeeModal();
      });

      this.closeAdBtn.addEventListener('click', () => {
        if (this.closeAdBtn.disabled) return;
        triggerHaptic('tap');
        this._closeAdOverlay();
      });

      this.continueBtn.addEventListener('click', () => {
        triggerHaptic('tap');
        audio.playPop();
        this.requestContinueRun();
      });

      this.claimContinueBtn.addEventListener('click', () => {
        if (this.claimContinueBtn.disabled) return;
        triggerHaptic('bonus');
        this.reviveRun();
      });

      this.cancelRewardAdBtn.addEventListener('click', () => {
        triggerHaptic('tap');
        this._closeRewardAdOverlay();
      });

      this.homeBtnGameOver.addEventListener('click', () => {
        triggerHaptic('tap');
        audio.playPop();
        this.goToMenu();
      });

      this._bindCloudSaveEvents();
      this._initLiveOpsAndUpdates();
      this._bindVersusEvents();
      this._syncCloudUI();
      if (this.cloudSession) {
        this._scheduleCloudSync(1200);
      }
      this._startVersusInvitePolling();

      document.addEventListener('visibilitychange', () => {
        if (document.hidden) {
          this.onAppPause();
        } else {
          this.onAppResume();
        }
      });

      // Android native lifecycle & back button hooks
      window.__dontTouchPause = () => this.onAppPause();
      window.__dontTouchResume = () => this.onAppResume();
      window.__dontTouchBack = () => this.handleBackPress();

      this.muteButtons.forEach((btn) => {
        if (!btn) return;
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          audio.toggleMute();
          this._syncMuteUI();
        });
      });

      // Touch & mouse drag via Pointer Events anywhere inside the arena canvas
      this.canvas.addEventListener('pointerdown', (e) => {
        audio.unlock();
        if (this.state === 'start') {
          const rect = this.canvas.getBoundingClientRect();
          const lx = ((e.clientX - rect.left) / rect.width) * LOGICAL_W;
          const ly = ((e.clientY - rect.top) / rect.height) * this.logicalH;
          this._handlePetPointerDown(lx, ly);
          this.pointerActive = true;
          this.pointerId = e.pointerId;
          return;
        }
        if (this.state !== 'playing') return;
        e.preventDefault();
        this.pointerActive = true;
        this.pointerId = e.pointerId;
        if (this.canvas.setPointerCapture) {
          try {
            this.canvas.setPointerCapture(e.pointerId);
          } catch (_) {}
        }
        // Relative 2D drag so Pip glides freely in all directions & your finger never hides Pip!
        const rect = this.canvas.getBoundingClientRect();
        this.dragStartPtr = {
          x: ((e.clientX - rect.left) / rect.width) * LOGICAL_W,
          y: ((e.clientY - rect.top) / rect.height) * this.logicalH,
        };
        this.dragStartOrb = { x: this.orb.x, y: this.orb.y };
        this._markDragged();
      });

      this.canvas.addEventListener('pointermove', (e) => {
        if (this.state === 'start' && this.pointerActive && (this.pointerId === null || e.pointerId === this.pointerId)) {
          const rect = this.canvas.getBoundingClientRect();
          const lx = ((e.clientX - rect.left) / rect.width) * LOGICAL_W;
          const ly = ((e.clientY - rect.top) / rect.height) * this.logicalH;
          this._handlePetPointerMove(lx, ly);
          return;
        }
        if (this.state !== 'playing') return;
        if (!this.pointerActive || (this.pointerId !== null && e.pointerId !== this.pointerId)) return;
        e.preventDefault();
        this.lastDragPtr = { x: e.clientX, y: e.clientY };
        if (this.versusMode && (this.versusRespawnTimer > 0 || this.versusPushLockTimer > 0)) return;
        this._setTargetFromClient(e.clientX, e.clientY);
      });

      const endPointer = (e) => {
        if (this.pointerId !== null && e.pointerId !== this.pointerId) return;
        if (this.canvas.releasePointerCapture) {
          try { this.canvas.releasePointerCapture(e.pointerId); } catch (_) {}
        }
        this.pointerActive = false;
        this.pointerId = null;
        this.dragStartPtr = null;
        this.dragStartOrb = null;
        if (this.pet) {
          this.pet.isPetting = false;
          this.pet.following = false;
        }
      };

      this.canvas.addEventListener('pointerup', endPointer);
      this.canvas.addEventListener('pointercancel', endPointer);

      // Gentle 2D keyboard support for desktop testing
      window.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
          this.keys.left = true;
          if (this.state === 'playing') this._markDragged();
        } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
          this.keys.right = true;
          if (this.state === 'playing') this._markDragged();
        } else if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
          this.keys.up = true;
          if (this.state === 'playing') this._markDragged();
        } else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
          this.keys.down = true;
          if (this.state === 'playing') this._markDragged();
        } else if (e.key === ' ' || e.key === 'Enter') {
          if (document.activeElement === this.nicknameInput) return;
          if (this.state === 'start' || this.state === 'gameover') {
            e.preventDefault();
            audio.playStart();
            this.startGame();
          }
        }
      });

      window.addEventListener('keyup', (e) => {
        if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
          this.keys.left = false;
        } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
          this.keys.right = false;
        } else if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
          this.keys.up = false;
        } else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
          this.keys.down = false;
        }
      });
    }

    _handleResize() {
      const rect = this.arenaFrame.getBoundingClientRect();
      const w = Math.max(240, rect.width);
      const h = Math.max(360, rect.height);
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.canvas.width = Math.round(w * this.dpr);
      this.canvas.height = Math.round(h * this.dpr);
      this.scale = w / LOGICAL_W;
      this.logicalH = h / this.scale;

      const minY = 96 + ORB_RADIUS;
      const maxY = Math.max(minY + 40, this.logicalH - 28 - ORB_RADIUS);
      const orbHomeY = this.state === 'start' ? this.logicalH * 0.47 : this.logicalH - Math.max(122, this.logicalH * 0.19);
      if (this.state === 'start') {
        this.orb.y = orbHomeY;
        this.orb.targetY = orbHomeY;
      } else {
        this.orb.y = clamp(this.orb.y || orbHomeY, minY, maxY);
        this.orb.targetY = clamp(this.orb.targetY || this.orb.y, minY, maxY);
      }
      this.orb.x = clamp(this.orb.x, WALL_PAD + ORB_RADIUS, LOGICAL_W - WALL_PAD - ORB_RADIUS);
      this.orb.targetX = clamp(this.orb.targetX, WALL_PAD + ORB_RADIUS, LOGICAL_W - WALL_PAD - ORB_RADIUS);
      if (this.wardrobeOverlay && !this.wardrobeOverlay.classList.contains('hidden')) {
        this._renderWardrobePreview();
      }

      if (this.map && this.map.open) {
        this._resizeWorldMap();
      }
    }

    _setTargetFromClient(clientX, clientY) {
      const rect = this.canvas.getBoundingClientRect();
      const localX = ((clientX - rect.left) / rect.width) * LOGICAL_W;
      const localY = ((clientY - rect.top) / rect.height) * this.logicalH;
      const minX = WALL_PAD + ORB_RADIUS;
      const maxX = LOGICAL_W - WALL_PAD - ORB_RADIUS;
      const minY = 96 + ORB_RADIUS;
      const maxY = Math.max(minY + 40, this.logicalH - 28 - ORB_RADIUS);

      if (this.dragStartPtr && this.dragStartOrb) {
        this.orb.targetX = clamp(this.dragStartOrb.x + (localX - this.dragStartPtr.x), minX, maxX);
        this.orb.targetY = clamp(this.dragStartOrb.y + (localY - this.dragStartPtr.y), minY, maxY);
      } else {
        this.orb.targetX = clamp(localX, minX, maxX);
        this.orb.targetY = clamp(localY, minY, maxY);
      }
    }

    _markDragged() {
      if (!this.hasDragged) {
        this.hasDragged = true;
        this.dragHint.classList.add('fade-out');
      }
    }

    _syncMuteUI() {
      const muted = audio.isMuted();
      this.muteButtons.forEach((btn) => {
        if (!btn) return;
        btn.classList.toggle('muted', muted);
        btn.setAttribute('aria-pressed', String(muted));
      });
    }

    _syncStartBestUI() {
      this.startBestValue.textContent = String(this.bestScore);
      this.bestMiniEl.textContent = String(this.bestScore);
      this.startBestBadge.classList.toggle('hidden', this.bestScore <= 0);
      this._syncLevelUI();
    }

    _loadGyroPref() {
      try {
        const v = localStorage.getItem('dont_touch_gyro_v1');
        return v === null ? true : v === '1';
      } catch (_) {
        return true;
      }
    }

    _saveGyroPref(on) {
      try { localStorage.setItem('dont_touch_gyro_v1', on ? '1' : '0'); } catch (_) {}
    }

    _calibrateGyro() {
      this.gyroBaseGamma = null;
      this.gyroBaseBeta = null;
      this.gyroRawX = 0;
      this.gyroRawY = 0;
      this.gyroSmoothX = 0;
      this.gyroSmoothY = 0;
    }

    _attachGyroListener() {
      if (this.gyroListenerAttached || typeof window === 'undefined' || !('DeviceOrientationEvent' in window)) return;
      this.gyroListenerAttached = true;
      window.addEventListener('deviceorientation', (e) => {
        if (!e || typeof e.gamma !== 'number' || Number.isNaN(e.gamma)) return;
        this.gyroHasReading = true;
        if (this.gyroBaseGamma === null) {
          this.gyroBaseGamma = clamp(e.gamma, -20, 20);
        }
        if (this.gyroBaseBeta === null && typeof e.beta === 'number' && !Number.isNaN(e.beta)) {
          this.gyroBaseBeta = clamp(e.beta, 15, 75);
        }
        const deadzone = 2.2;
        const dg = (e.gamma - (this.gyroBaseGamma || 0));
        const rawX = Math.abs(dg) < deadzone ? 0 : clamp((dg - Math.sign(dg) * deadzone) / 26, -1, 1);
        let rawY = 0;
        if (typeof e.beta === 'number' && !Number.isNaN(e.beta) && this.gyroBaseBeta !== null) {
          const db = e.beta - this.gyroBaseBeta;
          rawY = Math.abs(db) < 3.2 ? 0 : clamp((db - Math.sign(db) * 3.2) / 24, -1, 1);
        }
        this.gyroRawX = rawX;
        this.gyroRawY = rawY;
      }, { passive: true });
    }

    _requestGyroPermissionAndAttach() {
      if (typeof window === 'undefined' || !('DeviceOrientationEvent' in window)) return;
      if (typeof DeviceOrientationEvent.requestPermission === 'function') {
        DeviceOrientationEvent.requestPermission()
          .then((state) => {
            if (state === 'granted') {
              this._attachGyroListener();
              this._syncGyroUI();
            }
          })
          .catch(() => {});
      } else {
        this._attachGyroListener();
      }
    }

    _initGyroControls() {
      if (typeof window !== 'undefined' && 'DeviceOrientationEvent' in window && typeof DeviceOrientationEvent.requestPermission !== 'function') {
        this._attachGyroListener();
      }
      if (this.gyroBtnHud) {
        this.gyroBtnHud.addEventListener('click', (e) => {
          e.stopPropagation();
          this.gyroEnabled = !this.gyroEnabled;
          this._saveGyroPref(this.gyroEnabled);
          this._calibrateGyro();
          if (this.gyroEnabled) {
            this._requestGyroPermissionAndAttach();
            this._showTempHint('🧭 Tilt ON — lean left & right!');
          } else {
            this._showTempHint('👆 Tilt OFF — drag to move');
          }
          audio.playPop();
          triggerHaptic('tap');
          this._syncGyroUI();
        });
      }
      this._syncGyroUI();
    }

    _showTempHint(msg) {
      if (!this.stageToast) return;
      this.stageToast.textContent = msg;
      this.stageToast.style.color = '#493b5c';
      this.stageToast.style.borderColor = '#7cc4fa';
      this.stageToast.classList.remove('show');
      void this.stageToast.offsetWidth;
      this.stageToast.classList.add('show');
    }

    _syncGyroUI() {
      if (!this.gyroBtnHud) return;
      const routeMode = (this.activeWorld && this.activeWorld.routeMode) || 'vertical';
      const showBtn = this.state === 'playing' && routeMode === 'tilt_3d';
      this.gyroBtnHud.classList.toggle('hidden', !showBtn);
      this.gyroBtnHud.classList.toggle('is-active', this.gyroEnabled);
      this.gyroBtnHud.classList.toggle('is-off', !this.gyroEnabled);
      this.gyroBtnHud.setAttribute('aria-pressed', String(this.gyroEnabled));
    }

    startGame() {
      this.state = 'playing';
      this.elapsed = 0;
      this._calibrateGyro();
      const startRoute = (this.activeWorld && this.activeWorld.routeMode) || 'vertical';
      if (startRoute === 'tilt_3d' && this.gyroEnabled) {
        this._requestGyroPermissionAndAttach();
        if (!this.gyroToastShown && (this.gyroHasReading || typeof window.DeviceOrientationEvent !== 'undefined')) {
          this.gyroToastShown = true;
          setTimeout(() => {
            if (this.state === 'playing' && this.activeWorld && this.activeWorld.routeMode === 'tilt_3d' && this.gyroEnabled) {
              this._showTempHint('🧭 Tilt phone left & right!');
            }
          }, 420);
        }
      }
      this._syncGyroUI();
      this.timeScore = 0;
      this.bonusScore = 0;
      this.totalScore = 0;
      this.lastDisplayedScore = -1;
      this.currentStageId = 'easy';
      this.currentRunId = null;
      this.currentRunSubmittedScore = -1;
      this.currentGlobalEntryId = null;
      this.pendingGlobalEntry = null;
      this.continueUsed = false;
      this._setNicknameStatus('');
      this.hitTimer = 0;
      this.shakeMag = 0;
      this.bonusGlow = 0;
      this.newBestAchieved = false;
      this.hasDragged = false;
      this.pointerActive = false;
      this.pointerId = null;

      this.activePower = null;
      this.laserHitY = null;
      this.novaRings = [];
      if (this.powerPill) this.powerPill.classList.add('hidden');
      this.obstacles = [];
      this.bonusGates = [];
      this.powerups = [];
      this.particles = [];
      this.floatingTexts = [];
      this.activePower = null;
      this.powerGraceTimer = 0;
      this.orbScale = 1;
      this.smashCombo = 0;
      this.laserHitY = null;
      this.powerupSpawnTimer = 6.2;
      this.powerPill.classList.add('hidden');
      this.spawner = new PatternSpawner(LOGICAL_W, ORB_RADIUS);
      this.spawnTimer = 0.42;

      const startOrbY = this.logicalH - Math.max(122, this.logicalH * 0.19);
      this.orb.x = LOGICAL_W * 0.5;
      this.orb.targetX = LOGICAL_W * 0.5;
      this.orb.y = startOrbY;
      this.orb.targetY = startOrbY;
      this.orb.vx = 0;
      this.orb.vy = 0;
      this.orb.lookX = 0;
      this.orb.lookY = 0;
      this.orb.shocked = false;
      this.orbExplosion = null;
      this.orb.trail = [];
      this.orb.auraFlash = 0;

      // Strictly respect user's chosen start level (any exact level from 0 up to maxReachedLevel!)
      this.selectedStartLevel = clamp(this.selectedStartLevel, 0, this.maxReachedLevel);
      this.currentLevel = this.selectedStartLevel;
      this._applyLevelEnvironment(this.currentLevel);
      this.skyTopRgb = hexToRgb(this.activeTheme.top);
      this.skyBottomRgb = hexToRgb(this.activeTheme.bottom);
      this._syncLevelUI();
      audio.startMusic(this.currentLevel);

      this.stageLabel.textContent = STAGES[0].label;
      this.stageDot.style.backgroundColor = STAGES[0].dotColor;
      this.stageDot.style.color = STAGES[0].dotColor;
      this.bestMiniEl.textContent = String(this.bestScore);
      this._updateScoreUI(0, false);

      this.startOverlay.classList.add('hidden');
      this.pauseOverlay.classList.add('hidden');
      this.gameOverOverlay.classList.add('hidden');
      this.hud.classList.remove('hidden');
      this.dragHint.classList.remove('hidden', 'fade-out');
      // Show subtle town + weather arrival banner so players notice the environment immediately!
      if (this.activeTown && this.activeWeather) {
        this.stageToast.textContent = `${this.activeTown.icon} ${this.activeTown.name} · ${this.activeWeather.icon} ${this.activeWeather.label}`;
        this.stageToast.style.color = '#6e57a8';
        this.stageToast.classList.add('show');
        this.toastTimer = 2.0;
      } else {
        this.stageToast.classList.remove('show');
      }
    }

    pauseGame() {
      if (this.state !== 'playing') return;
      this.state = 'paused';
      this.pointerActive = false;
      this.pointerId = null;
      this.keys.left = false;
      this.keys.right = false;
      this.keys.up = false;
      this.keys.down = false;
      this.dragStartPtr = null;
      this.dragStartOrb = null;
      this.pauseOverlay.classList.remove('hidden');
      audio.suspend();
    }

    resumeGame() {
      if (this.state !== 'paused') return;
      this.state = 'playing';
      this.lastFrameTime = performance.now();
      this.pauseOverlay.classList.add('hidden');
      audio.resume();
    }

    goToMenu() {
      this.state = 'start';
      if (this.versusMode) {
        this._stopVersusModeUI();
      }
      this.pointerActive = false;
      this.pointerId = null;
      this.activePower = null;
      this.laserHitY = null;
      this.novaRings = [];
      if (this.powerPill) this.powerPill.classList.add('hidden');
      this.obstacles = [];
      this.bonusGates = [];
      this.particles = [];
      this.floatingTexts = [];
      this.orb.shocked = false;
      this.orbExplosion = null;
      this.orb.trail = [];
      this.pauseOverlay.classList.add('hidden');
      this.gameOverOverlay.classList.add('hidden');
      this.hud.classList.add('hidden');
      this.dragHint.classList.add('hidden');
      this.stageToast.classList.remove('show');
      this.startOverlay.classList.remove('hidden');
      this._syncStartBestUI();
      audio.resume();
      if (!audio.isMuted() && typeof audio.getMusicTrack === 'function' && audio.getMusicTrack() !== 'off') {
        audio.startMusic(this.currentLevel || 0);
      } else {
        audio.stopMusic();
      }
    }

    onAppPause() {
      this.isSuspended = true;
      audio.suspend();
      if (this.state === 'playing') {
        this.pauseGame();
      }
    }

    onAppResume() {
      this.isSuspended = false;
      this.lastFrameTime = performance.now();
      if (this.state !== 'paused') {
        audio.resume();
      }
    }

    handleBackPress() {
      if (this.musicOverlay && !this.musicOverlay.classList.contains('hidden')) {
        this.closeMusicPicker();
        return true;
      }
      if (this.versusResultOverlay && !this.versusResultOverlay.classList.contains('hidden')) {
        this._exitVersusToHome();
        return true;
      }
      if (this.versusOverlay && !this.versusOverlay.classList.contains('hidden')) {
        this.closeVersus();
        return true;
      }
      if (this.cloudSaveOverlay && !this.cloudSaveOverlay.classList.contains('hidden')) {
        this.closeCloudSave();
        return true;
      }
      if (this.coinShopOverlay && !this.coinShopOverlay.classList.contains('hidden')) {
        this.closeCoinShop();
        return true;
      }
      if (this.wardrobeOverlay && !this.wardrobeOverlay.classList.contains('hidden')) {
        this.closeWardrobe();
        return true;
      }
      if (this.levelSelectOverlay && !this.levelSelectOverlay.classList.contains('hidden')) {
        this.closeLevelSelect();
        return true;
      }
      if (this.storyOverlay && !this.storyOverlay.classList.contains('hidden')) {
        this._closeStory();
        return true;
      }
      if (this.storyLibraryOverlay && !this.storyLibraryOverlay.classList.contains('hidden')) {
        this.closeStoryLibrary();
        return true;
      }
      if (!this.rewardAdOverlay.classList.contains('hidden')) {
        this._closeRewardAdOverlay();
        return true;
      }
      if (!this.coffeeOverlay.classList.contains('hidden')) {
        this.closeCoffeeModal();
        return true;
      }
      if (!this.boardOverlay.classList.contains('hidden')) {
        this.closeBoardModal();
        return true;
      }
      if (this.state === 'playing') {
        this.pauseGame();
        return true;
      }
      if (this.state === 'paused') {
        this.resumeGame();
        return true;
      }
      if (this.state === 'gameover') {
        this.goToMenu();
        return true;
      }
      return false;
    }

    _updateScoreUI(score, isBonus) {
      if (score === this.lastDisplayedScore && !isBonus) return;
      this.lastDisplayedScore = score;
      this.scoreEl.textContent = String(score);

      // Update live level progress bar on every point earned
      if (this.levelProgressFill) {
        const pct = this.currentLevel >= MAX_LEVEL ? 100 : ((score % POINTS_PER_LEVEL) / POINTS_PER_LEVEL) * 100;
        this.levelProgressFill.style.width = `${clamp(pct, 0, 100)}%`;
      }

      // Advance run level from chosen starting level (+1 Lv per 40 pts). Checkpoints save every 5 levels!
      const worldCap = this._getWorldMaxCap();
      const runLv = Math.min(worldCap, this.selectedStartLevel + Math.floor(score / POINTS_PER_LEVEL));
      if (runLv > this.maxReachedLevel) {
        this.maxReachedLevel = runLv;
        this._saveActiveWorldState();
      }
      if (runLv > this.currentLevel) {
        const prevTownId = this.activeTown ? this.activeTown.id : '';
        this.currentLevel = runLv;
        this._applyLevelEnvironment(runLv);
        audio.setMusicLevel(runLv + this.worldIndex * 111);
        const prof = getLevelProfile(runLv);
        const enteredNewTown = this.activeTown && this.activeTown.id !== prevTownId;

        const reachedCp =
          runLv >= worldCap
            ? worldCap
            : Math.floor(runLv / CHECKPOINT_INTERVAL) * CHECKPOINT_INTERVAL;
        if (reachedCp > this.checkpointLevel) {
          this.checkpointLevel = reachedCp;
          this.selectedStartLevel = reachedCp;
          this._saveActiveWorldState();
          audio.playCheckpoint();
          this._spawnBurst(this.orb.x, this.orb.y, ['#5dd8a8', '#ffcb57', '#ffffff'], 16, 55, 180, 'star');
          this.stageToast.textContent = `🚩 Checkpoint Lv. ${reachedCp} · ${this.activeTown.icon} ${this.activeTown.name}`;
          this.stageToast.style.color = '#1f8a60';
          this.stageToast.classList.add('show');
          this.toastTimer = 2.6;
        } else {
          const newCh =
            this.worldIndex === 0
              ? STORY_CHAPTERS.find((c) => c.unlockLv === runLv && c.id !== 'intro' && c.id !== 'close_book')
              : null;
          const milestone = this.worldIndex === 0 ? MILESTONE_LINES[runLv] : null;
          this.stageToast.textContent = newCh
            ? `📖 Chapter Unlocked: ${newCh.title}!`
            : milestone
            ? milestone
            : enteredNewTown
              ? `${this.activeTown.icon} ${this.activeTown.name} · ${this.activeWeather.icon} ${this.activeWeather.label}`
              : `Lv. ${runLv} · ${this.activeWeather.icon} ${this.activeWeather.label} · ${prof.featuredLabel}`;
          this.stageToast.style.color = newCh ? '#d45c8a' : '#7c67c9';
          this.stageToast.classList.add('show');
          this.toastTimer = newCh || milestone || enteredNewTown ? 2.6 : 1.7;
        }

        this._syncLevelUI();

        if (runLv >= worldCap && this.worldIndex === 0 && !this.endingSeen) {
          this.checkpointLevel = MAX_LEVEL;
          this._saveActiveWorldState();
          this._spawnBurst(this.orb.x, this.orb.y, ['#ffcb57', '#ff8da6', '#7bc6ff', '#ffffff'], 28, 80, 250, 'star');
          this.state = 'paused';
          this.pointerActive = false;
          audio.stopMusic();
          this._openStory('ending', false);
        } else if (this.worldIndex > 0 && [10, 50, 150, 300, 500, 700, 900, 999, 1500, 1999].includes(runLv)) {
          const ws = getWorldCheckpointStory(this.activeWorld, runLv);
          if (ws) {
            this._spawnBurst(this.orb.x, this.orb.y, ['#ffcb57', '#7bc6ff', '#ffffff'], 18, 60, 200, 'star');
            this.stageToast.textContent = `📖 ${ws.title}!`;
            this.stageToast.style.color = '#d45c8a';
            this.stageToast.classList.add('show');
            this.toastTimer = 2.6;
            if (runLv >= worldCap) {
              this.state = 'paused';
              this.pointerActive = false;
              audio.stopMusic();
              this._openStory('chapter', false, {
                chapterId: ws.voiceId || ws.id,
                pages: ws.pages,
                townId: this.activeWorld.id,
                unlockLv: runLv,
                onDone: () => this.goToMenu(),
              });
            }
          }
        }
      }

      // Gentle pop animation
      this.scoreEl.classList.remove('pop', 'bonus-pop');
      // Trigger reflow so animation restarts cleanly
      void this.scoreEl.offsetWidth;
      this.scoreEl.classList.add(isBonus ? 'bonus-pop' : 'pop');
      setTimeout(() => {
        this.scoreEl.classList.remove('pop', 'bonus-pop');
      }, isBonus ? 280 : 150);
    }

    _showStageToast(stage) {
      this.stageLabel.textContent = stage.label;
      this.stageDot.style.backgroundColor = stage.dotColor;
      this.stageDot.style.color = stage.dotColor;
      this.stagePill.classList.add('bump');
      setTimeout(() => this.stagePill.classList.remove('bump'), 260);

      this.stageToast.textContent = `${stage.label}!`;
      this.stageToast.style.color = stage.id === 'expert' ? '#e84f7b' : '#493b5c';
      this.stageToast.classList.add('show');
      this.toastTimer = 1.45;
      audio.playStageUp();
    }

    _spawnBurst(x, y, colors, count, speedMin = 65, speedMax = 210, kind = 'circle') {
      for (let i = 0; i < count; i++) {
        const a = Math.random() * Math.PI * 2;
        const spd = speedMin + Math.random() * (speedMax - speedMin);
        this.particles.push({
          x,
          y,
          vx: Math.cos(a) * spd,
          vy: Math.sin(a) * spd - 35,
          life: 0.45 + Math.random() * 0.42,
          maxLife: 0.45 + Math.random() * 0.42,
          size: kind === 'star' ? 5 + Math.random() * 5 : 4 + Math.random() * 5.5,
          color: colors[Math.floor(Math.random() * colors.length)],
          kind,
          rot: Math.random() * Math.PI * 2,
          rotSpeed: (Math.random() - 0.5) * 6,
          gravity: 220,
        });
      }
    }

    _triggerCollision(hitOb) {
      if (this.state !== 'playing') return;
      if (this.versusMode) {
        this._triggerVersusKo(hitOb);
        return;
      }
      this.state = 'hit';
      this.hitTimer = HIT_PAUSE_DURATION;
      this.orb.shocked = true;
      this.shakeMag = 11;
      this.pointerActive = false;
      this.pointerId = null;
      this.dragStartPtr = null;
      this.dragStartOrb = null;
      this.keys = { left: false, right: false, up: false, down: false };

      // Trigger juicy Pip bubble-starlight explosion!
      this.orbExplosion = {
        x: this.orb.x,
        y: this.orb.y,
        elapsed: 0,
        duration: HIT_PAUSE_DURATION + 0.14,
        shards: Array.from({ length: 12 }, (_, i) => {
          const a = (i / 12) * Math.PI * 2 + (Math.random() - 0.5) * 0.35;
          const spd = 115 + Math.random() * 145;
          return {
            x: this.orb.x,
            y: this.orb.y,
            vx: Math.cos(a) * spd,
            vy: Math.sin(a) * spd - 45,
            r: 5 + Math.random() * 6.5,
            color: i % 3 === 0 ? '#ff6f96' : i % 3 === 1 ? '#ffa6c2' : '#ffe3ed',
          };
        }),
      };

      // Cheeky caught expression on the obstacle/monster that tagged the orb!
      if (hitOb) {
        hitOb.expr = 'caught';
        hitOb.exprTimer = 0;
      }

      this._spawnBurst(
        this.orb.x,
        this.orb.y,
        ['#ff8da6', '#ffd166', '#7bc6ff', '#b39af8', '#ffffff'],
        30,
        95,
        320,
        'star'
      );
      this._spawnBurst(
        this.orb.x,
        this.orb.y,
        ['#ff9dbd', '#ffccd8', '#fff5d6', '#ffffff'],
        18,
        45,
        210,
        'circle'
      );

      audio.playHit();
      audio.stopMusic();
      triggerHaptic('hit');

      if (this.totalScore > this.bestScore) {
        this.bestScore = this.totalScore;
        this._saveBest(this.bestScore);
        this.newBestAchieved = true;
      }
      this._recordRun();
    }

    _showGameOver() {
      this.state = 'gameover';
      this.hud.classList.add('hidden');
      this.dragHint.classList.add('hidden');
      this.stageToast.classList.remove('show');

      this.finalScoreEl.textContent = String(this.totalScore);
      this.finalBestEl.textContent = String(this.bestScore);
      this.finalTimeEl.textContent = `${this.timeScore}s`;
      this.finalBonusEl.textContent = `+${this.bonusScore}`;
      this.newBestRibbon.classList.toggle('hidden', !this.newBestAchieved);

      // Players who already have a Cloud Save username or saved nickname don't need to tap Save again —
      // hide the input bar, attach name immediately, and show & highlight the last run right away!
      const knownNameRaw = (this.cloudSession && this.cloudSession.displayName) || this.savedNickname || '';
      const knownName = onlineBoard ? onlineBoard.sanitizeName(knownNameRaw) : String(knownNameRaw).trim().slice(0, 18);
      const nickBar = document.getElementById('nicknameBar');
      if (nickBar) nickBar.classList.toggle('hidden', Boolean(knownName));

      if (knownName) {
        const localEntry = this.currentRunId
          ? this.history.find((h) => h.id === this.currentRunId)
          : null;
        if (localEntry) {
          localEntry.nickname = knownName;
          this._saveHistory();
        }
        const curStage = getStageForTime(this.elapsed);
        this.pendingGlobalEntry = {
          id: this.currentGlobalEntryId || '__current_run__',
          nickname: knownName,
          score: this.totalScore,
          time: this.timeScore,
          bonus: this.bonusScore,
          stageLabel: curStage.label,
          stageColor: curStage.dotColor,
          ts: Date.now(),
        };
      }

      if (this.nicknameInput) {
        this.nicknameInput.value = knownName || '';
      }
      this.saveScoreBtn.disabled = false;
      this.saveScoreBtn.textContent = 'Save';
      this._setNicknameStatus('');

      this.setLeaderboardTab(onlineBoard && onlineBoard.isConfigured() ? 'global' : 'top');
      if (knownName && this.totalScore > 0) {
        this.submitCurrentScore({ silent: true, name: knownName });
      }
      this.activePower = null;
      this.laserHitY = null;
      this.novaRings = [];
      if (this.powerPill) this.powerPill.classList.add('hidden');
      this.continueBtn.classList.toggle('hidden', this.continueUsed);
      if (!this.continueUsed) {
        this.continueIcon.textContent = this.adsRemoved ? '♥' : '▶';
        this.continueLabel.textContent = this.adsRemoved ? 'Continue' : 'Watch Ad';
      }
      this.gameOverOverlay.classList.remove('hidden');
      this._syncStartBestUI();
      this._syncCloudUI();
      this._scheduleCloudSync(800);
      if (this.continueUsed) {
        // Only show automatic interstitial on final end (not right before offering a Continue)
        this._maybeShowInterstitialAd();
      }

      if (this.newBestAchieved && this.totalScore > 0) {
        audio.playNewBest();
      }
    }

    _loop(now) {
      const rawDt = (now - this.lastFrameTime) / 1000;
      this.lastFrameTime = now;
      if (!this.isSuspended && this.state !== 'paused') {
        const dt = Math.min(Math.max(rawDt, 0), 0.05);
        this._update(dt);
        this._render();
      }
      if (this.activeStory) {
        const sdt = Math.min(Math.max(rawDt, 0), 0.05);
        this.globalTime += sdt * (this.state === 'paused' ? 1 : 0);
        this.storyPageElapsed += sdt;
        if (this.storyAutoFill) {
          const pct = clamp((this.storyPageElapsed / this.storyAutoDuration) * 100, 0, 100);
          this.storyAutoFill.style.width = `${pct}%`;
        }
        this._renderStorySketch();
      }

      if (this.wardrobeOverlay && !this.wardrobeOverlay.classList.contains('hidden')) {
        this._renderWardrobePreview();
      }

      if (this.map && this.map.open) {
        const mdt = Math.min(Math.max(rawDt, 0), 0.05);
        this._updateWorldMap(mdt);
        this._renderWorldMap();
      }

      requestAnimationFrame((t) => this._loop(t));
    }

    _update(dt) {
      this.globalTime += dt;

      // Ambient clouds & sparkles (speed reacts to windy weather!)
      const stage = getStageForTime(this.state === 'playing' ? this.elapsed : 0);
      const wType = this.activeWeather ? this.activeWeather.type : 'sunny';
      const windyBoost = wType === 'windy' ? 1.85 : wType === 'sea_breeze' ? 1.3 : 1.0;
      const skySpeedMult = (this.state === 'playing' ? 1 + (STAGES.indexOf(stage) * 0.25) : 0.7) * windyBoost;
      this.envScroll += dt * (this.state === 'playing' ? 32 : 12);

      for (const c of this.clouds) {
        c.y += c.speed * skySpeedMult * dt;
        if (wType === 'windy') {
          c.x += 26 * dt;
          if (c.x > LOGICAL_W + 70) c.x = -70;
        }
        if (c.y > this.logicalH + 60) {
          c.y = -50;
          c.x = Math.random() * LOGICAL_W;
        }
      }
      for (const tw of this.twinkles) {
        tw.y += tw.speed * skySpeedMult * dt;
        tw.phase += dt * 2.8;
        if (tw.y > this.logicalH + 30) {
          tw.y = -20;
          tw.x = 18 + Math.random() * (LOGICAL_W - 36);
        }
      }

      // Update dynamic weather particles (rain / snow / sakura petals / wind / sea spray / starlight)
      const H = this.logicalH || 740;
      for (let i = 0; i < this.weatherParticles.length; i++) {
        const p = this.weatherParticles[i];
        p.phase += dt * 2.2;
        p.rot += p.rotSpeed * dt;
        if (wType === 'rainy') {
          p.x -= 64 * dt;
          p.y += (340 + p.speedY * 3.2) * dt;
        } else if (wType === 'snowy') {
          p.x += (Math.sin(p.phase) * 20 - 8) * dt;
          p.y += (42 + p.speedY * 0.65) * dt;
        } else if (wType === 'petals') {
          p.x += (Math.sin(p.phase * 0.9) * 34 + 26) * dt;
          p.y += (46 + p.speedY * 0.72) * dt;
        } else if (wType === 'windy') {
          p.x += (135 + p.speedY * 1.4) * dt;
          p.y += (Math.sin(p.phase * 1.4) * 26 + 22) * dt;
        } else if (wType === 'sea_breeze') {
          p.x += Math.sin(p.phase) * 22 * dt;
          p.y -= (18 + p.speedY * 0.45) * dt; // Rising shimmering sea spray bubbles
        } else if (wType === 'starfall') {
          p.x -= 28 * dt;
          p.y += (26 + p.speedY * 0.5) * dt;
        } else {
          // sunny & cloudy gentle floating warm motes
          p.x += Math.sin(p.phase * 0.7) * 14 * dt;
          p.y += (14 + p.speedY * 0.35) * dt;
        }

        if (p.y > H + 28) {
          p.y = -24;
          p.x = Math.random() * LOGICAL_W;
        } else if (p.y < -32) {
          p.y = H + 20;
          p.x = Math.random() * LOGICAL_W;
        }
        if (p.x > LOGICAL_W + 30) p.x = -24;
        else if (p.x < -30) p.x = LOGICAL_W + 24;
      }

      if (wType === 'windy' || wType === 'sea_breeze') {
        for (let i = 0; i < this.windLines.length; i++) {
          const wl = this.windLines[i];
          wl.phase += dt * 3;
          wl.x += wl.speed * (wType === 'windy' ? 1.25 : 0.75) * dt;
          if (wl.x > LOGICAL_W + wl.len + 20) {
            wl.x = -wl.len - 20 - Math.random() * 80;
            wl.y = 60 + Math.random() * (H - 120);
          }
        }
      }

      // Smoothly morph sky palette to the active level's random sky theme
      const targetTop = hexToRgb(this.activeTheme ? this.activeTheme.top : stage.skyTop);
      const targetBot = hexToRgb(this.activeTheme ? this.activeTheme.bottom : stage.skyBottom);
      const colorRate = 1 - Math.exp(-1.8 * dt);
      this.skyTopRgb.r = lerp(this.skyTopRgb.r, targetTop.r, colorRate);
      this.skyTopRgb.g = lerp(this.skyTopRgb.g, targetTop.g, colorRate);
      this.skyTopRgb.b = lerp(this.skyTopRgb.b, targetTop.b, colorRate);
      this.skyBottomRgb.r = lerp(this.skyBottomRgb.r, targetBot.r, colorRate);
      this.skyBottomRgb.g = lerp(this.skyBottomRgb.g, targetBot.g, colorRate);
      this.skyBottomRgb.b = lerp(this.skyBottomRgb.b, targetBot.b, colorRate);

      // Update blinking
      this.orb.blinkTimer -= dt;
      if (this.orb.blinkTimer <= 0) {
        this.orb.isBlinking = !this.orb.isBlinking;
        this.orb.blinkTimer = this.orb.isBlinking ? 0.13 : 2.2 + Math.random() * 2.6;
      }

      // Decay screen shake & toast & glow
      this.shakeMag = Math.max(0, this.shakeMag - dt * 36);
      this.bonusGlow = Math.max(0, this.bonusGlow - dt * 2.4);
      this.orb.auraFlash = Math.max(0, this.orb.auraFlash - dt * 2.6);

      if (this.toastTimer > 0) {
        this.toastTimer -= dt;
        if (this.toastTimer <= 0) {
          this.stageToast.classList.remove('show');
        }
      }

      // Update Pip explosion shards & shockwave if active
      if (this.orbExplosion) {
        const ex = this.orbExplosion;
        ex.elapsed += dt;
        for (let i = 0; i < ex.shards.length; i++) {
          const sh = ex.shards[i];
          sh.vy += 380 * dt;
          sh.x += sh.vx * dt;
          sh.y += sh.vy * dt;
          sh.vx *= Math.exp(-1.5 * dt);
        }
      }

      // Particles & floating texts always animate smoothly
      this._updateParticles(dt);

      if (this.state === 'start') {
        this._updatePet(dt);
        return;
      }

      if (this.state === 'hit') {
        this.hitTimer -= dt;
        if (this.hitTimer <= 0) {
          this._showGameOver();
        }
        return;
      }

      if (this.state === 'gameover') {
        return;
      }

      // ---- PLAYING STATE ----
      if (this.versusMode) {
        this._updateVersusPlaying(dt);
        if (this.versusMatchEnded) return;
      }
      this.elapsed += dt;

      // Difficulty stage check
      const currentStage = getStageForTime(this.elapsed);
      if (currentStage.id !== this.currentStageId) {
        this.currentStageId = currentStage.id;
        this._showStageToast(currentStage);
      }

      // Survival score: +1 every second survived (paused during 1.5s KO respawn)
      const newTimeScore = Math.floor(this.elapsed);
      if (newTimeScore > this.timeScore && (!this.versusMode || this.versusRespawnTimer <= 0)) {
        this.timeScore = newTimeScore;
        this.totalScore = this.timeScore + this.bonusScore;
        this._updateScoreUI(this.totalScore, false);
      }

      // Optional 2D keyboard steering (Arrow keys / WASD)
      const moveX = (this.keys.right ? 1 : 0) - (this.keys.left ? 1 : 0);
      const moveY = (this.keys.down ? 1 : 0) - (this.keys.up ? 1 : 0);
      const minY = 96 + ORB_RADIUS;
      const maxY = Math.max(minY + 40, this.logicalH - 28 - ORB_RADIUS);
      if (moveX !== 0 || moveY !== 0) {
        const inv = moveX !== 0 && moveY !== 0 ? 0.7071 : 1;
        this.orb.targetX = clamp(
          this.orb.targetX + moveX * inv * 390 * dt,
          WALL_PAD + ORB_RADIUS,
          LOGICAL_W - WALL_PAD - ORB_RADIUS
        );
        this.orb.targetY = clamp(
          this.orb.targetY + moveY * inv * 390 * dt,
          minY,
          maxY
        );
      }

      const routeModeEarly = (this.activeWorld && this.activeWorld.routeMode) || 'vertical';
      const gyroActive = routeModeEarly === 'tilt_3d' && this.gyroEnabled && this.gyroHasReading;
      if (gyroActive) {
        const gAlpha = 1 - Math.exp(-10 * dt);
        this.gyroSmoothX += (this.gyroRawX - this.gyroSmoothX) * gAlpha;
        this.gyroSmoothY += (this.gyroRawY - this.gyroSmoothY) * gAlpha;
        // Phone tilt steers Pip left/right (and gently forward/back) whenever not actively dragging!
        if (!this.pointerActive && (!this.versusMode || (this.versusRespawnTimer <= 0 && this.versusPushLockTimer <= 0))) {
          this.orb.targetX = clamp(
            this.orb.targetX + this.gyroSmoothX * 440 * dt,
            WALL_PAD + ORB_RADIUS,
            LOGICAL_W - WALL_PAD - ORB_RADIUS
          );
          this.orb.targetY = clamp(
            this.orb.targetY + this.gyroSmoothY * 180 * dt,
            minY,
            maxY
          );
        }
      } else {
        this.gyroSmoothX = lerp(this.gyroSmoothX, 0, 1 - Math.exp(-8 * dt));
        this.gyroSmoothY = lerp(this.gyroSmoothY, 0, 1 - Math.exp(-8 * dt));
      }

      // Smooth frame-rate independent 2D orb interpolation
      const visualR = ORB_RADIUS * this.orbScale;
      const minX = WALL_PAD + Math.min(visualR, ORB_RADIUS + 8);
      const maxX = LOGICAL_W - WALL_PAD - Math.min(visualR, ORB_RADIUS + 8);
      const prevX = this.orb.x;
      const prevY = this.orb.y;
      const smooth = 1 - Math.exp(-22 * dt);
      this.orb.x += (this.orb.targetX - this.orb.x) * smooth;
      this.orb.y += (this.orb.targetY - this.orb.y) * smooth;
      this.orb.x = clamp(this.orb.x, minX, maxX);
      this.orb.y = clamp(this.orb.y, minY, maxY);
      this.orb.vx = dt > 0 ? (this.orb.x - prevX) / dt : 0;
      this.orb.vy = dt > 0 ? (this.orb.y - prevY) / dt : 0;
      this.orb.lookX = lerp(this.orb.lookX, clamp(this.orb.vx / 130, -4, 4), 1 - Math.exp(-16 * dt));
      this.orb.lookY = lerp(this.orb.lookY, clamp(this.orb.vy / 150, -3, 3), 1 - Math.exp(-16 * dt));

      // Active power-up countdown & orb scaling
      this.rainbowHue = (this.rainbowHue + dt * 260) % 360;
      // Power-up countdown & finite duration guard (prevents everlasting/NaN timers!)
      this.rainbowHue = (this.rainbowHue + dt * 260) % 360;
      this.powerGraceTimer = Math.max(0, this.powerGraceTimer - dt);
      if (this.activePower) {
        const dur = Number.isFinite(this.activePower.duration) && this.activePower.duration > 0 ? this.activePower.duration : 6.5;
        if (!Number.isFinite(this.activePower.timer)) this.activePower.timer = 0;
        this.activePower.timer -= dt;
        const pct = clamp((this.activePower.timer / dur) * 100, 0, 100);
        if (this.powerBarFill) this.powerBarFill.style.width = `${pct}%`;
        if (this.activePower.timer <= 0) {
          const hadSmash = this._hasPowerEffect('rainbow') || this._hasPowerEffect('giant') || this._hasPowerEffect('rocket');
          this.activePower = null;
          this.laserHitY = null;
          this.novaRings = [];
          if (this.powerPill) this.powerPill.classList.add('hidden');
          if (hadSmash) {
            this.powerGraceTimer = 1.05; // Forgiving invulnerability blink when power ends
          }
        }
      }

      const targetScale = this._hasPowerEffect('giant')
        ? 2.12
        : this._hasPowerEffect('shrink')
        ? 0.62
        : 1;
      this.orbScale = lerp(this.orbScale, targetScale, 1 - Math.exp(-10 * dt));

      const routeMode = (this.activeWorld && this.activeWorld.routeMode) || 'vertical';
      const isHoriz = routeMode === 'horizontal';
      this.routeScroll += dt * (isHoriz ? 165 : 130);
      this.twinAngle += dt * 4.8;

      // Dynamic Camera Panning / 3D Tilt banking!
      if (routeMode === 'pan_route') {
        this.camPanX = Math.sin(this.globalTime * 0.42) * 24;
        this.camTilt = lerp(this.camTilt, Math.sin(this.globalTime * 0.42) * 0.025, 1 - Math.exp(-6 * dt));
      } else if (routeMode === 'tilt_3d') {
        const gTilt = this.gyroEnabled && this.gyroHasReading ? this.gyroSmoothX : 0;
        this.camPanX = lerp(this.camPanX, (this.orb.x - LOGICAL_W * 0.5) * -0.09 - gTilt * 26, 1 - Math.exp(-7 * dt));
        this.camTilt = lerp(this.camTilt, clamp(this.orb.vx / 2600 + gTilt * 0.095, -0.14, 0.14), 1 - Math.exp(-9 * dt));
      } else {
        this.camPanX = lerp(this.camPanX, 0, 1 - Math.exp(-8 * dt));
        this.camTilt = lerp(this.camTilt, 0, 1 - Math.exp(-8 * dt));
      }

      // Spawn collectible power-up bonuses from ALL 108 unique variants!
      this.powerupSpawnTimer -= dt;
      if (this.powerupSpawnTimer <= 0) {
        const variant = pickPowerVariant(this.worldIndex || 0, this.currentLevel || 0) || {
          type: POWERUP_TYPES[Math.floor(Math.random() * POWERUP_TYPES.length)],
          icon: '🌈',
          color: '#ff7fb8',
          tint: '#ffffff',
          name: 'Rainbow',
        };
        this.powerups.push({
          ...variant,
          x: isHoriz ? LOGICAL_W + 36 : 52 + Math.random() * (LOGICAL_W - 104),
          y: isHoriz ? 120 + Math.random() * (this.logicalH - 180) : -36,
          r: 21,
          speed: 132 + Math.random() * 28,
          phase: Math.random() * Math.PI * 2,
          dir: isHoriz ? 'left' : 'down',
        });
        this.powerupSpawnTimer = this.activePower ? 14.5 + Math.random() * 4.5 : 11.0 + Math.random() * 4.0;
      }

      // Update collectible power-ups (with Magnet pull!)
      const hasMagnet = this._hasPowerEffect('magnet');
      for (let i = this.powerups.length - 1; i >= 0; i--) {
        const pu = this.powerups[i];
        if (pu.dir === 'left') pu.x -= pu.speed * dt;
        else pu.y += pu.speed * dt;
        pu.phase += dt * 4.5;
        if (hasMagnet) {
          const dx = this.orb.x - pu.x;
          const dy = this.orb.y - pu.y;
          const d = Math.hypot(dx, dy);
          if (d > 4 && d < 240) {
            pu.x += (dx / d) * 290 * dt;
            pu.y += (dy / d) * 290 * dt;
          }
        }
        const collectDist = Math.hypot(this.orb.x - pu.x, this.orb.y - pu.y);
        if (collectDist < pu.r + ORB_RADIUS * Math.max(1, this.orbScale * 0.72) + 8) {
          this._activatePowerUp(pu, pu.x, pu.y);
          this.powerups.splice(i, 1);
          continue;
        }
        if (pu.y > this.logicalH + 60 || pu.x < -60) {
          this.powerups.splice(i, 1);
        }
      }

      // Nova Shockwave Pulses!
      if (this._hasPowerEffect('nova')) {
        this.novaTimer -= dt;
        if (this.novaTimer <= 0) {
          this.novaTimer = 1.35;
          this.novaRings.push({ x: this.orb.x, y: this.orb.y, r: 16, maxR: 138, life: 0.42, maxLife: 0.42, color: this.activePower.color || '#ffa94d' });
          audio.playPop();
          for (let i = this.obstacles.length - 1; i >= 0; i--) {
            const ob = this.obstacles[i];
            if (Math.hypot(ob.x - this.orb.x, ob.y - this.orb.y) < 132) {
              this._smashObstacle(ob, i, 'nova');
            }
          }
        }
      }
      for (let i = this.novaRings.length - 1; i >= 0; i--) {
        const nr = this.novaRings[i];
        nr.life -= dt;
        const p = 1 - Math.max(0, nr.life / nr.maxLife);
        nr.r = 16 + p * (nr.maxR - 16);
        if (nr.life <= 0) this.novaRings.splice(i, 1);
      }

      // Orbiting Twin Buddy smashes obstacles on contact!
      if (this._hasPowerEffect('twin')) {
        const tx = this.orb.x + Math.cos(this.twinAngle) * 48;
        const ty = this.orb.y + Math.sin(this.twinAngle) * 48;
        for (let i = this.obstacles.length - 1; i >= 0; i--) {
          if (distanceToObstacle(tx, ty, this.obstacles[i]) < 18) {
            this._smashObstacle(this.obstacles[i], i, 'twin');
          }
        }
      }

      // Rocket WIDE Shooter Cone blasts every obstacle in front of Pip!
      if (this._hasPowerEffect('rocket')) {
        const reach = 128;
        for (let i = this.obstacles.length - 1; i >= 0; i--) {
          const ob = this.obstacles[i];
          const dx = ob.x - this.orb.x;
          const dy = ob.y - this.orb.y;
          const obR = ob.kind === 'pill' ? Math.max(ob.w, ob.h) * 0.36 : ob.r || 22;
          if (isHoriz) {
            if (dx > -4 && dx < reach + obR) {
              const coneHalf = 28 + (Math.max(0, dx) / reach) * 62;
              if (Math.abs(dy) < coneHalf + obR) {
                this._smashObstacle(ob, i, 'rocket');
              }
            }
          } else {
            if (dy < 4 && -dy < reach + obR) {
              const coneHalf = 28 + (Math.max(0, -dy) / reach) * 62;
              if (Math.abs(dx) < coneHalf + obR) {
                this._smashObstacle(ob, i, 'rocket');
              }
            }
          }
        }
      }

      // Laser Beam auto-zaps obstacles upward (vertical) or rightward (horizontal run)!
      this.laserHitY = null;
      this.laserSoundTimer = Math.max(0, this.laserSoundTimer - dt);
      if (this._hasPowerEffect('laser')) {
        const beamHalfW = 14;
        let closestObIdx = -1;
        let closestMetric = isHoriz ? 9999 : -999;
        for (let i = 0; i < this.obstacles.length; i++) {
          const ob = this.obstacles[i];
          if (isHoriz) {
            if (ob.x < this.orb.x + 6 || ob.x > LOGICAL_W + 40) continue;
            const halfObH = ob.kind === 'pill' ? ob.h * 0.5 : (ob.r || 24);
            if (Math.abs(ob.y - this.orb.y) < halfObH + beamHalfW && ob.x < closestMetric) {
              closestMetric = ob.x;
              closestObIdx = i;
            }
          } else {
            if (ob.y > this.orb.y - 6 || ob.y < -30) continue;
            const halfObW = ob.kind === 'pill' ? ob.w * 0.5 : (ob.r || 24);
            if (Math.abs(ob.x - this.orb.x) < halfObW + beamHalfW && ob.y > closestMetric) {
              closestMetric = ob.y;
              closestObIdx = i;
            }
          }
        }
        if (closestObIdx >= 0) {
          const hitOb = this.obstacles[closestObIdx];
          this.laserHitY = isHoriz ? hitOb.x : hitOb.y;
          this._smashObstacle(hitOb, closestObIdx, 'laser');
        }
      }

      // Gentle glowing bubble trail
      this.orb.trailTimer -= dt;
      if (this.orb.trailTimer <= 0) {
        this.orb.trailTimer = 0.035;
        this.orb.trail.push({
          x: this.orb.x + (Math.random() - 0.5) * 8,
          y: this.orb.y + 4,
          r: (7 + Math.random() * 5) * Math.max(0.65, Math.min(1.4, this.orbScale)),
          life: 0.34,
          maxLife: 0.34,
        });
      }
      for (let i = this.orb.trail.length - 1; i >= 0; i--) {
        const tr = this.orb.trail[i];
        tr.life -= dt;
        if (isHoriz) tr.x -= 130 * dt;
        else tr.y += 110 * dt;
        if (tr.life <= 0) this.orb.trail.splice(i, 1);
      }

      // Hide drag hint gently after 4 seconds even without dragging (just in case)
      if (!this.hasDragged && this.elapsed > 4.2) {
        this._markDragged();
      }

      // Spawn obstacles (vertical OR horizontal runner depending on world routeMode!)
      this.spawnTimer -= dt;
      if (this.spawnTimer <= 0) {
        const pattern = this.spawner.spawn(this.elapsed, this.currentLevel + this.worldIndex * 10);
        for (const ob of pattern.obstacles) {
          if (isHoriz) {
            ob.dir = 'left';
            ob.vx = ob.speed * 0.92;
            ob.x = LOGICAL_W + 52 + Math.random() * 70;
            ob.y = clamp(120 + (ob.y < 0 ? Math.random() : 0.5) * (this.logicalH - 190), 116, this.logicalH - 68);
            ob.baseY = ob.y;
            ob.swayAmp = ob.swayAmp ? Math.min(34, ob.swayAmp * 0.6) : 0;
          }
          this.obstacles.push(ob);
        }
        if (pattern.gate && !isHoriz) {
          this.bonusGates.push(pattern.gate);
        }
        this.spawnTimer = getSmoothInterval(this.elapsed, this.currentLevel) * (pattern.cooldownMult || 1) * (isHoriz ? 0.88 : 1);
      }

      // Update obstacles & check collisions (with Freeze slow-mo & Vortex push!)
      const hasFreeze = this._hasPowerEffect('freeze');
      const hasVortex = this._hasPowerEffect('vortex');
      const freezeMult = hasFreeze ? 0.48 : 1;
      const isSmasher = this._hasPowerEffect('rainbow') || this._hasPowerEffect('giant') || this._hasPowerEffect('rocket');

      const isTilt3dGyro = (this.activeWorld && this.activeWorld.routeMode === 'tilt_3d') && this.gyroEnabled && this.gyroHasReading && Math.abs(this.gyroSmoothX) > 0.02;
      const obTiltShift = isTilt3dGyro ? this.gyroSmoothX * 92 * dt : 0;

      for (let i = this.obstacles.length - 1; i >= 0; i--) {
        const ob = this.obstacles[i];
        if (ob.dir === 'left') {
          ob.x -= (ob.vx || ob.speed) * freezeMult * dt;
          if (ob.swayAmp) {
            ob.swayPhase = (ob.swayPhase || 0) + (ob.swaySpeed || 1.6) * freezeMult * dt;
            ob.y = clamp(ob.baseY + Math.sin(ob.swayPhase) * ob.swayAmp, 110, this.logicalH - 54);
          }
        } else {
          ob.y += ob.speed * freezeMult * dt;
          if (obTiltShift !== 0) {
            // Phone tilt physically shifts 3D obstacles left/right together with Pip!
            if (typeof ob.baseX === 'number') {
              ob.baseX = clamp(ob.baseX + obTiltShift, 28, LOGICAL_W - 28);
            }
            ob.x = clamp(ob.x + obTiltShift, 28, LOGICAL_W - 28);
          }
          if (ob.swayAmp) {
            ob.swayPhase = (ob.swayPhase || 0) + (ob.swaySpeed || 1.6) * freezeMult * dt;
            ob.x = clamp(ob.baseX + Math.sin(ob.swayPhase) * ob.swayAmp, 24, LOGICAL_W - 24);
          }
        }
        if (hasVortex) {
          const dx = ob.x - this.orb.x;
          const dy = ob.y - this.orb.y;
          const d = Math.hypot(dx, dy);
          if (d > 8 && d < 125) {
            ob.x += (dx / d) * 165 * dt;
            ob.y += (dy / d) * 95 * dt;
          }
        }
        if (ob.rotSpeed) {
          ob.angle = (ob.angle || 0) + ob.rotSpeed * freezeMult * dt;
        }
        if (ob.x < -90) {
          this.obstacles.splice(i, 1);
          continue;
        }
        if (
          ob.kind === 'circle' ||
          ob.kind === 'monster_blob' ||
          ob.kind === 'monster_puffer' ||
          ob.kind === 'monster_bat' ||
          ob.kind === 'monster_kitsune' ||
          ob.kind === 'monster_jelly' ||
          ob.kind === 'monster_slime_king' ||
          ob.kind === 'monster_yeti'
        ) {
          ob.pulsePhase = (ob.pulsePhase || 0) + dt * 3.8;
          ob.monsterPhase = (ob.monsterPhase || 0) + dt * 4.6;
          ob.wingPhase = (ob.wingPhase || 0) + dt * 11.5;
          ob.renderR = ob.r * (1 + Math.sin(ob.pulsePhase) * (ob.pulseAmp || 0));
        }
        if (ob.kind === 'monster_cyclops') {
          ob.monsterPhase = (ob.monsterPhase || 0) + dt * 4.4;
        }

        const dist = distanceToObstacle(this.orb.x, this.orb.y, ob);
        const effectiveHitR = isSmasher
          ? ORB_RADIUS * this.orbScale * 0.94
          : this._hasPowerEffect('shrink')
          ? this.orb.hitRadius * 0.62
          : this.orb.hitRadius;

        if (dist < effectiveHitR) {
          if (this.versusMode && (this.versusRespawnTimer > 0 || this.versusShieldTimer > 0)) {
            continue;
          }
          if (isSmasher) {
            this._smashObstacle(ob, i, this.activePower.type);
            continue;
          }
          if (this.powerGraceTimer > 0) {
            // Safe blinking grace window right as power-up ends
            continue;
          }
          // Shield power-up blocks 1 fatal clash with a shockwave blast!
          if (this.activePower && (this.activePower.shieldCharges || 0) > 0) {
            this.activePower.shieldCharges -= 1;
            if (this.activePower.shieldCharges <= 0 && this.activePower.effects) {
              this.activePower.effects = this.activePower.effects.filter((k) => k !== 'shield');
            }
            this.powerGraceTimer = 1.6;
            this.shakeMag = 8;
            audio.playPowerUp();
            triggerHaptic('bonus');
            this.novaRings.push({ x: this.orb.x, y: this.orb.y, r: 18, maxR: 150, life: 0.45, maxLife: 0.45, color: '#5dd8a8' });
            this.obstacles.splice(i, 1);
            this.floatingTexts.push({ x: clamp(this.orb.x, 60, LOGICAL_W - 60), y: this.orb.y - 34, text: '🛡️ BLOCKED!', life: 0.95, maxLife: 0.95, color: '#1f8a60' });
            continue;
          }
          this._triggerCollision(ob);
          return;
        }

        // Track closest approach distance so pass/miss reactions reflect how close the dodge was!
        ob.minDist = Math.min(ob.minDist ?? 999, dist);

        // Smooth eye gaze toward player orb
        const targetLookX = clamp((this.orb.x - ob.x) / 38, -3.5, 3.5);
        const targetLookY = clamp((this.orb.y - ob.y) / 55, -2.2, 2.2);
        const gazeRate = 1 - Math.exp(-10 * dt);
        ob.lookX = lerp(ob.lookX || 0, targetLookX, gazeRate);
        ob.lookY = lerp(ob.lookY || 0, targetLookY, gazeRate);

        // Animated expression transitions (idle -> alert -> missed_close / missed_safe)
        if (!ob.expr) ob.expr = 'idle';
        ob.exprTimer = (ob.exprTimer || 0) + dt;

        if (!ob.passedOrb && ob.y > this.orb.y + (ob.r || ob.h * 0.5) * 0.65) {
          ob.passedOrb = true;
          ob.exprTimer = 0;
          if (ob.minDist < this.orb.hitRadius + 44) {
            ob.expr = 'missed_close';
            // Cute dramatic sweat puff when narrowly dodged!
            this._spawnBurst(ob.x, ob.y - 8, ['#b8e4ff', '#ffffff'], 4, 24, 68, 'circle');
          } else {
            ob.expr = 'missed_safe';
          }
        } else if (!ob.passedOrb) {
          const dy = this.orb.y - ob.y;
          const dx = Math.abs(this.orb.x - ob.x);
          if (dy > -10 && dy < 170 && dx < 115) {
            ob.expr = 'alert';
          } else if (ob.expr === 'alert' && dx >= 135) {
            ob.expr = 'idle';
          }
        }

        // Subtle near-miss sparkle puff around player (pure visual delight, no score change)
        if (!ob.nearMissed && dist < this.orb.hitRadius + 16 && ob.y > this.orb.y - 30) {
          ob.nearMissed = true;
          this._spawnBurst(this.orb.x, this.orb.y - 12, ['#ffffff', '#fff0b3'], 3, 25, 70, 'circle');
        }

        if (ob.y > this.logicalH + 140) {
          this.obstacles.splice(i, 1);
        }
      }

      // Update special +5 bonus gates
      for (let i = this.bonusGates.length - 1; i >= 0; i--) {
        const g = this.bonusGates[i];
        g.y += g.speed * dt;
        g.starPulse += dt * 4.2;

        // Award +5 when the player successfully passes through the special gate row
        if (!g.awarded && g.y > this.orb.y + 12) {
          g.awarded = true;
          this.bonusScore += g.bonusValue;
          this.totalScore = this.timeScore + this.bonusScore;
          this.bonusGlow = 1;
          this.orb.auraFlash = 1;
          this._updateScoreUI(this.totalScore, true);
          audio.playBonus();
          triggerHaptic('bonus');

          this._spawnBurst(
            this.orb.x,
            this.orb.y - 10,
            ['#ffcb57', '#ffe88a', '#ffffff', '#ff96b0'],
            16,
            60,
            210,
            'star'
          );

          this.floatingTexts.push({
            x: clamp(this.orb.x, 56, LOGICAL_W - 56),
            y: this.orb.y - 36,
            text: '+5',
            life: 0.95,
            maxLife: 0.95,
          });
        }

        if (g.y > this.logicalH + 160) {
          this.bonusGates.splice(i, 1);
        }
      }
    }

    _updateParticles(dt) {
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.life -= dt;
        if (p.life <= 0) {
          this.particles.splice(i, 1);
          continue;
        }
        p.vy += p.gravity * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.rot += p.rotSpeed * dt;
      }

      for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
        const ft = this.floatingTexts[i];
        ft.life -= dt;
        ft.y -= 62 * dt;
        if (ft.life <= 0) {
          this.floatingTexts.splice(i, 1);
        }
      }
    }

    _hasPowerEffect(key) {
      if (!this.activePower) return false;
      const effects = this.activePower.effects;
      if (Array.isArray(effects)) return effects.includes(key);
      return this.activePower.type === key;
    }

    _activatePowerUp(variantOrType, x, y) {
      const incoming =
        variantOrType && typeof variantOrType === 'object'
          ? variantOrType
          : pickPowerVariant(this.worldIndex || 0, this.currentLevel || 0) || {
              id: variantOrType,
              type: variantOrType,
              name: POWERUP_CONFIG[variantOrType]?.label || variantOrType,
              shortName: POWERUP_CONFIG[variantOrType]?.label || variantOrType,
              icon: POWERUP_CONFIG[variantOrType]?.icon || '✨',
              color: POWERUP_CONFIG[variantOrType]?.color || '#ff7fb8',
              duration: POWERUP_CONFIG[variantOrType]?.duration || 6.5,
              scoreMult: 1.5,
            };

      const wasActive = Boolean(this.activePower);
      const fused = fusePowerVariants(this.activePower, incoming) || {
        ...incoming,
        timer: incoming.duration || 6.5,
        effects: [incoming.type],
        isFusion: false,
      };
      this.activePower = fused;
      this.powerGraceTimer = 0;
      if (!wasActive) {
        this.smashCombo = 0;
        this.novaTimer = 0.25;
      }
      this.orb.auraFlash = 1;
      this.shakeMag = Math.max(this.shakeMag, fused.isFusion ? 8.0 : 4.5);

      this.powerIcon.textContent = fused.icon;
      this.powerName.textContent = fused.isFusion
        ? `${fused.name} ${fused.scoreMult}×`
        : fused.name;
      this.powerBarFill.style.width = '100%';
      this.powerPill.className = `power-pill ${fused.type}${fused.isFusion ? ' is-fusion' : ''}`;

      if (fused.isFusion) {
        audio.playNewBest();
        triggerHaptic('bonus');
        this.stageToast.textContent = `⚗️ FUSION! ${fused.name} · ${fused.scoreMult}× PTS!`;
        this.stageToast.style.color = '#d97706';
        this.stageToast.classList.add('show');
        this.toastTimer = 2.0;
        this.novaRings.push({ x: this.orb.x, y: this.orb.y, r: 16, maxR: 165, life: 0.45, maxLife: 0.45, color: fused.color });
      } else {
        audio.playPowerUp();
        triggerHaptic('bonus');
      }

      const colors = fused.isFusion
        ? [fused.color, '#ffcb47', '#ffffff', '#ff7fb8', '#78f5e6']
        : [fused.color, fused.tint || '#ffffff', '#ffffff', '#ffda66'];
      this._spawnBurst(x, y, colors, fused.isFusion ? 28 : 20, 75, fused.isFusion ? 260 : 220, 'star');
      this.floatingTexts.push({
        x: clamp(x, 82, LOGICAL_W - 82),
        y: y - 28,
        text: fused.isFusion ? `⚗️ ${fused.name}!` : `${fused.icon} ${fused.name}!`,
        life: fused.isFusion ? 1.35 : 1.05,
        maxLife: fused.isFusion ? 1.35 : 1.05,
        color: fused.isFusion ? '#d97706' : fused.color,
      });
    }

    _smashObstacle(ob, index, sourceType) {
      const pal = ob.color;
      const meta = ob.isSpecial
        ? { pts: 5, color: '#d48c00', badge: '★' }
        : SMASH_SCORES[ob.kind] || { pts: 2, color: '#ff6f96', badge: '' };
      const mult = this.activePower ? Math.max(1, this.activePower.scoreMult || 1) : 1;
      const pts = Math.round(meta.pts * mult);
      this.obstacles.splice(index, 1);
      this.smashCombo += 1;
      this.bonusScore += pts;
      this.totalScore = this.timeScore + this.bonusScore;
      this._updateScoreUI(this.totalScore, true);
      const bigHit = pts >= 8;
      this.shakeMag = Math.max(this.shakeMag, bigHit ? 7.5 : sourceType === 'laser' ? 3.5 : 5.5);

      if (sourceType === 'laser') {
        if (this.laserSoundTimer <= 0) {
          audio.playLaser();
          this.laserSoundTimer = 0.08;
        }
      } else {
        audio.playSmash(this.smashCombo);
      }
      triggerHaptic(bigHit ? 'bonus' : 'tap');

      this._spawnBurst(
        ob.x,
        ob.y,
        bigHit
          ? [pal.fill, '#ffcb47', '#ffffff', '#ff8da6']
          : [pal.fill, pal.shine, '#ffffff', '#e0f7ff'],
        bigHit ? 20 : 14,
        65,
        bigHit ? 260 : 215,
        'star'
      );
      this.floatingTexts.push({
        x: clamp(ob.x, 46, LOGICAL_W - 46),
        y: ob.y - 12,
        text: meta.badge ? `+${pts} ${meta.badge}` : `+${pts}`,
        life: bigHit ? 0.92 : 0.74,
        maxLife: bigHit ? 0.92 : 0.74,
        color: meta.color,
      });
    }

    // ---- Live Tamagotchi Pet Logic (Start Screen) ----

    _spawnPetBubble(text, color = '#ff6b91', offsetX = 0, offsetY = -28, size = 16) {
      if (!this.pet) return;
      this.pet.bubbles.push({
        x: this.orb.x + offsetX + (Math.random() - 0.5) * 14,
        y: this.orb.y + offsetY,
        vx: (Math.random() - 0.5) * 20,
        vy: -36 - Math.random() * 18,
        text,
        color,
        life: 1.05 + Math.random() * 0.35,
        maxLife: 1.05 + Math.random() * 0.35,
        size,
      });
    }

    _handlePetPointerDown(lx, ly) {
      const p = this.pet;
      if (!p) return;
      const dist = Math.hypot(lx - this.orb.x, ly - this.orb.y);
      p.lastPetX = lx;

      if (dist < ORB_RADIUS * 2.9) {
        // Direct touch/poke on the cute pink ball!
        triggerHaptic('tap');

        // Waking up from a nap!
        if (p.activity === 'nap') {
          p.activity = 'surprised';
          p.elapsed = 0;
          p.timer = 1.25;
          p.jumpVy = -210;
          p.squishX = 0.82;
          p.squishY = 1.24;
          p.pokeCount = 1;
          p.pokeResetTimer = 2.0;
          this._spawnPetBubble('!', '#ff6f96', 14, -26, 20);
          audio.playPetWake();
          return;
        }

        // Rapid poking combo -> playful dizzy twirl!
        p.pokeCount += 1;
        p.pokeResetTimer = 2.1;

        if (p.pokeCount >= 5) {
          p.activity = 'dizzy';
          p.elapsed = 0;
          p.timer = 2.3;
          p.pokeCount = 0;
          p.jumpVy = -140;
          this._spawnPetBubble('@', '#9b7cf5', 14, -28, 17);
          this._spawnBurst(this.orb.x, this.orb.y, ['#ffd166', '#b39af8', '#ff8da6', '#ffffff'], 10, 45, 130, 'star');
          audio.playPetGiggle();
          return;
        }

        // Pick a cute random reaction expression
        const reactions = ['love', 'tickle', 'boop', 'wink'];
        const chosen = reactions[Math.floor(Math.random() * reactions.length)];
        p.activity = chosen;
        p.elapsed = 0;
        p.timer = chosen === 'love' ? 1.9 : 1.5;
        p.jumpVy = chosen === 'boop' ? -200 : -155;
        p.squishX = 1.28;
        p.squishY = 0.76;
        this.orb.auraFlash = chosen === 'love' ? 0.85 : 0.45;

        if (chosen === 'love') {
          this._spawnPetBubble('♥', '#ff5e8a', 0, -30, 19);
          this._spawnPetBubble('♥', '#ff9ab8', 16, -22, 13);
          this._spawnBurst(this.orb.x, this.orb.y, ['#ff9ab8', '#ffd6e4', '#ffffff'], 8, 35, 110, 'circle');
          audio.playPetHappy();
        } else if (chosen === 'tickle') {
          this._spawnPetBubble('~', '#ff8da6', -18, -22, 16);
          this._spawnPetBubble('♪', '#7c67c9', 16, -24, 15);
          audio.playPetGiggle();
        } else if (chosen === 'wink') {
          this._spawnPetBubble('★', '#ffbe3d', 15, -26, 16);
          this._spawnBurst(this.orb.x, this.orb.y, ['#ffe07d', '#ffffff', '#ffb3cb'], 8, 35, 105, 'star');
          audio.playPetHappy();
        } else {
          this._spawnPetBubble('!', '#ff6f96', 12, -26, 18);
          audio.playPetBoop();
        }
      } else {
        // Tap anywhere on the home screen -> Pip happily flies right to you in 2D!
        p.following = true;
        p.isPetting = false;
        p.targetX = clamp(lx, 34, LOGICAL_W - 34);
        p.targetY = clamp(ly, 68, Math.max(120, this.logicalH - 52));
        if (p.curY === null) p.curY = this.orb.y;
        p.activity = 'wander';
        p.elapsed = 0;
        p.timer = 3.2;
        p.jumpVy = -95;
        p.squishX = 0.88;
        p.squishY = 1.14;
        this._spawnPetBubble(Math.random() < 0.5 ? '✨' : '♥', '#ff8da6', 0, -28, 14);
        this._spawnBurst(p.targetX, p.targetY, ['#ffffff', '#ffd6e4', '#b8e8ff'], 6, 20, 68, 'star');
        audio.playPop();
      }
    }

    _handlePetPointerMove(lx, ly) {
      const p = this.pet;
      if (!p) return;
      const clampedX = clamp(lx, 34, LOGICAL_W - 34);
      const clampedY = clamp(ly, 68, Math.max(120, this.logicalH - 52));
      const dist = Math.hypot(lx - this.orb.x, ly - this.orb.y);
      // If user is already guiding Pip around, smoothly follow anywhere in 2D!
      if (p.following || dist >= ORB_RADIUS * 2.8) {
        p.following = true;
        p.isPetting = false;
        p.targetX = clampedX;
        p.targetY = clampedY;
        if (p.curY === null) p.curY = this.orb.y;
        p.activity = 'wander';
        p.timer = 3.0;
        return;
      }
      if (Math.abs(lx - p.lastPetX) > 4) {
        p.isPetting = true;
        p.activity = 'pet';
        p.elapsed = 0;
        p.timer = 0.7;
        p.lastPetX = lx;
        this.orb.auraFlash = Math.min(0.65, this.orb.auraFlash + 0.08);
        p.lastPetBubbleTimer -= 0.05;
        if (p.lastPetBubbleTimer <= 0) {
          p.lastPetBubbleTimer = 0.28;
          this._spawnPetBubble('♥', '#ff7da4', (Math.random() - 0.5) * 20, -28, 15);
        }
      }
    }

    _pickNextPetActivity() {
      const p = this.pet;
      const pool = ['hop', 'nap', 'sing', 'wander', 'spin', 'snack', 'idle'];
      let next = pool[Math.floor(Math.random() * pool.length)];
      if (next === p.activity) {
        next = pool[(pool.indexOf(next) + 1) % pool.length];
      }
      p.activity = next;
      p.elapsed = 0;
      p.spinAngle = 0;
      p.snack = null;

      const baseY = this.logicalH * 0.47;
      if (next === 'idle') {
        p.timer = 2.4 + Math.random() * 2.0;
        p.targetX = LOGICAL_W * 0.5 + (Math.random() - 0.5) * 56;
        p.targetY = baseY + (Math.random() - 0.5) * 28;
      } else if (next === 'hop') {
        p.timer = 2.2;
        p.jumpVy = -190;
      } else if (next === 'nap') {
        p.timer = 4.6 + Math.random() * 2.0;
        p.bubbleTimer = 0.2;
      } else if (next === 'sing') {
        p.timer = 3.4;
        p.bubbleTimer = 0.15;
      } else if (next === 'wander') {
        p.timer = 3.2;
        p.targetX = 86 + Math.random() * (LOGICAL_W - 172);
        p.targetY = clamp(baseY + (Math.random() - 0.5) * 140, 110, this.logicalH - 130);
      } else if (next === 'spin') {
        p.timer = 1.65;
        p.jumpVy = -160;
        this._spawnBurst(this.orb.x, this.orb.y, ['#ff9ab8', '#ffd166', '#7bc6ff', '#ffffff'], 10, 40, 120, 'star');
      } else if (next === 'snack') {
        p.timer = 3.4;
        const fromLeft = Math.random() < 0.5;
        const sx = clamp(this.orb.x + (fromLeft ? -74 : 74), 76, LOGICAL_W - 76);
        p.targetX = sx;
        p.snack = {
          x: sx,
          y: this.logicalH * 0.47 - 4,
          color: ['#ff8da6', '#ffd166', '#6ee0b2'][Math.floor(Math.random() * 3)],
          eaten: false,
        };
      }
    }

    _updatePet(dt) {
      const p = this.pet;
      if (!p) return;
      p.elapsed += dt;
      p.timer -= dt;
      if (p.pokeResetTimer > 0) {
        p.pokeResetTimer -= dt;
        if (p.pokeResetTimer <= 0) p.pokeCount = 0;
      }

      const baseY = this.logicalH * 0.47;
      if (p.curY === null) p.curY = baseY;
      if (p.targetY === null) p.targetY = baseY;

      // Simple spring gravity for cute pet hops!
      if (p.jumpOffsetY < 0 || p.jumpVy < 0) {
        p.jumpVy += 680 * dt;
        p.jumpOffsetY += p.jumpVy * dt;
        if (p.jumpOffsetY >= 0) {
          p.jumpOffsetY = 0;
          p.jumpVy = 0;
          p.squishX = 1.2;
          p.squishY = 0.82;
          // Auto second little hop during 'hop' activity
          if (p.activity === 'hop' && p.timer > 0.65) {
            p.jumpVy = -165;
            this._spawnBurst(this.orb.x, this.orb.y + 16, ['#ffffff', '#ffd6e4'], 4, 22, 65, 'circle');
          }
        }
      }

      // Smooth squish recovery
      const sqRate = 1 - Math.exp(-11 * dt);
      p.squishX = lerp(p.squishX, 1, sqRate);
      p.squishY = lerp(p.squishY, 1, sqRate);

      // Free 2D movement & activity animations on the home screen!
      const prevX = this.orb.x;
      const prevY = p.curY;
      if (p.activity === 'wander' || p.activity === 'snack' || p.activity === 'idle') {
        const rate = p.following ? 7.8 : p.activity === 'snack' ? 4.2 : 2.6;
        const moveRate = 1 - Math.exp(-rate * dt);
        this.orb.x += (p.targetX - this.orb.x) * moveRate;
        const desiredY = p.activity === 'snack' ? baseY : p.targetY;
        p.curY += (desiredY - p.curY) * moveRate;
        this.orb.lookX = clamp((p.targetX - this.orb.x) * 0.08, -3.8, 3.8);
        // Gentle sparkle trail while Pip zooms toward your touch!
        if (Math.hypot(this.orb.x - prevX, p.curY - prevY) > 1.6) {
          p.followTrailTimer -= dt;
          if (p.followTrailTimer <= 0) {
            p.followTrailTimer = 0.075;
            this._spawnBurst(this.orb.x, this.orb.y + 4, ['#ffffff', '#ffd6e4'], 1, 8, 28, 'circle');
          }
        }
      } else if (p.activity === 'sing') {
        this.orb.x += Math.sin(p.elapsed * 5.2) * 18 * dt;
        this.orb.lookX = Math.sin(p.elapsed * 5.2) * 2.5;
        p.bubbleTimer -= dt;
        if (p.bubbleTimer <= 0) {
          p.bubbleTimer = 0.62;
          this._spawnPetBubble(Math.random() < 0.5 ? '♪' : '♫', '#7d66e8', 0, -28, 17);
        }
      } else if (p.activity === 'nap') {
        this.orb.lookX = 0;
        p.bubbleTimer -= dt;
        if (p.bubbleTimer <= 0) {
          p.bubbleTimer = 1.05;
          this._spawnPetBubble('z', '#9b8ec4', 10, -24, 15);
        }
      } else if (p.activity === 'spin') {
        p.spinAngle = Math.min(Math.PI * 2, p.elapsed * Math.PI * 2.2);
      } else if (p.activity === 'tickle') {
        this.orb.x += Math.sin(p.elapsed * 42) * 32 * dt;
      } else {
        this.orb.lookX = lerp(this.orb.lookX, 0, 1 - Math.exp(-8 * dt));
      }

      this.orb.x = clamp(this.orb.x, 34, LOGICAL_W - 34);
      p.curY = clamp(p.curY, 68, Math.max(120, this.logicalH - 52));
      this.orb.vx = dt > 0 ? (this.orb.x - prevX) / dt : 0;

      // Snack munching moment!
      if (p.activity === 'snack' && p.snack && !p.snack.eaten && Math.abs(this.orb.x - p.snack.x) < 18) {
        p.snack.eaten = true;
        p.jumpVy = -120;
        p.squishX = 1.24;
        p.squishY = 0.8;
        this._spawnPetBubble('♥', '#ff5e8a', 0, -28, 17);
        this._spawnBurst(p.snack.x, p.snack.y, [p.snack.color, '#ffffff'], 8, 30, 95, 'circle');
        audio.playPetHappy();
      }

      const idleBob = p.activity === 'nap' ? Math.sin(this.globalTime * 1.8) * 3 + 4 : Math.sin(this.globalTime * 2.6) * 7;
      this.orb.y = p.curY + idleBob + p.jumpOffsetY;

      // Floating pet bubbles
      for (let i = p.bubbles.length - 1; i >= 0; i--) {
        const b = p.bubbles[i];
        b.life -= dt;
        b.x += b.vx * dt + Math.sin(this.globalTime * 5 + i) * 10 * dt;
        b.y += b.vy * dt;
        if (b.life <= 0) p.bubbles.splice(i, 1);
      }

      if (p.timer <= 0 && !p.isPetting) {
        this._pickNextPetActivity();
      }
    }

    _renderPetExtras(ctx) {
      const p = this.pet;
      if (this.state !== 'start' || !p) return;

      // Floating mini candy snack!
      if (p.snack && !p.snack.eaten) {
        ctx.save();
        ctx.translate(p.snack.x, p.snack.y + Math.sin(this.globalTime * 6) * 3);
        ctx.fillStyle = p.snack.color;
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, 8.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        // Cute leaf sprout
        ctx.fillStyle = '#5dd8a8';
        ctx.beginPath();
        ctx.ellipse(3, -9, 4.5, 2.5, -0.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Orbiting dizzy stars when poked rapidly!
      if (p.activity === 'dizzy') {
        for (let i = 0; i < 3; i++) {
          const a = this.globalTime * 6 + (i * Math.PI * 2) / 3;
          const sx = this.orb.x + Math.cos(a) * 28;
          const sy = this.orb.y - 24 + Math.sin(a) * 8;
          ctx.save();
          ctx.fillStyle = '#ffcb47';
          drawStar(ctx, sx, sy, 4, 6.5, 2.8, a);
          ctx.fill();
          ctx.restore();
        }
      }

      // Floating z / ♪ / ♥ / ! / ? bubbles
      for (const b of p.bubbles) {
        const t = clamp(b.life / b.maxLife, 0, 1);
        ctx.save();
        ctx.globalAlpha = Math.min(1, t * 1.45);
        ctx.font = `700 ${Math.round(b.size * (0.85 + (1 - t) * 0.35))}px Fredoka, ui-rounded, sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.lineWidth = 3.5;
        ctx.strokeStyle = '#ffffff';
        ctx.strokeText(b.text, b.x, b.y);
        ctx.fillStyle = b.color;
        ctx.fillText(b.text, b.x, b.y);
        ctx.restore();
      }
    }

    _render() {
      const ctx = this.ctx;
      ctx.save();
      ctx.scale(this.dpr * this.scale, this.dpr * this.scale);

      // Gentle hit screen shake + dynamic camera pan/3D tilt!
      if (this.shakeMag > 0.2) {
        const sx = (Math.random() - 0.5) * this.shakeMag;
        const sy = (Math.random() - 0.5) * this.shakeMag;
        ctx.translate(sx, sy);
      }

      // Soft pastel sky gradient
      const bg = ctx.createLinearGradient(0, 0, 0, this.logicalH);
      bg.addColorStop(0, rgbCss(this.skyTopRgb));
      bg.addColorStop(1, rgbCss(this.skyBottomRgb));
      ctx.fillStyle = bg;
      ctx.fillRect(-40, -40, LOGICAL_W + 80, this.logicalH + 80);

      // Subtle camera transform for Panning Route & 3D Tilt Route worlds!
      const routeMode = (this.activeWorld && this.activeWorld.routeMode) || 'vertical';
      if (this.state === 'playing' && (Math.abs(this.camPanX) > 0.2 || Math.abs(this.camTilt) > 0.001)) {
        ctx.save();
        ctx.translate(LOGICAL_W * 0.5 + this.camPanX * 0.5, this.logicalH * 0.5);
        ctx.rotate(this.camTilt);
        ctx.translate(-LOGICAL_W * 0.5, -this.logicalH * 0.5);
      }

      // Subtle bonus celebration flash tint
      if (this.bonusGlow > 0.01) {
        ctx.fillStyle = `rgba(255, 224, 128, ${this.bonusGlow * 0.22})`;
        ctx.fillRect(-40, -40, LOGICAL_W + 80, this.logicalH + 80);
      }

      // Ambient clouds + world/town scenery + 3D depth grid / horizontal speedlines
      this._renderClouds(ctx);
      if (this.activeWorld && this.activeWorld.index > 0) {
        this._renderWorldAmbient(ctx, this.activeWorld);
      } else {
        this._renderTownEnvironment(ctx);
      }
      if (routeMode === 'tilt_3d' && this.state === 'playing') {
        this._render3DRouteOverlay(ctx, this.activeWorld);
      } else if (routeMode === 'horizontal' && this.state === 'playing') {
        this._renderHorizontalLines(ctx, this.activeWorld);
      }
      this._renderTwinkles(ctx);
      this._renderWeather(ctx);

      // Subtle freeze frost overlay when Freeze power-up is active
      if (this._hasPowerEffect('freeze')) {
        ctx.save();
        ctx.fillStyle = 'rgba(180, 232, 255, 0.2)';
        ctx.fillRect(-40, -40, LOGICAL_W + 80, this.logicalH + 80);
        ctx.restore();
      }

      // Subtle play boundary glow rails (very soft & cute)
      this._renderArenaRails(ctx);

      // Special bonus gate guides (behind obstacles)
      this._renderBonusGates(ctx);

      // Nova shockwave pulse rings
      for (const nr of this.novaRings) {
        ctx.save();
        ctx.globalAlpha = clamp(nr.life / nr.maxLife, 0, 1) * 0.72;
        ctx.strokeStyle = nr.color;
        ctx.lineWidth = 6 * (nr.life / nr.maxLife) + 2;
        ctx.beginPath();
        ctx.arc(nr.x, nr.y, nr.r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // Cute laser beam shooting up (vertical) or right (horizontal run)!
      this._renderLaserBeam(ctx);

      // Obstacles
      for (const ob of this.obstacles) {
        this._renderObstacle(ctx, ob);
      }

      // Collectible power-up orbs (108 unique variants!)
      this._renderPowerUps(ctx);

      // Orb trail, ALL 12 power-up custom visual effects & player orb
      this._renderTrail(ctx);
      if (this.state === 'playing' && this.activePower) {
        this._renderAllPowerEffects(ctx, routeMode === 'horizontal');
      }
      if (this.versusMode) {
        this._renderVersusRivals(ctx);
      }
      if (!this.versusMode || this.versusRespawnTimer <= 0) {
        this._renderOrb(ctx);
      }
      this._renderOrbExplosion(ctx);
      this._renderPetExtras(ctx);

      if (this.state === 'playing' && (Math.abs(this.camPanX) > 0.2 || Math.abs(this.camTilt) > 0.001)) {
        ctx.restore();
      }

      // Confetti & sparkle particles
      this._renderParticles(ctx);

      // Floating "+5" score pops
      this._renderFloatingTexts(ctx);

      ctx.restore();
    }

    _render3DRouteOverlay(ctx, world) {
      const H = this.logicalH || 740;
      const vpX = LOGICAL_W * 0.5 + this.camPanX * 0.9;
      const vpY = 82;
      ctx.save();
      ctx.strokeStyle = world.accent || 'rgba(255,255,255,0.6)';
      ctx.globalAlpha = 0.24;
      ctx.lineWidth = 1.6;
      // Converging 3D lane lines radiating from horizon vanishing point
      for (let i = -5; i <= 5; i++) {
        ctx.beginPath();
        ctx.moveTo(vpX, vpY);
        ctx.lineTo(vpX + i * 105, H + 40);
        ctx.stroke();
      }
      // Scrolling horizontal perspective depth rungs accelerating downward!
      const scroll = (this.routeScroll * 0.012) % 1;
      for (let j = 0; j < 7; j++) {
        const d = ((j + scroll) / 7);
        const y = vpY + Math.pow(d, 2.2) * (H - vpY + 20);
        ctx.globalAlpha = 0.08 + d * 0.22;
        ctx.beginPath();
        ctx.moveTo(-40, y);
        ctx.lineTo(LOGICAL_W + 40, y);
        ctx.stroke();
      }
      ctx.restore();
    }

    _renderHorizontalLines(ctx, world) {
      const H = this.logicalH || 740;
      ctx.save();
      ctx.strokeStyle = world.accent || '#ffffff';
      ctx.globalAlpha = 0.2;
      ctx.lineWidth = 2;
      ctx.setLineDash([18, 22]);
      ctx.lineDashOffset = this.routeScroll;
      for (let r = 1; r <= 4; r++) {
        const y = (H / 5) * r + 14;
        ctx.beginPath();
        ctx.moveTo(-20, y);
        ctx.lineTo(LOGICAL_W + 20, y);
        ctx.stroke();
      }
      ctx.setLineDash([]);
      ctx.restore();
    }

    _renderWorldAmbient(ctx, world) {
      const H = this.logicalH || 740;
      const t = this.globalTime;
      const id = world.id;
      ctx.save();

      if (id === 'coral_lagoon') {
        // Soft sunlit ocean caustics + swaying kelp fronds & glowing reefs
        ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
        for (let i = 0; i < 4; i++) {
          const sx = 55 + i * 95 + Math.sin(t * 0.8 + i) * 18;
          ctx.beginPath();
          ctx.moveTo(sx - 24, 0);
          ctx.lineTo(sx + 24, 0);
          ctx.lineTo(sx - 40, H);
          ctx.lineTo(sx - 105, H);
          ctx.closePath();
          ctx.fill();
        }
        ctx.fillStyle = 'rgba(255, 148, 130, 0.32)';
        ctx.beginPath();
        ctx.arc(65, H - 16, 48, Math.PI, 0);
        ctx.arc(328, H - 12, 54, Math.PI, 0);
        ctx.fill();
        ctx.strokeStyle = 'rgba(54, 184, 152, 0.42)';
        ctx.lineWidth = 7;
        ctx.lineCap = 'round';
        for (const kx of [26, 48, 355, 378]) {
          ctx.beginPath();
          ctx.moveTo(kx, H);
          ctx.quadraticCurveTo(kx + Math.sin(t * 1.8 + kx) * 12, H - 62, kx - Math.sin(t * 1.8 + kx) * 8, H - 118);
          ctx.stroke();
        }
      } else if (id === 'emerald_canopy') {
        // Hanging jungle vines + glowing golden fireflies
        ctx.strokeStyle = 'rgba(58, 148, 86, 0.34)';
        ctx.lineWidth = 5;
        ctx.lineCap = 'round';
        for (const vx of [24, 72, 336, 376]) {
          const sway = Math.sin(t * 1.2 + vx) * 10;
          ctx.beginPath();
          ctx.moveTo(vx, -10);
          ctx.quadraticCurveTo(vx + sway, 95, vx - sway * 0.5, 175);
          ctx.stroke();
        }
        for (let i = 0; i < 8; i++) {
          const fx = (i * 57 + Math.sin(t * 0.9 + i) * 26 + LOGICAL_W) % LOGICAL_W;
          const fy = 120 + ((i * 83 + Math.cos(t * 0.7 + i * 2) * 32) % (H - 180));
          ctx.fillStyle = `rgba(255, 240, 128, ${0.35 + Math.sin(t * 4 + i) * 0.25})`;
          ctx.beginPath();
          ctx.arc(fx, fy, 4.5, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (id === 'frost_nebula') {
        // Cosmic icy crystal rings + shimmering frost nebula
        ctx.strokeStyle = 'rgba(130, 248, 232, 0.26)';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(LOGICAL_W * 0.5, 110, 74 + Math.sin(t * 1.4) * 6, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = 'rgba(255, 255, 255, 0.28)';
        for (let i = 0; i < 3; i++) {
          const cx = 80 + i * 120;
          ctx.beginPath();
          ctx.moveTo(cx - 55, H);
          ctx.lineTo(cx, H - 108 - (i % 2) * 34);
          ctx.lineTo(cx + 55, H);
          ctx.closePath();
          ctx.fill();
        }
      } else if (id === 'amber_canyon') {
        // Warm stepped sandstone mesas + golden sunset disk
        ctx.fillStyle = 'rgba(255, 232, 165, 0.45)';
        ctx.beginPath();
        ctx.arc(LOGICAL_W * 0.5, 155, 58, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(222, 134, 72, 0.28)';
        ctx.fillRect(-20, H - 96, 120, 110);
        ctx.fillRect(300, H - 122, 120, 135);
        ctx.fillStyle = 'rgba(196, 108, 52, 0.22)';
        ctx.fillRect(85, H - 64, 240, 80);
      } else if (id === 'neon_breeze') {
        // Pastel synthwave city skyline silhouettes scrolling horizontally!
        const shift = (this.routeScroll * 0.25) % 80;
        ctx.fillStyle = 'rgba(105, 82, 196, 0.24)';
        for (let i = -1; i < 7; i++) {
          const bx = i * 80 - shift;
          const bh = 90 + ((i * 37) & 63);
          ctx.fillRect(bx, H - bh, 58, bh);
          ctx.fillStyle = 'rgba(66, 230, 255, 0.35)';
          ctx.fillRect(bx + 10, H - bh + 14, 12, 6);
          ctx.fillRect(bx + 32, H - bh + 28, 14, 6);
          ctx.fillStyle = 'rgba(105, 82, 196, 0.24)';
        }
      } else if (id === 'sugar_galaxy') {
        // Floating pastel macaron planets with cream rings
        const planets = [
          { x: 64, y: 170, r: 28, c: '#ff96d5' },
          { x: 334, y: 245, r: 22, c: '#9be8ff' },
          { x: 96, y: H - 165, r: 34, c: '#d8b4ff' },
        ];
        for (const p of planets) {
          ctx.save();
          ctx.globalAlpha = 0.36;
          ctx.translate(p.x, p.y + Math.sin(t + p.x) * 6);
          ctx.fillStyle = p.c;
          ctx.beginPath();
          ctx.arc(0, 0, p.r, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.ellipse(0, 0, p.r * 1.5, p.r * 0.34, -0.25, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }
      } else if (id === 'ember_peaks') {
        // Cozy glowing volcano peaks + rising warm embers
        ctx.fillStyle = 'rgba(196, 88, 72, 0.3)';
        ctx.beginPath();
        ctx.moveTo(-20, H);
        ctx.lineTo(120, H - 155);
        ctx.lineTo(250, H - 72);
        ctx.lineTo(340, H - 140);
        ctx.lineTo(LOGICAL_W + 20, H);
        ctx.closePath();
        ctx.fill();
        for (let i = 0; i < 10; i++) {
          const ex = (i * 43 + Math.sin(t + i) * 18) % LOGICAL_W;
          const ey = H - ((t * 54 + i * 71) % (H + 40));
          ctx.fillStyle = 'rgba(255, 206, 92, 0.5)';
          ctx.beginPath();
          ctx.arc(ex, ey, 3.2, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (id === 'clockwork_skies') {
        // Rotating soft brass clockwork gears in the corners!
        const drawGear = (gx, gy, gr, teeth, dir) => {
          ctx.save();
          ctx.translate(gx, gy);
          ctx.rotate(t * 0.35 * dir);
          ctx.fillStyle = 'rgba(204, 152, 72, 0.22)';
          ctx.strokeStyle = 'rgba(255, 240, 196, 0.45)';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(0, 0, gr, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          for (let i = 0; i < teeth; i++) {
            ctx.rotate((Math.PI * 2) / teeth);
            ctx.fillRect(-5, -gr - 8, 10, 10);
          }
          ctx.restore();
        };
        drawGear(24, 185, 42, 8, 1);
        drawGear(382, H - 140, 56, 10, -1);
      } else if (id === 'astral_express') {
        // Horizontal glowing starlight cloud-railway lines
        ctx.strokeStyle = 'rgba(255, 232, 130, 0.35)';
        ctx.lineWidth = 3;
        const railY = H - 78;
        ctx.beginPath();
        ctx.moveTo(-20, railY);
        ctx.lineTo(LOGICAL_W + 20, railY);
        ctx.moveTo(-20, railY + 14);
        ctx.lineTo(LOGICAL_W + 20, railY + 14);
        ctx.stroke();
      } else if (id === 'mythic_prism') {
        // Iridescent diagonal rainbow prism rays!
        const hues = [330, 42, 165, 210, 275];
        for (let i = 0; i < hues.length; i++) {
          ctx.fillStyle = `hsla(${(hues[i] + t * 22) % 360}, 95%, 78%, 0.14)`;
          ctx.beginPath();
          ctx.moveTo(i * 95 - 40, -20);
          ctx.lineTo(i * 95 + 32, -20);
          ctx.lineTo(i * 95 - 120, H + 20);
          ctx.lineTo(i * 95 - 190, H + 20);
          ctx.closePath();
          ctx.fill();
        }
      }
      ctx.restore();
    }

    _renderTownEnvironment(ctx) {
      const town = this.activeTown || getTownForLevel(this.currentLevel);
      const H = this.logicalH || 740;
      const t = this.globalTime;
      const weather = this.activeWeather ? this.activeWeather.type : 'sunny';

      ctx.save();

      // ---- TOP ATMOSPHERE ACCENT ----
      if (weather === 'sunny' || town.id === 'honey' || town.id === 'heartlight') {
        // Soft warm sun glow & diagonal sunbeams
        const sx = town.id === 'heartlight' ? LOGICAL_W * 0.5 : LOGICAL_W * 0.84;
        const sy = town.id === 'heartlight' ? 76 : 62;
        const sg = ctx.createRadialGradient(sx, sy, 8, sx, sy, 140);
        sg.addColorStop(0, town.id === 'heartlight' ? 'rgba(255, 240, 175, 0.55)' : 'rgba(255, 232, 160, 0.42)');
        sg.addColorStop(1, 'rgba(255, 232, 160, 0)');
        ctx.fillStyle = sg;
        ctx.fillRect(0, 0, LOGICAL_W, 240);

        ctx.save();
        ctx.globalAlpha = 0.08 + Math.sin(t * 1.1) * 0.025;
        ctx.fillStyle = '#fff5cf';
        for (let i = 0; i < 3; i++) {
          ctx.beginPath();
          const rx = sx - 20 + i * 24;
          ctx.moveTo(rx, sy);
          ctx.lineTo(rx - 140 - i * 20, H * 0.72);
          ctx.lineTo(rx - 80 - i * 20, H * 0.72);
          ctx.closePath();
          ctx.fill();
        }
        ctx.restore();
      }

      if (town.id === 'aurora') {
        // Shimmering cold Aurora Borealis ribbons across the top sky
        const ribbonColors = ['rgba(95, 242, 212, 0.24)', 'rgba(138, 152, 255, 0.22)', 'rgba(196, 138, 255, 0.16)'];
        for (let r = 0; r < 3; r++) {
          ctx.save();
          ctx.strokeStyle = ribbonColors[r];
          ctx.lineWidth = 22 - r * 4;
          ctx.lineCap = 'round';
          ctx.beginPath();
          for (let x = -20; x <= LOGICAL_W + 20; x += 24) {
            const y = 78 + r * 30 + Math.sin(x * 0.015 + t * (0.9 + r * 0.25) + r * 1.7) * 20;
            if (x === -20) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.stroke();
          ctx.restore();
        }
      }

      if (town.id === 'heartlight') {
        // Pulsing distant Heartlight Star crest at top center
        ctx.save();
        ctx.globalAlpha = 0.22 + Math.sin(t * 2.2) * 0.06;
        ctx.fillStyle = '#ffcb47';
        drawStar(ctx, LOGICAL_W * 0.5, 92, 5, 36 + Math.sin(t * 2.4) * 3, 15, t * 0.12);
        ctx.fill();
        ctx.restore();
      }

      // ---- TOWN-SPECIFIC HORIZON GEOGRAPHY & SIDE ORNAMENTS ----
      if (town.id === 'peach') {
        // Warm rolling green meadow hills at the bottom + tiny cottage & trees
        ctx.fillStyle = 'rgba(154, 219, 154, 0.34)';
        ctx.beginPath();
        ctx.moveTo(-20, H);
        ctx.quadraticCurveTo(95, H - 115, 225, H - 62);
        ctx.quadraticCurveTo(325, H - 22, LOGICAL_W + 20, H - 90);
        ctx.lineTo(LOGICAL_W + 20, H + 10);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = 'rgba(126, 200, 134, 0.34)';
        ctx.beginPath();
        ctx.moveTo(-20, H);
        ctx.quadraticCurveTo(130, H - 55, 270, H - 102);
        ctx.quadraticCurveTo(360, H - 128, LOGICAL_W + 20, H - 58);
        ctx.lineTo(LOGICAL_W + 20, H + 10);
        ctx.closePath();
        ctx.fill();

        // Cozy little peach cottage silhouette on left hill
        ctx.save();
        ctx.globalAlpha = 0.48;
        ctx.fillStyle = '#fff5e9';
        drawRoundedRect(ctx, 26, H - 100, 32, 24, 4);
        ctx.fill();
        ctx.fillStyle = '#ff98ad';
        ctx.beginPath();
        ctx.moveTo(20, H - 98);
        ctx.lineTo(42, H - 118);
        ctx.lineTo(64, H - 98);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#ffe188';
        ctx.fillRect(38, H - 91, 8, 8);
        // Cute round meadow trees on right hill
        ctx.fillStyle = '#b98967';
        ctx.fillRect(334, H - 88, 6, 18);
        ctx.fillRect(358, H - 78, 5, 14);
        ctx.fillStyle = '#7ed18b';
        ctx.beginPath();
        ctx.arc(337, H - 96, 15, 0, Math.PI * 2);
        ctx.arc(360.5, H - 84, 11, 0, Math.PI * 2);
        ctx.fill();
        // Tiny wildflowers along the grass
        const fCols = ['#ff8da6', '#ffd166', '#ffffff'];
        for (let i = 0; i < 6; i++) {
          ctx.fillStyle = fCols[i % fCols.length];
          ctx.beginPath();
          ctx.arc(82 + i * 44, H - 24 - Math.sin(i * 1.4) * 14, 3.2, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      } else if (town.id === 'sakura') {
        // Misty rose mountain silhouettes behind Sakura Village
        ctx.fillStyle = 'rgba(241, 179, 206, 0.28)';
        ctx.beginPath();
        ctx.moveTo(-10, H);
        ctx.lineTo(60, H - 145);
        ctx.lineTo(155, H - 62);
        ctx.lineTo(255, H - 158);
        ctx.lineTo(340, H - 78);
        ctx.lineTo(LOGICAL_W + 10, H - 128);
        ctx.lineTo(LOGICAL_W + 10, H + 10);
        ctx.closePath();
        ctx.fill();

        // Cute wooden torii gate silhouette on right horizon
        ctx.save();
        ctx.globalAlpha = 0.42;
        ctx.fillStyle = '#ea6c91';
        ctx.fillRect(318, H - 86, 6, 46);
        ctx.fillRect(352, H - 86, 6, 46);
        drawRoundedRect(ctx, 308, H - 94, 60, 8, 3);
        ctx.fill();
        drawRoundedRect(ctx, 314, H - 79, 48, 5, 2);
        ctx.fill();
        // Soft round pink bushes at base
        ctx.fillStyle = '#ffadc8';
        ctx.beginPath();
        ctx.arc(46, H - 22, 34, Math.PI, 0);
        ctx.arc(106, H - 18, 28, Math.PI, 0);
        ctx.arc(348, H - 18, 38, Math.PI, 0);
        ctx.fill();
        ctx.restore();

        // Iconic Sakura blossom branches framing the left & right sky!
        const drawSakuraBranch = (side) => {
          ctx.save();
          ctx.globalAlpha = 0.56;
          const sway = Math.sin(t * 1.4 + side) * 3.5;
          const ox = side === -1 ? -6 : LOGICAL_W + 6;
          const oy = side === -1 ? 128 : 196;
          ctx.strokeStyle = '#99646b';
          ctx.lineWidth = 5;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(ox, oy);
          ctx.quadraticCurveTo(ox - side * 44, oy + 12 + sway * 0.4, ox - side * 86, oy + 32 + sway);
          ctx.stroke();

          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(ox - side * 38, oy + 12);
          ctx.lineTo(ox - side * 60, oy - 12 + sway * 0.7);
          ctx.stroke();

          // Fluffy sakura flower clusters
          const pts = [
            [ox - side * 24, oy + 4, 15],
            [ox - side * 52, oy + 16 + sway * 0.5, 17],
            [ox - side * 60, oy - 12 + sway * 0.7, 13],
            [ox - side * 84, oy + 30 + sway, 14],
          ];
          for (const [bx, by, br] of pts) {
            ctx.fillStyle = '#ffa6c6';
            ctx.beginPath();
            ctx.arc(bx, by, br, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#ffd6e6';
            ctx.beginPath();
            ctx.arc(bx - 3, by - 3, br * 0.55, 0, Math.PI * 2);
            ctx.fill();
          }

          // Hanging cute paper lantern on branch!
          const lx = ox - side * 54;
          const ly = oy + 34 + sway * 0.6;
          ctx.strokeStyle = '#7e535c';
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.moveTo(lx, oy + 18 + sway * 0.5);
          ctx.lineTo(lx, ly - 9);
          ctx.stroke();
          ctx.fillStyle = '#ff98b1';
          ctx.beginPath();
          ctx.ellipse(lx, ly, 7.5, 10, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#ffe59c';
          ctx.beginPath();
          ctx.ellipse(lx, ly, 4, 6, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        };
        drawSakuraBranch(-1);
        drawSakuraBranch(1);
      } else if (town.id === 'mint') {
        // Sea & harbor: layered rolling pastel ocean waves + striped lighthouse + bobbing sailboat!
        const drawWave = (baseY, amp, freq, spd, fill) => {
          ctx.fillStyle = fill;
          ctx.beginPath();
          ctx.moveTo(-10, H + 10);
          for (let x = -10; x <= LOGICAL_W + 20; x += 20) {
            const wy = baseY + Math.sin(x * freq + t * spd) * amp;
            ctx.lineTo(x, wy);
          }
          ctx.lineTo(LOGICAL_W + 20, H + 10);
          ctx.closePath();
          ctx.fill();
        };
        drawWave(H - 86, 7, 0.02, 1.3, 'rgba(92, 206, 200, 0.25)');
        // Tiny bobbing sailboat on the back wave
        const boatX = ((this.envScroll * 0.55) % (LOGICAL_W + 80)) - 40;
        const boatY = H - 88 + Math.sin(boatX * 0.02 + t * 1.3) * 6;
        ctx.save();
        ctx.globalAlpha = 0.52;
        ctx.translate(boatX, boatY);
        ctx.rotate(Math.cos(boatX * 0.02 + t * 1.3) * 0.06);
        ctx.fillStyle = '#cf9773';
        ctx.beginPath();
        ctx.arc(0, 0, 12, 0, Math.PI);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.moveTo(0, -24);
        ctx.lineTo(14, -2);
        ctx.lineTo(0, -2);
        ctx.closePath();
        ctx.fill();
        ctx.restore();

        // Striped lighthouse standing on rocky left point
        ctx.save();
        ctx.globalAlpha = 0.48;
        ctx.fillStyle = '#7ecdc3';
        ctx.beginPath();
        ctx.ellipse(38, H - 56, 36, 22, 0, Math.PI, 0);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.moveTo(24, H - 58);
        ctx.lineTo(31, H - 122);
        ctx.lineTo(45, H - 122);
        ctx.lineTo(52, H - 58);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#48c3b8';
        ctx.fillRect(28.5, H - 104, 19, 10);
        ctx.fillRect(26, H - 82, 24, 10);
        ctx.fillStyle = '#ffe066';
        ctx.beginPath();
        ctx.arc(38, H - 126, 7, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        drawWave(H - 54, 9, 0.024, -1.8, 'rgba(66, 186, 198, 0.3)');
        drawWave(H - 26, 6, 0.032, 2.2, 'rgba(255, 255, 255, 0.34)');
      } else if (town.id === 'candy') {
        // Candy Citadel spires & pastel striped towers
        ctx.save();
        ctx.globalAlpha = 0.36;
        // Rolling lavender hills
        ctx.fillStyle = '#c9b3ff';
        ctx.beginPath();
        ctx.ellipse(110, H, 165, 92, 0, Math.PI, 0);
        ctx.ellipse(310, H, 175, 108, 0, Math.PI, 0);
        ctx.fill();
        // Left & right candy castle spires
        const drawSpire = (x, w, h, bodyCol, roofCol) => {
          ctx.fillStyle = bodyCol;
          drawRoundedRect(ctx, x - w * 0.5, H - h, w, h, 6);
          ctx.fill();
          ctx.fillStyle = roofCol;
          ctx.beginPath();
          ctx.moveTo(x - w * 0.65, H - h + 4);
          ctx.lineTo(x, H - h - 38);
          ctx.lineTo(x + w * 0.65, H - h + 4);
          ctx.closePath();
          ctx.fill();
          // Tiny pennant flag
          ctx.fillStyle = '#ffe066';
          ctx.beginPath();
          ctx.moveTo(x, H - h - 38);
          ctx.lineTo(x + 14, H - h - 32 + Math.sin(t * 4) * 2);
          ctx.lineTo(x, H - h - 26);
          ctx.closePath();
          ctx.fill();
        };
        drawSpire(36, 30, 128, '#ffd4ee', '#ff73be');
        drawSpire(72, 22, 88, '#ebe0ff', '#9c82ff');
        drawSpire(362, 32, 138, '#e3f9ff', '#5fd4ef');
        drawSpire(326, 24, 96, '#ffe6f2', '#ff8ad4');
        ctx.restore();
      } else if (town.id === 'honey') {
        // Warm amber mountain ridges + drifting hot-air balloons
        ctx.fillStyle = 'rgba(247, 198, 122, 0.28)';
        ctx.beginPath();
        ctx.moveTo(-10, H);
        ctx.lineTo(70, H - 122);
        ctx.lineTo(165, H - 64);
        ctx.lineTo(255, H - 138);
        ctx.lineTo(350, H - 72);
        ctx.lineTo(LOGICAL_W + 10, H - 115);
        ctx.lineTo(LOGICAL_W + 10, H + 10);
        ctx.closePath();
        ctx.fill();

        const drawBalloon = (bx, by, r, c1, c2) => {
          ctx.save();
          ctx.globalAlpha = 0.48;
          ctx.translate(bx, by);
          ctx.strokeStyle = '#c88c4e';
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.moveTo(-r * 0.28, r * 0.85);
          ctx.lineTo(-4, r * 1.45);
          ctx.moveTo(r * 0.28, r * 0.85);
          ctx.lineTo(4, r * 1.45);
          ctx.stroke();
          ctx.fillStyle = '#c88c4e';
          drawRoundedRect(ctx, -6, r * 1.42, 12, 8, 2);
          ctx.fill();
          ctx.fillStyle = c1;
          ctx.beginPath();
          ctx.arc(0, 0, r, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = c2;
          ctx.beginPath();
          ctx.ellipse(0, 0, r * 0.48, r, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        };
        drawBalloon(56 + Math.sin(t * 0.45) * 10, 215 + Math.cos(t * 0.7) * 12, 18, '#ffab4c', '#ffe28a');
        drawBalloon(342 + Math.cos(t * 0.5) * 9, 152 + Math.sin(t * 0.8) * 10, 14, '#ff9494', '#ffd8a8');
        drawBalloon(312 + Math.sin(t * 0.35 + 1) * 12, H - 180 + Math.cos(t * 0.6) * 10, 16, '#ffb85c', '#fff0b3');
      } else if (town.id === 'aurora') {
        // Cold snow-capped mountain peaks + crystalline ice spires!
        const drawPeak = (cx, baseW, h, bodyCol) => {
          ctx.fillStyle = bodyCol;
          ctx.beginPath();
          ctx.moveTo(cx - baseW * 0.5, H);
          ctx.lineTo(cx, H - h);
          ctx.lineTo(cx + baseW * 0.5, H);
          ctx.closePath();
          ctx.fill();
          // Bright crisp snow cap
          ctx.fillStyle = 'rgba(255, 255, 255, 0.78)';
          const capH = h * 0.32;
          const capW = baseW * 0.32;
          ctx.beginPath();
          ctx.moveTo(cx, H - h);
          ctx.lineTo(cx - capW * 0.5, H - h + capH);
          ctx.lineTo(cx - capW * 0.16, H - h + capH * 0.78);
          ctx.lineTo(cx, H - h + capH * 1.04);
          ctx.lineTo(cx + capW * 0.18, H - h + capH * 0.76);
          ctx.lineTo(cx + capW * 0.5, H - h + capH);
          ctx.closePath();
          ctx.fill();
        };
        drawPeak(68, 190, 165, 'rgba(130, 146, 224, 0.32)');
        drawPeak(210, 210, 132, 'rgba(150, 166, 235, 0.28)');
        drawPeak(340, 185, 178, 'rgba(116, 132, 214, 0.34)');
        // Frosted crystalline dome silhouette
        ctx.save();
        ctx.globalAlpha = 0.42;
        ctx.fillStyle = '#e8f4ff';
        drawRoundedRect(ctx, 182, H - 56, 36, 28, 6);
        ctx.fill();
        ctx.fillStyle = '#7bf5e2';
        ctx.beginPath();
        ctx.arc(200, H - 56, 18, Math.PI, 0);
        ctx.fill();
        ctx.restore();
      } else {
        // Heartlight Castle: radiant pastel palace silhouette + golden horizon clouds
        ctx.save();
        ctx.globalAlpha = 0.36;
        ctx.fillStyle = '#fff5cf';
        drawRoundedRect(ctx, 138, H - 96, 124, 96, 10);
        ctx.fill();
        const turrets = [138, 178, 222, 262];
        turrets.forEach((tx, idx) => {
          const th = idx === 1 || idx === 2 ? 142 : 118;
          ctx.fillStyle = '#ffe9a6';
          ctx.fillRect(tx - 12, H - th, 24, th);
          ctx.fillStyle = idx === 1 || idx === 2 ? '#ff8fb8' : '#ffd258';
          ctx.beginPath();
          ctx.moveTo(tx - 16, H - th);
          ctx.lineTo(tx, H - th - 30);
          ctx.lineTo(tx + 16, H - th);
          ctx.closePath();
          ctx.fill();
        });
        ctx.restore();
        // Plush golden bottom cloud bank
        ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
        for (let x = 18; x < LOGICAL_W + 40; x += 58) {
          ctx.beginPath();
          ctx.arc(x, H - 10, 38, Math.PI, 0);
          ctx.fill();
        }
      }

      ctx.restore();
    }

    _renderWeather(ctx) {
      const wType = this.activeWeather ? this.activeWeather.type : 'sunny';
      ctx.save();

      // Sweeping curved breeze streaks for windy & sea_breeze weather
      if (wType === 'windy' || wType === 'sea_breeze') {
        ctx.strokeStyle = wType === 'sea_breeze' ? 'rgba(255, 255, 255, 0.58)' : 'rgba(255, 255, 255, 0.65)';
        ctx.lineCap = 'round';
        for (let i = 0; i < this.windLines.length; i++) {
          const wl = this.windLines[i];
          ctx.globalAlpha = wl.alpha;
          ctx.lineWidth = wType === 'windy' ? 2.4 : 1.8;
          ctx.beginPath();
          ctx.moveTo(wl.x, wl.y);
          ctx.quadraticCurveTo(
            wl.x + wl.len * 0.5,
            wl.y + Math.sin(wl.phase) * wl.amp,
            wl.x + wl.len,
            wl.y - Math.cos(wl.phase) * wl.amp * 0.6
          );
          ctx.stroke();
        }
      }

      // Dynamic particle layer: rain, snow, sakura petals, leaves, sea spray, starlight
      for (let i = 0; i < this.weatherParticles.length; i++) {
        const p = this.weatherParticles[i];
        ctx.save();
        ctx.globalAlpha = p.alpha;
        ctx.translate(p.x, p.y);
        if (wType === 'rainy') {
          ctx.strokeStyle = 'rgba(128, 168, 224, 0.55)';
          ctx.lineWidth = 1.6;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(-4.5, 16 + p.size * 1.4);
          ctx.stroke();
        } else if (wType === 'snowy') {
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.arc(0, 0, p.size * 0.58, 0, Math.PI * 2);
          ctx.fill();
        } else if (wType === 'petals') {
          ctx.rotate(p.rot);
          ctx.fillStyle = i % 3 === 0 ? '#ffc7dc' : '#ff94bd';
          ctx.beginPath();
          ctx.ellipse(0, 0, p.size * 0.92, p.size * 0.52, 0, 0, Math.PI * 2);
          ctx.fill();
        } else if (wType === 'windy') {
          ctx.rotate(p.rot);
          ctx.fillStyle = i % 2 === 0 ? '#9de3aa' : '#ffd8a8';
          ctx.beginPath();
          ctx.ellipse(0, 0, p.size * 0.85, p.size * 0.4, 0, 0, Math.PI * 2);
          ctx.fill();
        } else if (wType === 'sea_breeze') {
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)';
          ctx.fillStyle = 'rgba(210, 255, 250, 0.32)';
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.arc(0, 0, p.size * 0.72, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        } else if (wType === 'starfall') {
          ctx.fillStyle = i % 2 === 0 ? '#fff2a6' : '#ffd1f2';
          drawStar(ctx, 0, 0, 4, p.size * 0.85, p.size * 0.3, p.rot * 0.4);
          ctx.fill();
        } else {
          // Sunny / cloudy soft floating warm dust motes
          ctx.fillStyle = wType === 'cloudy' ? 'rgba(255,255,255,0.62)' : 'rgba(255,244,196,0.72)';
          ctx.beginPath();
          ctx.arc(0, 0, p.size * 0.46, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      // Soft bottom cold frost rim on snowy weather
      if (wType === 'snowy') {
        const fg = ctx.createLinearGradient(0, 0, 0, 68);
        fg.addColorStop(0, 'rgba(225, 240, 255, 0.35)');
        fg.addColorStop(1, 'rgba(225, 240, 255, 0)');
        ctx.fillStyle = fg;
        ctx.fillRect(0, 0, LOGICAL_W, 68);
      }

      // Cozy translucent overcast cloud puffs on cloudy weather
      if (wType === 'cloudy') {
        ctx.globalAlpha = 0.28;
        ctx.fillStyle = '#dde6f2';
        ctx.beginPath();
        ctx.ellipse(65, 24, 96, 36, 0, 0, Math.PI * 2);
        ctx.ellipse(210, 12, 118, 40, 0, 0, Math.PI * 2);
        ctx.ellipse(348, 28, 96, 36, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    }

    _renderClouds(ctx) {
      for (const c of this.clouds) {
        ctx.save();
        ctx.globalAlpha = c.alpha;
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.ellipse(c.x, c.y, c.w * 0.5, c.h * 0.5, 0, 0, Math.PI * 2);
        ctx.ellipse(c.x - c.w * 0.24, c.y - c.h * 0.25, c.w * 0.28, c.h * 0.45, 0, 0, Math.PI * 2);
        ctx.ellipse(c.x + c.w * 0.22, c.y - c.h * 0.18, c.w * 0.24, c.h * 0.38, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    _renderTwinkles(ctx) {
      for (const tw of this.twinkles) {
        const pulse = 0.55 + Math.sin(tw.phase) * 0.45;
        ctx.save();
        ctx.globalAlpha = tw.alpha * pulse;
        ctx.fillStyle = '#ffffff';
        drawStar(ctx, tw.x, tw.y, 4, tw.size, tw.size * 0.34, tw.phase * 0.15);
        ctx.fill();
        ctx.restore();
      }
    }

    _renderArenaRails(ctx) {
      ctx.save();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.38)';
      ctx.fillRect(0, 0, WALL_PAD * 0.65, this.logicalH);
      ctx.fillRect(LOGICAL_W - WALL_PAD * 0.65, 0, WALL_PAD * 0.65, this.logicalH);
      ctx.restore();
    }

    _renderBonusGates(ctx) {
      for (const g of this.bonusGates) {
        if (g.awarded) continue;
        ctx.save();
        // Soft vertical golden shimmer band inside safe gap
        const grad = ctx.createLinearGradient(0, g.y - 52, 0, g.y + 52);
        grad.addColorStop(0, 'rgba(255, 214, 92, 0)');
        grad.addColorStop(0.5, 'rgba(255, 214, 92, 0.24)');
        grad.addColorStop(1, 'rgba(255, 214, 92, 0)');
        ctx.fillStyle = grad;
        ctx.fillRect(g.gapX - g.gapW * 0.44, g.y - 52, g.gapW * 0.88, 104);

        // Spinning cute star badge inside gap
        const s = 1 + Math.sin(g.starPulse) * 0.14;
        ctx.translate(g.gapX, g.y);
        ctx.scale(s, s);
        ctx.shadowColor = 'rgba(255, 192, 48, 0.6)';
        ctx.shadowBlur = 12;
        ctx.fillStyle = '#ffcb47';
        drawStar(ctx, 0, 0, 5, 13, 6.2, Math.sin(g.starPulse * 0.6) * 0.25);
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = '#fff9e0';
        ctx.stroke();

        // Tiny "+5" pill hint floating above star
        ctx.shadowBlur = 0;
        ctx.font = '700 10px Fredoka, ui-rounded, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = '#b06d00';
        ctx.fillText('+5', 0, -21);
        ctx.restore();
      }
    }

    _renderObstacle(ctx, ob) {
      const pal = ob.color;
      ctx.save();
      ctx.translate(ob.x, ob.y);

      // Expressive wobble/bounce reactions when passing or catching the orb!
      let exprRot = 0;
      let exprScaleX = 1;
      let exprScaleY = 1;
      if (ob.expr === 'missed_close') {
        const decay = Math.exp(-(ob.exprTimer || 0) * 2.8);
        exprRot = Math.sin((ob.exprTimer || 0) * 30) * 0.16 * decay;
        const pop = Math.sin((ob.exprTimer || 0) * 18) * 0.11 * decay;
        exprScaleX = 1 + pop;
        exprScaleY = 1 - pop * 0.65;
      } else if (ob.expr === 'missed_safe') {
        const decay = Math.exp(-(ob.exprTimer || 0) * 2.2);
        exprRot = Math.sin((ob.exprTimer || 0) * 14) * 0.08 * decay;
        exprScaleY = 1 - 0.06 * decay;
        exprScaleX = 1 + 0.05 * decay;
      } else if (ob.expr === 'caught') {
        const bounce = Math.abs(Math.sin((ob.exprTimer || 0) * 18)) * 0.16;
        exprScaleX = 1 + bounce * 0.5;
        exprScaleY = 1 + bounce;
      }

      if (ob.angle || exprRot) ctx.rotate((ob.angle || 0) + exprRot);
      ctx.scale(exprScaleX, exprScaleY);

      // Soft cozy drop shadow
      ctx.shadowColor = 'rgba(92, 68, 122, 0.17)';
      ctx.shadowBlur = 14;
      ctx.shadowOffsetY = 6;

      if (ob.kind === 'pill') {
        const hw = ob.w * 0.5;
        const hh = ob.h * 0.5;
        const r = Math.min(hh, 15);
        drawRoundedRect(ctx, -hw, -hh, ob.w, ob.h, r);
        ctx.fillStyle = pal.fill;
        ctx.fill();

        // Bottom depth shade
        ctx.shadowColor = 'transparent';
        ctx.save();
        ctx.clip();
        ctx.fillStyle = pal.shade;
        ctx.fillRect(-hw, hh - 6, ob.w, 8);
        // Glossy top candy shine
        ctx.fillStyle = pal.shine;
        drawRoundedRect(ctx, -hw + 8, -hh + 4, Math.max(8, ob.w - 16), 6, 3);
        ctx.fill();
        ctx.restore();

        // Subtle crisp outline for high contrast
        drawRoundedRect(ctx, -hw, -hh, ob.w, ob.h, r);
        ctx.lineWidth = 2.2;
        ctx.strokeStyle = ob.isSpecial ? '#fff4cc' : 'rgba(255,255,255,0.62)';
        ctx.stroke();

        if (ob.cuteFace) {
          this._renderCuteFace(ctx, 0, 1, ob.faceStyle, pal.eye, Math.min(1, ob.w / 72), ob);
        }
      } else if (ob.kind === 'circle') {
        const r = ob.renderR || ob.r;
        ctx.beginPath();
        ctx.arc(0, 0, r, 0, Math.PI * 2);
        ctx.fillStyle = pal.fill;
        ctx.fill();

        ctx.shadowColor = 'transparent';
        ctx.save();
        ctx.clip();
        ctx.fillStyle = pal.shade;
        ctx.beginPath();
        ctx.arc(0, r * 0.28, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = pal.fill;
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.96, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = pal.shine;
        ctx.beginPath();
        ctx.ellipse(-r * 0.34, -r * 0.36, r * 0.22, r * 0.13, -0.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        ctx.beginPath();
        ctx.arc(0, 0, r, 0, Math.PI * 2);
        ctx.lineWidth = 2.2;
        ctx.strokeStyle = 'rgba(255,255,255,0.68)';
        ctx.stroke();

        if (ob.cuteFace) {
          this._renderCuteFace(ctx, 0, 2, ob.faceStyle, pal.eye, r / 26, ob);
        }
      } else if (ob.kind === 'diamond') {
        const hw = ob.w * 0.5;
        const hh = ob.h * 0.5;
        drawRoundedRect(ctx, -hw, -hh, ob.w, ob.h, 11);
        ctx.fillStyle = pal.fill;
        ctx.fill();

        ctx.shadowColor = 'transparent';
        ctx.save();
        ctx.clip();
        ctx.fillStyle = pal.shine;
        drawRoundedRect(ctx, -hw + 6, -hh + 5, ob.w * 0.45, 7, 3.5);
        ctx.fill();
        ctx.restore();

        drawRoundedRect(ctx, -hw, -hh, ob.w, ob.h, 11);
        ctx.lineWidth = 2.2;
        ctx.strokeStyle = ob.isSpecial ? '#fff5cf' : 'rgba(255,255,255,0.68)';
        ctx.stroke();

        if (ob.cuteFace) {
          this._renderCuteFace(ctx, 0, 1, ob.faceStyle, pal.eye, 0.78, ob);
        }
      } else if (ob.kind === 'triangle') {
        const r = ob.r;
        const pts = [];
        for (let i = 0; i < 3; i++) {
          const a = Math.PI * 0.5 + (i * Math.PI * 2) / 3;
          pts.push({ x: Math.cos(a) * r, y: Math.sin(a) * r });
        }
        ctx.beginPath();
        ctx.moveTo(pts[0].x, pts[0].y);
        ctx.lineTo(pts[1].x, pts[1].y);
        ctx.lineTo(pts[2].x, pts[2].y);
        ctx.closePath();
        ctx.lineJoin = 'round';
        ctx.lineWidth = 14;
        ctx.strokeStyle = pal.fill;
        ctx.stroke();
        ctx.fillStyle = pal.fill;
        ctx.fill();

        ctx.shadowColor = 'transparent';
        ctx.lineWidth = 2.2;
        ctx.strokeStyle = 'rgba(255,255,255,0.58)';
        ctx.stroke();

        if (ob.cuteFace) {
          this._renderCuteFace(ctx, 0, -2, ob.faceStyle, pal.eye, 0.72, ob);
        }
      } else if (ob.kind === 'monster_blob') {
        this._renderBlobMonster(ctx, ob, pal);
      } else if (ob.kind === 'monster_puffer') {
        this._renderPufferMonster(ctx, ob, pal);
      } else if (ob.kind === 'monster_bat') {
        this._renderBatMonster(ctx, ob, pal);
      } else if (ob.kind === 'monster_cyclops') {
        this._renderCyclopsMonster(ctx, ob, pal);
      } else if (ob.kind === 'monster_kitsune') {
        this._renderKitsuneMonster(ctx, ob, pal);
      } else if (ob.kind === 'monster_jelly') {
        this._renderJellyMonster(ctx, ob, pal);
      } else if (ob.kind === 'monster_slime_king') {
        this._renderSlimeKingMonster(ctx, ob, pal);
      } else if (ob.kind === 'monster_yeti') {
        this._renderYetiMonster(ctx, ob, pal);
      }

      // Cute Town-Themed Costume worn by every obstacle & monster!
      this._renderObstacleCostume(ctx, ob, this.activeTown || getTownForLevel(this.currentLevel));

      // Cute floating blue sweat drop when obstacle narrowly misses the orb!
      if (ob.expr === 'missed_close') {
        const dropY = -((ob.r || ob.h * 0.5) * 0.65) + Math.min(10, (ob.exprTimer || 0) * 14);
        const dropX = (ob.r || ob.w * 0.4) * 0.62;
        ctx.save();
        ctx.rotate(-(ob.angle || 0) - exprRot);
        ctx.shadowColor = 'transparent';
        ctx.fillStyle = '#7cd2ff';
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(dropX, dropY - 7);
        ctx.quadraticCurveTo(dropX + 6, dropY + 1, dropX, dropY + 5);
        ctx.quadraticCurveTo(dropX - 6, dropY + 1, dropX, dropY - 7);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }

      ctx.restore();
    }

    _renderKitsuneMonster(ctx, ob, pal) {
      const r = ob.r;
      const earBob = Math.sin(ob.monsterPhase || 0) * 0.08;
      ctx.save();
      ctx.shadowColor = 'transparent';

      // Fluffy pointed fox ears
      for (const side of [-1, 1]) {
        ctx.save();
        ctx.translate(side * r * 0.56, -r * 0.62);
        ctx.rotate(side * (0.34 + earBob));
        ctx.fillStyle = pal.fill;
        ctx.strokeStyle = 'rgba(255,255,255,0.75)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-r * 0.28, r * 0.24);
        ctx.lineTo(0, -r * 0.58);
        ctx.lineTo(r * 0.28, r * 0.24);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#fff0f5';
        ctx.beginPath();
        ctx.moveTo(-r * 0.14, r * 0.16);
        ctx.lineTo(0, -r * 0.34);
        ctx.lineTo(r * 0.14, r * 0.16);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }

      // Soft swishing glowing fox tail behind
      const tailSway = Math.sin((ob.monsterPhase || 0) * 1.4) * 5;
      ctx.fillStyle = pal.shine;
      ctx.beginPath();
      ctx.ellipse(tailSway, -r * 0.85, r * 0.28, r * 0.44, tailSway * 0.04, 0, Math.PI * 2);
      ctx.fill();

      // Round fox body with white cheeks
      ctx.fillStyle = pal.fill;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fff8f9';
      ctx.beginPath();
      ctx.ellipse(-r * 0.36, r * 0.24, r * 0.44, r * 0.34, -0.2, 0, Math.PI * 2);
      ctx.ellipse(r * 0.36, r * 0.24, r * 0.44, r * 0.34, 0.2, 0, Math.PI * 2);
      ctx.fill();

      // Red sakura mask forehead mark
      ctx.fillStyle = '#f25c86';
      ctx.beginPath();
      ctx.ellipse(0, -r * 0.52, r * 0.22, r * 0.1, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = 'rgba(255,255,255,0.72)';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.stroke();

      // Cute golden bell collar dot
      ctx.fillStyle = '#ffd15c';
      ctx.strokeStyle = '#996400';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(0, r * 0.78, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      this._renderCuteFace(ctx, 0, 2, ob.faceStyle, pal.eye, r / 25, ob);
      ctx.restore();
    }

    _renderJellyMonster(ctx, ob, pal) {
      const r = ob.renderR || ob.r;
      const ph = ob.monsterPhase || 0;
      ctx.save();
      ctx.shadowColor = 'transparent';

      // Wiggling translucent tentacles underneath
      ctx.strokeStyle = pal.shade;
      ctx.lineWidth = 4.2;
      ctx.lineCap = 'round';
      for (let i = -2; i <= 2; i++) {
        const tx = i * r * 0.32;
        const wave = Math.sin(ph * 1.6 + i * 1.1) * 5;
        ctx.beginPath();
        ctx.moveTo(tx, r * 0.25);
        ctx.quadraticCurveTo(tx + wave, r * 0.85, tx - wave * 0.6, r * 1.28);
        ctx.stroke();
      }

      // Cute scalloped bubble dome
      ctx.fillStyle = pal.fill;
      ctx.globalAlpha = 0.9;
      ctx.beginPath();
      ctx.arc(0, -r * 0.08, r, Math.PI, 0, false);
      ctx.quadraticCurveTo(r * 0.65, r * 0.45, r * 0.3, r * 0.28);
      ctx.quadraticCurveTo(0, r * 0.48, -r * 0.3, r * 0.28);
      ctx.quadraticCurveTo(-r * 0.65, r * 0.45, -r, -r * 0.08);
      ctx.closePath();
      ctx.fill();
      ctx.globalAlpha = 1;

      // Glossy aqua highlight
      ctx.fillStyle = pal.shine;
      ctx.beginPath();
      ctx.ellipse(-r * 0.32, -r * 0.44, r * 0.28, r * 0.14, -0.45, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = 'rgba(255,255,255,0.8)';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(0, -r * 0.08, r, Math.PI, 0, false);
      ctx.stroke();

      this._renderCuteFace(ctx, 0, -r * 0.1, ob.faceStyle, pal.eye, r / 26, ob);
      ctx.restore();
    }

    _renderSlimeKingMonster(ctx, ob, pal) {
      const r = ob.renderR || ob.r;
      const squish = Math.sin((ob.monsterPhase || 0) * 1.2) * 0.07;
      ctx.save();
      ctx.scale(1 + squish, 1 - squish);
      ctx.shadowColor = 'transparent';

      // Bouncy plump slime dome
      ctx.fillStyle = pal.fill;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = pal.shine;
      ctx.beginPath();
      ctx.ellipse(-r * 0.32, -r * 0.38, r * 0.3, r * 0.16, -0.45, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.78)';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.stroke();

      // Royal icing ruffle trim around top!
      ctx.fillStyle = '#ffcb47';
      ctx.strokeStyle = '#996400';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-r * 0.42, -r * 0.72);
      ctx.lineTo(-r * 0.48, -r * 1.15);
      ctx.lineTo(-r * 0.18, -r * 0.92);
      ctx.lineTo(0, -r * 1.26);
      ctx.lineTo(r * 0.18, -r * 0.92);
      ctx.lineTo(r * 0.48, -r * 1.15);
      ctx.lineTo(r * 0.42, -r * 0.72);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      this._renderCuteFace(ctx, 0, 3, ob.faceStyle, pal.eye, r / 26, ob);
      ctx.restore();
    }

    _renderYetiMonster(ctx, ob, pal) {
      const r = ob.r;
      const bounce = Math.sin((ob.monsterPhase || 0) * 1.3) * 0.05;
      ctx.save();
      ctx.scale(1 + bounce, 1 - bounce);
      ctx.shadowColor = 'transparent';

      // Fluffy frosty snow puff tufts around body
      ctx.fillStyle = '#ffffff';
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        ctx.beginPath();
        ctx.arc(Math.cos(a) * r * 0.84, Math.sin(a) * r * 0.84, r * 0.3, 0, Math.PI * 2);
        ctx.fill();
      }
      // Cool pastel yeti face belly
      ctx.fillStyle = pal.fill;
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.86, 0, Math.PI * 2);
      ctx.fill();
      // Cute icy blue tiny horns
      ctx.fillStyle = '#c8f0ff';
      ctx.strokeStyle = '#73b3d9';
      ctx.lineWidth = 1.5;
      for (const side of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(side * r * 0.38, -r * 0.72);
        ctx.lineTo(side * r * 0.56, -r * 1.12);
        ctx.lineTo(side * r * 0.16, -r * 0.82);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
      this._renderCuteFace(ctx, 0, 2, ob.faceStyle, pal.eye, r / 25, ob);
      ctx.restore();
    }

    _renderObstacleCostume(ctx, ob, town) {
      if (!town || ob.isSpecial) return;
      // Don't double-hat obstacles that already have a giant royal crown or tiny pills too narrow
      if (ob.kind === 'monster_slime_king' && town.id === 'heartlight') return;
      if (ob.kind === 'pill' && ob.w < 44) return;

      const topY = ob.kind === 'pill' || ob.kind === 'diamond' ? -ob.h * 0.5 : ob.kind === 'triangle' ? -ob.r * 0.55 : -(ob.renderR || ob.r);
      const scale = ob.kind === 'pill' ? Math.min(1, ob.w / 62) : clamp((ob.r || ob.h * 0.5) / 24, 0.72, 1.18);

      ctx.save();
      ctx.rotate(-(ob.angle || 0)); // Keep hats/blossoms upright even on spinning shapes!
      ctx.shadowColor = 'transparent';
      ctx.translate(ob.kind === 'monster_bat' ? 0 : 0, topY + 2);
      ctx.scale(scale, scale);

      if (town.creatureStyle && CREATURE_STYLES[town.creatureStyle]) {
        const cs = CREATURE_STYLES[town.creatureStyle];
        if (cs.hat === 'shell') {
          ctx.fillStyle = cs.color;
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.arc(0, 1, 11, Math.PI, 0);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        } else if (cs.hat === 'mushroom') {
          ctx.fillStyle = cs.color;
          ctx.beginPath();
          ctx.ellipse(0, -1, 14, 7.5, 0, Math.PI, 0);
          ctx.closePath();
          ctx.fill();
          ctx.fillStyle = cs.accent;
          ctx.beginPath();
          ctx.arc(-5, -5, 2.2, 0, Math.PI * 2);
          ctx.arc(4, -6, 2.4, 0, Math.PI * 2);
          ctx.fill();
        } else if (cs.hat === 'crystal') {
          ctx.fillStyle = cs.color;
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.moveTo(-8, 1); ctx.lineTo(-4, -10); ctx.lineTo(0, -3); ctx.lineTo(4, -12); ctx.lineTo(8, 1); ctx.closePath();
          ctx.fill();
          ctx.stroke();
        } else if (cs.hat === 'visor') {
          ctx.fillStyle = cs.color;
          drawRoundedRect(ctx, -12, -4, 24, 6, 3);
          ctx.fill();
          ctx.fillStyle = cs.accent;
          ctx.fillRect(-8, -2, 8, 2);
        } else if (cs.hat === 'halo_candy') {
          ctx.strokeStyle = cs.color;
          ctx.lineWidth = 3.2;
          ctx.beginPath();
          ctx.ellipse(0, -6, 11, 3.6, 0, 0, Math.PI * 2);
          ctx.stroke();
        } else if (cs.hat === 'flame') {
          ctx.fillStyle = cs.color;
          ctx.beginPath();
          ctx.moveTo(-7, 1); ctx.quadraticCurveTo(0, -15, 7, 1); ctx.closePath();
          ctx.fill();
          ctx.fillStyle = cs.accent;
          ctx.beginPath();
          ctx.moveTo(-3.5, 1); ctx.quadraticCurveTo(0, -9, 3.5, 1); ctx.closePath();
          ctx.fill();
        } else if (cs.hat === 'gear') {
          ctx.fillStyle = cs.color;
          ctx.strokeStyle = '#fff5d1';
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.arc(0, -4, 7.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        } else if (cs.hat === 'bandana') {
          ctx.fillStyle = cs.color;
          drawRoundedRect(ctx, -12, -2, 24, 5.5, 2.5);
          ctx.fill();
          ctx.fillStyle = cs.accent;
          ctx.beginPath();
          ctx.arc(0, 0.5, 2.6, 0, Math.PI * 2);
          ctx.fill();
        } else if (cs.hat === 'star_cap') {
          ctx.fillStyle = cs.accent;
          ctx.beginPath();
          ctx.arc(0, 1, 11, Math.PI, 0);
          ctx.fill();
          ctx.fillStyle = cs.color;
          drawStar(ctx, 0, -9, 4, 5.5, 2.2, 0);
          ctx.fill();
        } else if (cs.hat === 'prism_crown') {
          ctx.fillStyle = cs.color;
          ctx.strokeStyle = cs.accent;
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(-10, 1); ctx.lineTo(-6, -9); ctx.lineTo(0, -13); ctx.lineTo(6, -9); ctx.lineTo(10, 1); ctx.closePath();
          ctx.fill();
          ctx.stroke();
        }
        ctx.restore();
        return;
      }

      if (town.id === 'peach') {
        // Cute green leaf sprout!
        ctx.strokeStyle = '#4e9f5d';
        ctx.lineWidth = 2.4;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(0, 2);
        ctx.lineTo(0, -8);
        ctx.stroke();
        ctx.fillStyle = '#7de08b';
        ctx.beginPath();
        ctx.ellipse(-6, -10, 6.5, 3.6, -0.45, 0, Math.PI * 2);
        ctx.ellipse(6, -10, 6.5, 3.6, 0.45, 0, Math.PI * 2);
        ctx.fill();
      } else if (town.id === 'sakura') {
        // 5-petal pink sakura blossom hairpin perched playfully on top-right
        ctx.translate(10, 2);
        ctx.fillStyle = '#ff98c0';
        for (let i = 0; i < 5; i++) {
          const a = (i * Math.PI * 2) / 5 - Math.PI * 0.5;
          ctx.beginPath();
          ctx.arc(Math.cos(a) * 5.2, Math.sin(a) * 5.2, 4, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = '#ffe27a';
        ctx.beginPath();
        ctx.arc(0, 0, 2.8, 0, Math.PI * 2);
        ctx.fill();
      } else if (town.id === 'mint') {
        // Cute tiny sailor cap with blue ribbon & gold anchor dot
        ctx.fillStyle = '#ffffff';
        ctx.strokeStyle = '#4097a8';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.ellipse(0, -5, 13, 6.5, 0, Math.PI, 0);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#3ab0c4';
        drawRoundedRect(ctx, -13, -5, 26, 4.5, 2);
        ctx.fill();
        ctx.fillStyle = '#ffda66';
        ctx.beginPath();
        ctx.arc(0, -7, 2.2, 0, Math.PI * 2);
        ctx.fill();
      } else if (town.id === 'candy') {
        // Cute pastel bow with sprinkles
        ctx.translate(6, 1);
        ctx.fillStyle = '#ff72bd';
        ctx.beginPath();
        ctx.moveTo(0, 0); ctx.lineTo(-10, -6); ctx.lineTo(-10, 5); ctx.closePath(); ctx.fill();
        ctx.beginPath();
        ctx.moveTo(0, 0); ctx.lineTo(10, -6); ctx.lineTo(10, 5); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#fff380';
        ctx.beginPath();
        ctx.arc(0, 0, 3.6, 0, Math.PI * 2);
        ctx.fill();
      } else if (town.id === 'honey') {
        // Cozy woven honey sunhat with amber ribbon
        ctx.fillStyle = '#ffe394';
        ctx.strokeStyle = '#c98830';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.ellipse(0, 0, 17, 4.5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(0, -1, 9.5, Math.PI, 0);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#f28b30';
        ctx.fillRect(-9, -3.5, 18, 3);
      } else if (town.id === 'aurora') {
        // Warm knitted winter beanie with fluffy white pom-pom!
        ctx.fillStyle = '#6e82e8';
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(0, 1, 12.5, Math.PI, 0);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#ffffff';
        drawRoundedRect(ctx, -14, -2, 28, 6, 3);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(0, -13, 4.6, 0, Math.PI * 2);
        ctx.fill();
      } else if (town.id === 'heartlight') {
        // Mini golden royal star crown
        ctx.fillStyle = '#ffcb47';
        ctx.strokeStyle = '#855800';
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.moveTo(-9, 1);
        ctx.lineTo(-10, -8);
        ctx.lineTo(-4, -3);
        ctx.lineTo(0, -11);
        ctx.lineTo(4, -3);
        ctx.lineTo(10, -8);
        ctx.lineTo(9, 1);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }

      ctx.restore();
    }

    _renderBlobMonster(ctx, ob, pal) {
      const r = ob.r;
      const squish = Math.sin(ob.monsterPhase || 0) * 0.06;
      ctx.scale(1 + squish, 1 - squish);

      // Cute tiny wiggling stubby feet underneath
      const kick = Math.sin((ob.monsterPhase || 0) * 2) * 3;
      ctx.fillStyle = pal.shade;
      ctx.beginPath();
      ctx.ellipse(-r * 0.42, r * 0.86 + kick * 0.4, 7.5, 5.5, 0.25, 0, Math.PI * 2);
      ctx.ellipse(r * 0.42, r * 0.86 - kick * 0.4, 7.5, 5.5, -0.25, 0, Math.PI * 2);
      ctx.fill();

      // Cute tiny stubby horns / ears on top
      ctx.fillStyle = ob.horned ? '#fff4d6' : pal.fill;
      ctx.beginPath();
      if (ob.horned) {
        ctx.moveTo(-r * 0.56, -r * 0.62);
        ctx.lineTo(-r * 0.78, -r * 1.18);
        ctx.lineTo(-r * 0.22, -r * 0.86);
        ctx.closePath();
        ctx.moveTo(r * 0.56, -r * 0.62);
        ctx.lineTo(r * 0.78, -r * 1.18);
        ctx.lineTo(r * 0.22, -r * 0.86);
        ctx.closePath();
      } else {
        ctx.arc(-r * 0.52, -r * 0.78, r * 0.28, 0, Math.PI * 2);
        ctx.arc(r * 0.52, -r * 0.78, r * 0.28, 0, Math.PI * 2);
      }
      ctx.fill();

      // Soft chubby mochi body
      ctx.beginPath();
      ctx.ellipse(0, 0, r * 1.04, r * 0.96, 0, 0, Math.PI * 2);
      ctx.fillStyle = pal.fill;
      ctx.fill();

      ctx.shadowColor = 'transparent';
      ctx.save();
      ctx.clip();
      ctx.fillStyle = pal.shade;
      ctx.beginPath();
      ctx.ellipse(0, r * 0.44, r * 1.1, r * 0.8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = pal.fill;
      ctx.beginPath();
      ctx.ellipse(0, r * 0.08, r * 1.05, r * 0.86, 0, 0, Math.PI * 2);
      ctx.fill();
      // Candy shine
      ctx.fillStyle = pal.shine;
      ctx.beginPath();
      ctx.ellipse(-r * 0.36, -r * 0.42, r * 0.24, r * 0.13, -0.45, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      ctx.beginPath();
      ctx.ellipse(0, 0, r * 1.04, r * 0.96, 0, 0, Math.PI * 2);
      ctx.lineWidth = 2.4;
      ctx.strokeStyle = 'rgba(255,255,255,0.72)';
      ctx.stroke();

      this._renderCuteFace(ctx, 0, 1, 'cheeky', pal.eye, r / 26, ob);
    }

    _renderPufferMonster(ctx, ob, pal) {
      const r = ob.r;
      const nubs = ob.nubCount || 8;
      // Soft rounded pastel nubs around perimeter
      ctx.fillStyle = pal.shade;
      for (let i = 0; i < nubs; i++) {
        const a = (i * Math.PI * 2) / nubs;
        const nx = Math.cos(a) * (r * 0.95);
        const ny = Math.sin(a) * (r * 0.95);
        ctx.beginPath();
        ctx.arc(nx, ny, 7.2, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.fillStyle = pal.fill;
      ctx.fill();
      ctx.shadowColor = 'transparent';
      ctx.lineWidth = 2.2;
      ctx.strokeStyle = 'rgba(255,255,255,0.7)';
      ctx.stroke();

      // Glossy top gleam
      ctx.fillStyle = pal.shine;
      ctx.beginPath();
      ctx.ellipse(-r * 0.34, -r * 0.38, r * 0.22, r * 0.12, -0.5, 0, Math.PI * 2);
      ctx.fill();

      // Keep face upright while puffer body rotates!
      ctx.save();
      ctx.rotate(-(ob.angle || 0));
      this._renderCuteFace(ctx, 0, 2, 'chompy', pal.eye, r / 24, ob);
      ctx.restore();
    }

    _renderBatMonster(ctx, ob, pal) {
      const r = ob.r;
      const flap = Math.sin(ob.wingPhase || 0) * 0.48;

      // Cute flapping pastel rounded wings
      ctx.fillStyle = pal.shade;
      for (const side of [-1, 1]) {
        ctx.save();
        ctx.translate(side * (r * 0.8), -2);
        ctx.rotate(side * flap);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(side * 16, -16, side * 26, -6);
        ctx.quadraticCurveTo(side * 22, 8, side * 12, 8);
        ctx.quadraticCurveTo(side * 6, 13, 0, 7);
        ctx.closePath();
        ctx.fill();
        ctx.lineWidth = 1.6;
        ctx.strokeStyle = 'rgba(255,255,255,0.55)';
        ctx.stroke();
        ctx.restore();
      }

      // Little pointed candy ears
      ctx.fillStyle = pal.fill;
      ctx.beginPath();
      ctx.moveTo(-r * 0.55, -r * 0.6);
      ctx.lineTo(-r * 0.65, -r * 1.15);
      ctx.lineTo(-r * 0.18, -r * 0.84);
      ctx.closePath();
      ctx.moveTo(r * 0.55, -r * 0.6);
      ctx.lineTo(r * 0.65, -r * 1.15);
      ctx.lineTo(r * 0.18, -r * 0.84);
      ctx.closePath();
      ctx.fill();

      // Round oval body
      ctx.beginPath();
      ctx.ellipse(0, 0, r * 1.05, r * 0.94, 0, 0, Math.PI * 2);
      ctx.fillStyle = pal.fill;
      ctx.fill();
      ctx.shadowColor = 'transparent';
      ctx.lineWidth = 2.2;
      ctx.strokeStyle = 'rgba(255,255,255,0.72)';
      ctx.stroke();

      // Tiny glossy shine
      ctx.fillStyle = pal.shine;
      ctx.beginPath();
      ctx.ellipse(-r * 0.36, -r * 0.38, r * 0.2, r * 0.11, -0.5, 0, Math.PI * 2);
      ctx.fill();

      this._renderCuteFace(ctx, 0, 2, 'chompy', pal.eye, r / 22, ob);
    }

    _renderCyclopsMonster(ctx, ob, pal) {
      const w = ob.w;
      const h = ob.h;
      const hw = w * 0.5;
      const hh = h * 0.5;
      const bob = Math.sin(ob.monsterPhase || 0) * 4;

      // Cute wiggling bobble antenna on top
      ctx.strokeStyle = pal.shade;
      ctx.lineWidth = 4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(0, -hh + 3);
      ctx.quadraticCurveTo(bob * 1.2, -hh - 10, bob, -hh - 16);
      ctx.stroke();
      ctx.fillStyle = '#ffe07d';
      ctx.beginPath();
      ctx.arc(bob, -hh - 17, 5.5, 0, Math.PI * 2);
      ctx.fill();

      // Rounded tall marshmallow body
      drawRoundedRect(ctx, -hw, -hh, w, h, w * 0.44);
      ctx.fillStyle = pal.fill;
      ctx.fill();
      ctx.shadowColor = 'transparent';
      ctx.save();
      ctx.clip();
      ctx.fillStyle = pal.shade;
      ctx.fillRect(-hw, hh - 9, w, 12);
      ctx.fillStyle = pal.shine;
      drawRoundedRect(ctx, -hw + 8, -hh + 5, w * 0.32, 10, 5);
      ctx.fill();
      ctx.restore();

      drawRoundedRect(ctx, -hw, -hh, w, h, w * 0.44);
      ctx.lineWidth = 2.4;
      ctx.strokeStyle = 'rgba(255,255,255,0.72)';
      ctx.stroke();

      // Giant adorable expressive single eye!
      const eyeY = -4;
      const eyeR = 12.5;
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(0, eyeY, eyeR, 0, Math.PI * 2);
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = pal.eye;
      ctx.stroke();

      const expr = ob.expr || 'idle';
      if (expr === 'missed_close') {
        // Dizzy spiral / tiny shocked pupil
        ctx.fillStyle = pal.eye;
        ctx.beginPath();
        ctx.arc(0, eyeY, 3.2, 0, Math.PI * 2);
        ctx.fill();
        // Little open O mouth
        ctx.strokeStyle = pal.eye;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 14, 3.2, 0, Math.PI * 2);
        ctx.stroke();
      } else if (expr === 'missed_safe') {
        // Sleepy half-lidded disappointed eye
        ctx.fillStyle = pal.eye;
        ctx.beginPath();
        ctx.arc(0, eyeY + 2, 4.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = pal.fill;
        ctx.fillRect(-eyeR, eyeY - eyeR, eyeR * 2, eyeR * 0.85);
        ctx.strokeStyle = pal.eye;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(-eyeR + 2, eyeY - 1);
        ctx.lineTo(eyeR - 2, eyeY - 1);
        ctx.stroke();
        // Tiny sad pout
        ctx.beginPath();
        ctx.arc(0, 16, 3.4, Math.PI + 0.3, Math.PI * 2 - 0.3);
        ctx.stroke();
      } else if (expr === 'caught') {
        // Happy ^ arc eye!
        ctx.strokeStyle = pal.eye;
        ctx.lineWidth = 2.8;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.arc(0, eyeY + 3, 6.5, Math.PI + 0.3, Math.PI * 2 - 0.3);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(0, 13, 4.5, 0.15, Math.PI - 0.15);
        ctx.stroke();
      } else {
        // Tracking pupil following the player orb!
        const lx = clamp((ob.lookX || 0) * 1.4, -4.5, 4.5);
        const ly = clamp((ob.lookY || 0) * 1.4, -3.5, 3.5);
        const pupilR = expr === 'alert' ? 6.2 : 5.4;
        ctx.fillStyle = pal.eye;
        ctx.beginPath();
        ctx.arc(lx, eyeY + ly, pupilR, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(lx - 2, eyeY + ly - 2, 2, 0, Math.PI * 2);
        ctx.fill();
        // Cute mouth
        ctx.strokeStyle = pal.eye;
        ctx.lineWidth = 2;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.arc(0, 13, expr === 'alert' ? 3.5 : 3, expr === 'alert' ? 0 : 0.25, expr === 'alert' ? Math.PI * 2 : Math.PI - 0.25);
        ctx.stroke();
      }

      // Rosy blush cheeks
      ctx.fillStyle = 'rgba(255, 107, 145, 0.32)';
      ctx.beginPath();
      ctx.ellipse(-14, 9, 4, 2.3, 0, 0, Math.PI * 2);
      ctx.ellipse(14, 9, 4, 2.3, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    _renderCuteFace(ctx, cx, cy, style, color, scale = 1, ob = null) {
      const expr = (ob && ob.expr) || 'idle';
      const gx = ob ? clamp((ob.lookX || 0) * 0.55, -2, 2) : 0;
      const gy = ob ? clamp((ob.lookY || 0) * 0.45, -1.5, 1.5) : 0;

      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(scale, scale);
      ctx.fillStyle = color;
      ctx.strokeStyle = color;
      ctx.lineCap = 'round';
      ctx.lineWidth = 2.1;

      if (expr === 'caught') {
        // Gleeful ^ ^ giggle eyes when it tagged the orb!
        ctx.beginPath();
        ctx.arc(-7.5, 0, 3.2, Math.PI + 0.25, Math.PI * 2 - 0.25);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(7.5, 0, 3.2, Math.PI + 0.25, Math.PI * 2 - 0.25);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(0, 2, 4.2, 0.15, Math.PI - 0.15);
        ctx.stroke();
      } else if (expr === 'missed_close') {
        // Dramatic shocked > < eyes & little "o" mouth when narrowly dodged!
        ctx.beginPath();
        ctx.moveTo(-10.5, -4);
        ctx.lineTo(-5.5, -1);
        ctx.lineTo(-10.5, 2);
        ctx.moveTo(10.5, -4);
        ctx.lineTo(5.5, -1);
        ctx.lineTo(10.5, 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(0, 4.5, 2.3, 0, Math.PI * 2);
        ctx.stroke();
      } else if (expr === 'missed_safe') {
        // Cute disappointed pout / sigh when orb slipped safely past!
        ctx.beginPath();
        ctx.moveTo(-10, -1.5);
        ctx.lineTo(-5, -0.5);
        ctx.moveTo(5, -0.5);
        ctx.lineTo(10, -1.5);
        ctx.stroke();
        // Tiny frown/pout arc
        ctx.beginPath();
        ctx.arc(0, 6.2, 3.1, Math.PI + 0.35, Math.PI * 2 - 0.35);
        ctx.stroke();
      } else if (expr === 'alert') {
        // Wide excited tracking eyes looking right at the orb!
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(-7.5, -1.5, 4.1, 0, Math.PI * 2);
        ctx.arc(7.5, -1.5, 4.1, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(-7.5 + gx * 0.7, -1.5 + gy * 0.7, 2.4, 0, Math.PI * 2);
        ctx.arc(7.5 + gx * 0.7, -1.5 + gy * 0.7, 2.4, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(0, 4.5, 2.6, 0.2, Math.PI - 0.2);
        ctx.stroke();
      } else if (style === 'chompy') {
        // Cute mischievous monster eyes + tiny white tooth!
        ctx.beginPath();
        ctx.arc(-7.5 + gx, -2 + gy, 2.4, 0, Math.PI * 2);
        ctx.arc(7.5 + gx, -2 + gy, 2.4, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(0, 1.5, 4.2, 0.15, Math.PI - 0.15);
        ctx.stroke();
        // Tiny cute single fang triangle
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.moveTo(-2.5, 4.4);
        ctx.lineTo(-0.5, 7.6);
        ctx.lineTo(1.5, 4.8);
        ctx.closePath();
        ctx.fill();
      } else if (style === 'sleepy') {
        ctx.beginPath();
        ctx.arc(-8, -1, 3, 0.2, Math.PI - 0.2);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(8, -1, 3, 0.2, Math.PI - 0.2);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(0, 4, 1.5, 0, Math.PI * 2);
        ctx.fill();
      } else if (style === 'wink') {
        ctx.beginPath();
        ctx.arc(-8 + gx * 0.6, -1 + gy * 0.6, 2.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(5, -1);
        ctx.lineTo(11, -1);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(0, 2, 3.2, 0.15, Math.PI - 0.15);
        ctx.stroke();
      } else if (style === 'cheeky') {
        ctx.beginPath();
        ctx.arc(-7.5 + gx, -2 + gy, 2.3, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(7.5 + gx, -2 + gy, 2.3, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(0, 2.5, 3, 0.2, Math.PI - 0.2);
        ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.arc(-7.5 + gx, -2 + gy, 2.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(7.5 + gx, -2 + gy, 2.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(0, 1.5, 3.6, 0.2, Math.PI - 0.2);
        ctx.stroke();
      }

      // Soft rosy blush dots
      ctx.globalAlpha = expr === 'missed_close' ? 0.45 : 0.28;
      ctx.fillStyle = '#ff6b91';
      ctx.beginPath();
      ctx.ellipse(-12.5, 2.5, 2.8, 1.7, 0, 0, Math.PI * 2);
      ctx.ellipse(12.5, 2.5, 2.8, 1.7, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    }

    _renderAllPowerEffects(ctx, isHoriz) {
      const x = this.orb.x;
      const y = this.orb.y;
      const t = this.globalTime;
      const r = ORB_RADIUS * this.orbScale;

      // 1. ROCKET — Wide Blazing Forward Shooter Cone + Rear Thruster Exhaust Flame!
      if (this._hasPowerEffect('rocket')) {
        ctx.save();
        ctx.translate(x, y);
        if (isHoriz) ctx.rotate(Math.PI * 0.5); // Rotate upward cone to shoot right!
        const flicker = 0.9 + Math.sin(t * 42) * 0.1;
        const reach = 128 * flicker;
        const g = ctx.createLinearGradient(0, -10, 0, -reach);
        g.addColorStop(0, 'rgba(255, 250, 200, 0.88)');
        g.addColorStop(0.35, 'rgba(255, 165, 65, 0.62)');
        g.addColorStop(0.75, 'rgba(255, 102, 102, 0.3)');
        g.addColorStop(1, 'rgba(255, 102, 102, 0)');
        // Wide fan shooter cone
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(-22, -r * 0.35);
        ctx.lineTo(-86 * flicker, -reach);
        ctx.quadraticCurveTo(0, -reach - 18, 86 * flicker, -reach);
        ctx.lineTo(22, -r * 0.35);
        ctx.closePath();
        ctx.fill();

        // Moving curved blaster wave ribs inside the wide cone
        ctx.strokeStyle = 'rgba(255, 248, 210, 0.72)';
        ctx.lineWidth = 2.6;
        ctx.lineCap = 'round';
        for (let k = 0; k < 3; k++) {
          const p = ((t * 3.8 + k / 3) % 1);
          const wy = -r * 0.6 - p * (reach - 16);
          const hw = 20 + p * 58;
          ctx.globalAlpha = (1 - p) * 0.82;
          ctx.beginPath();
          ctx.moveTo(-hw, wy + 8);
          ctx.quadraticCurveTo(0, wy - 10, hw, wy + 8);
          ctx.stroke();
        }
        ctx.globalAlpha = 1;

        // Rear rocket booster flame tail behind Pip
        const tailLen = 28 + Math.sin(t * 50) * 10;
        ctx.fillStyle = 'rgba(255, 128, 64, 0.82)';
        ctx.beginPath();
        ctx.moveTo(-10, r * 0.75);
        ctx.lineTo(0, r * 0.75 + tailLen);
        ctx.lineTo(10, r * 0.75);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#fff9c4';
        ctx.beginPath();
        ctx.moveTo(-5, r * 0.75);
        ctx.lineTo(0, r * 0.75 + tailLen * 0.58);
        ctx.lineTo(5, r * 0.75);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }

      // 2. MAGNET — Contracting crimson pull rings pulling inward toward Pip!
      if (this._hasPowerEffect('magnet')) {
        ctx.save();
        for (let k = 0; k < 3; k++) {
          const p = 1 - ((t * 1.4 + k / 3) % 1); // Shrinks inward 1 -> 0
          const mr = r + 14 + p * 74;
          ctx.globalAlpha = Math.sin(p * Math.PI) * 0.52;
          ctx.strokeStyle = k % 2 === 0 ? '#ff6f8e' : '#ff9cb8';
          ctx.lineWidth = 3;
          ctx.setLineDash([12, 10]);
          ctx.beginPath();
          ctx.arc(x, y, mr, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.setLineDash([]);
        ctx.restore();
      }

      // 3. SHIELD — Double-lined glowing emerald dome bubble + glint!
      if ((this.activePower.shieldCharges || 0) > 0) {
        const sr = r + 13 + Math.sin(t * 6) * 2;
        ctx.save();
        ctx.fillStyle = 'rgba(93, 216, 168, 0.16)';
        ctx.strokeStyle = '#4ad4a0';
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.arc(x, y, sr, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.78)';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.arc(x, y, sr - 4, -Math.PI * 0.8 + Math.sin(t * 2) * 0.25, -Math.PI * 0.25 + Math.sin(t * 2) * 0.25);
        ctx.stroke();
        ctx.restore();
      }

      // 4. FREEZE — Orbiting frost crystals + icy halo ring!
      if (this._hasPowerEffect('freeze')) {
        ctx.save();
        ctx.strokeStyle = 'rgba(130, 224, 255, 0.7)';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(x, y, r + 16, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = '#e8faff';
        for (let i = 0; i < 6; i++) {
          const a = t * 1.6 + (i * Math.PI * 2) / 6;
          drawStar(ctx, x + Math.cos(a) * (r + 18), y + Math.sin(a) * (r + 18), 6, 6.5, 2.5, a);
          ctx.fill();
        }
        ctx.restore();
      }

      // 5. NOVA — Charging amber radial pulse aura!
      if (this._hasPowerEffect('nova')) {
        const pulse = (t * 2.2) % 1;
        ctx.save();
        ctx.globalAlpha = (1 - pulse) * 0.55;
        ctx.strokeStyle = '#ff9c42';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(x, y, r + 8 + pulse * 44, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // 6. VORTEX — 3-arm spinning cyan spiral cyclone!
      if (this._hasPowerEffect('vortex')) {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(t * 4.2);
        ctx.strokeStyle = 'rgba(92, 188, 255, 0.65)';
        ctx.lineWidth = 3.2;
        ctx.lineCap = 'round';
        for (let arm = 0; arm < 3; arm++) {
          ctx.save();
          ctx.rotate((arm * Math.PI * 2) / 3);
          ctx.beginPath();
          for (let s = 0; s <= 14; s++) {
            const frac = s / 14;
            const ang = frac * Math.PI * 1.15;
            const rr = r + 6 + frac * 46;
            const px = Math.cos(ang) * rr;
            const py = Math.sin(ang) * rr;
            if (s === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.stroke();
          ctx.restore();
        }
        ctx.restore();
      }

      // 7. RAINBOW — Spinning concentric prism aura!
      if (this._hasPowerEffect('rainbow')) {
        ctx.save();
        const hue = this.rainbowHue % 360;
        ctx.strokeStyle = `hsla(${hue}, 95%, 68%, 0.78)`;
        ctx.lineWidth = 4.2;
        ctx.beginPath();
        ctx.arc(x, y, r + 10 + Math.sin(t * 8) * 2.5, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = `hsla(${(hue + 140) % 360}, 95%, 72%, 0.55)`;
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.arc(x, y, r + 18, t * 3, t * 3 + Math.PI * 1.4);
        ctx.stroke();
        ctx.restore();
      }

      // 8. GIANT — Orbiting spectral lilac ghost wisps!
      if (this._hasPowerEffect('giant')) {
        ctx.save();
        for (let i = 0; i < 4; i++) {
          const a = t * 2.4 + (i * Math.PI * 2) / 4;
          ctx.fillStyle = 'rgba(205, 185, 255, 0.45)';
          ctx.beginPath();
          ctx.arc(x + Math.cos(a) * (r + 8), y + Math.sin(a) * (r + 8), 8 + Math.sin(t * 6 + i) * 2, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      // 9. SHRINK (MICRO) — Sleek emerald speed rings!
      if (this._hasPowerEffect('shrink')) {
        ctx.save();
        ctx.strokeStyle = '#4ad4a0';
        ctx.lineWidth = 2;
        ctx.setLineDash([6, 6]);
        ctx.beginPath();
        ctx.arc(x, y, r + 8, -t * 5, -t * 5 + Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();
      }

      // 10. GOLD (MIDAS) — Shimmering golden crown aura + spinning stars + multiplier pill!
      if (this._hasPowerEffect('gold')) {
        ctx.save();
        ctx.strokeStyle = 'rgba(255, 203, 71, 0.78)';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(x, y, r + 14 + Math.sin(t * 5) * 2, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = '#ffcb47';
        for (let i = 0; i < 4; i++) {
          const a = -t * 2.2 + (i * Math.PI) / 2;
          drawStar(ctx, x + Math.cos(a) * (r + 16), y + Math.sin(a) * (r + 16), 4, 6.5, 2.6, a);
          ctx.fill();
        }
        ctx.font = '700 11px Fredoka, ui-rounded, sans-serif';
        ctx.textAlign = 'center';
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 3;
        const multTxt = `${this.activePower.scoreMult || 2}×`;
        ctx.strokeText(multTxt, x, y + r + 24);
        ctx.fillStyle = '#c47b00';
        ctx.fillText(multTxt, x, y + r + 24);
        ctx.restore();
      }

      // 11. TWIN — Cute smiling orbiting mini-Pip clone!
      if (this._hasPowerEffect('twin')) {
        const tx = x + Math.cos(this.twinAngle) * 48;
        const ty = y + Math.sin(this.twinAngle) * 48;
        ctx.save();
        ctx.strokeStyle = 'rgba(212, 140, 255, 0.42)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(x, y, 48, this.twinAngle - 1.0, this.twinAngle);
        ctx.stroke();
        ctx.fillStyle = '#d48cff';
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.arc(tx, ty, 13, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#50286b';
        ctx.beginPath();
        ctx.arc(tx - 3.8, ty - 1.5, 1.9, 0, Math.PI * 2);
        ctx.arc(tx + 3.8, ty - 1.5, 1.9, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    _renderPowerUps(ctx) {
      for (const pu of this.powerups) {
        const pulse = 1 + Math.sin(pu.phase) * 0.11;
        ctx.save();
        ctx.translate(pu.x, pu.y);
        ctx.scale(pulse, pulse);

        const col = pu.color || '#ff7fb8';
        // Glowing soft aura ring
        const aura = ctx.createRadialGradient(0, 0, 5, 0, 0, pu.r * 1.9);
        if (pu.type === 'rainbow') {
          aura.addColorStop(0, `hsla(${(this.rainbowHue + pu.phase * 40) % 360}, 100%, 72%, 0.72)`);
        } else {
          aura.addColorStop(0, col);
        }
        aura.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.globalAlpha = 0.65;
        ctx.fillStyle = aura;
        ctx.beginPath();
        ctx.arc(0, 0, pu.r * 1.9, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;

        // Crisp round candy capsule with tier tint ring
        ctx.fillStyle =
          pu.type === 'rainbow'
            ? `hsl(${(this.rainbowHue + pu.phase * 35) % 360}, 95%, 80%)`
            : pu.tint || '#fff9fc';
        ctx.strokeStyle = col;
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.arc(0, 0, pu.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Crisp inner icon + tiny tier crown/star badge
        ctx.font = '19px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(pu.icon || (POWERUP_CONFIG[pu.type] && POWERUP_CONFIG[pu.type].icon) || '✨', 0, 1);
        if (pu.badge) {
          ctx.font = '11px sans-serif';
          ctx.fillText(pu.badge, pu.r * 0.72, -pu.r * 0.68);
        }
        ctx.restore();
      }
    }

    _renderLaserBeam(ctx) {
      if (!this._hasPowerEffect('laser') || this.state !== 'playing') return;
      const isHoriz = this.activeWorld && this.activeWorld.routeMode === 'horizontal';
      const flicker = 0.85 + Math.sin(this.globalTime * 48) * 0.15;

      ctx.save();
      if (isHoriz) {
        const leftX = this.orb.x + 12;
        const rightX = this.laserHitY !== null ? this.laserHitY : LOGICAL_W + 20;
        const hOuter = 22 * flicker;
        const grad = ctx.createLinearGradient(0, this.orb.y - hOuter, 0, this.orb.y + hOuter);
        grad.addColorStop(0, 'rgba(69, 227, 255, 0)');
        grad.addColorStop(0.5, this._hasPowerEffect('rainbow') ? `hsla(${this.rainbowHue}, 95%, 65%, 0.6)` : 'rgba(69, 227, 255, 0.54)');
        grad.addColorStop(1, 'rgba(69, 227, 255, 0)');
        ctx.fillStyle = grad;
        ctx.fillRect(leftX, this.orb.y - hOuter, rightX - leftX, hOuter * 2);
        ctx.fillStyle = '#fffef0';
        ctx.fillRect(leftX, this.orb.y - 4.5 * flicker, rightX - leftX, 9 * flicker);
        ctx.fillStyle = '#8ef0ff';
        ctx.beginPath();
        ctx.arc(leftX, this.orb.y, 10 * flicker, 0, Math.PI * 2);
        ctx.fill();
      } else {
        const topY = this.laserHitY !== null ? this.laserHitY : -10;
        const botY = this.orb.y - 12;
        const wOuter = 24 * flicker;
        const grad = ctx.createLinearGradient(this.orb.x - wOuter, 0, this.orb.x + wOuter, 0);
        grad.addColorStop(0, 'rgba(69, 227, 255, 0)');
        grad.addColorStop(0.5, this._hasPowerEffect('rainbow') ? `hsla(${this.rainbowHue}, 95%, 65%, 0.6)` : 'rgba(69, 227, 255, 0.52)');
        grad.addColorStop(1, 'rgba(69, 227, 255, 0)');
        ctx.fillStyle = grad;
        ctx.fillRect(this.orb.x - wOuter, topY, wOuter * 2, botY - topY);
        ctx.fillStyle = '#fffef0';
        ctx.globalAlpha = 0.92;
        ctx.fillRect(this.orb.x - 4.5 * flicker, topY, 9 * flicker, botY - topY);
        ctx.globalAlpha = 1;
        ctx.fillStyle = '#8ef0ff';
        ctx.beginPath();
        ctx.arc(this.orb.x, botY, 10 * flicker, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(this.orb.x, botY, 5.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    _renderTrail(ctx) {
      const isRainbow = this.activePower && this.activePower.type === 'rainbow';
      const isGiant = this.activePower && this.activePower.type === 'giant';
      for (let i = 0; i < this.orb.trail.length; i++) {
        const tr = this.orb.trail[i];
        const t = tr.life / tr.maxLife;
        ctx.save();
        ctx.globalAlpha = t * (isRainbow ? 0.58 : isGiant ? 0.28 : 0.36);
        if (isRainbow) {
          ctx.fillStyle = `hsl(${(this.rainbowHue + i * 28) % 360}, 95%, 72%)`;
        } else if (isGiant) {
          ctx.fillStyle = '#dfd3ff';
        } else if (this.orb.auraFlash > 0.1) {
          ctx.fillStyle = '#ffdc73';
        } else {
          ctx.fillStyle = '#ffc2d6';
        }
        ctx.beginPath();
        ctx.arc(tr.x, tr.y, tr.r * (0.4 + t * 0.6) * (isGiant ? 1.85 : 1), 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    _renderOrbExplosion(ctx) {
      const ex = this.orbExplosion;
      if (!ex) return;
      const p = clamp(ex.elapsed / ex.duration, 0, 1);
      if (p >= 1) return;

      ctx.save();
      // 1. Expanding pastel pink & white shockwave rings
      const ringR = 18 + Math.pow(p, 0.55) * 98;
      ctx.globalAlpha = (1 - p) * 0.78;
      ctx.strokeStyle = '#ff6f96';
      ctx.lineWidth = Math.max(1.5, 8 * (1 - p));
      ctx.beginPath();
      ctx.arc(ex.x, ex.y, ringR, 0, Math.PI * 2);
      ctx.stroke();

      ctx.globalAlpha = (1 - p) * 0.6;
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = Math.max(1, 5 * (1 - p));
      ctx.beginPath();
      ctx.arc(ex.x, ex.y, ringR * 0.72, 0, Math.PI * 2);
      ctx.stroke();

      // 2. Bright initial pop flash
      if (p < 0.28) {
        const fp = 1 - p / 0.28;
        const fg = ctx.createRadialGradient(ex.x, ex.y, 4, ex.x, ex.y, 58 * (1 + p * 1.4));
        fg.addColorStop(0, `rgba(255, 255, 255, ${fp * 0.95})`);
        fg.addColorStop(0.55, `rgba(255, 166, 198, ${fp * 0.65})`);
        fg.addColorStop(1, 'rgba(255, 166, 198, 0)');
        ctx.globalAlpha = 1;
        ctx.fillStyle = fg;
        ctx.beginPath();
        ctx.arc(ex.x, ex.y, 58 * (1 + p * 1.4), 0, Math.PI * 2);
        ctx.fill();
      }

      // 3. Flying pink bubble-shard droplets
      for (let i = 0; i < ex.shards.length; i++) {
        const sh = ex.shards[i];
        ctx.globalAlpha = clamp((1 - p) * 1.25, 0, 1);
        ctx.fillStyle = sh.color;
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(sh.x, sh.y, sh.r * (1 - p * 0.45), 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }

      ctx.restore();
    }

    _renderOrb(ctx) {
      if (this.orbExplosion && this.orbExplosion.elapsed > 0.04) return;
      const o = this.orb;
      const isRainbow = this.activePower && this.activePower.type === 'rainbow';
      const isGiant = this.activePower && this.activePower.type === 'giant';
      const isLaser = this.activePower && this.activePower.type === 'laser';
      const pulse = 1 + Math.sin(this.globalTime * (isRainbow ? 10 : 4.5)) * (isRainbow ? 0.09 : 0.055);
      const speedRatio = clamp(Math.abs(o.vx) / 620, 0, 0.14);
      const petObj = this.state === 'start' && this.pet ? this.pet : null;
      const scaleX = (1 + speedRatio) * this.orbScale * (petObj ? petObj.squishX : 1);
      const scaleY = (1 - speedRatio * 0.55) * this.orbScale * (petObj ? petObj.squishY : 1);

      ctx.save();
      ctx.translate(o.x, o.y);
      if (petObj && petObj.activity === 'spin') {
        ctx.rotate(petObj.spinAngle);
      } else if (petObj && petObj.activity === 'pet') {
        ctx.rotate(Math.sin(this.globalTime * 10) * 0.08);
      }

      // Soft translucent ghost flicker during giant phase or post-power grace blink
      if (this.powerGraceTimer > 0) {
        ctx.globalAlpha = Math.sin(this.globalTime * 26) > 0 ? 0.48 : 0.92;
      } else if (isGiant) {
        ctx.globalAlpha = 0.72 + Math.sin(this.globalTime * 6) * 0.08;
      }

      // Wide outer soft glowing halo
      const haloR = o.radius * this.orbScale * (2.55 * pulse + o.auraFlash * 0.5);
      const halo = ctx.createRadialGradient(0, 0, o.radius * this.orbScale * 0.3, 0, 0, haloR);
      if (isRainbow) {
        halo.addColorStop(0, `hsla(${this.rainbowHue}, 100%, 72%, 0.72)`);
        halo.addColorStop(0.5, `hsla(${(this.rainbowHue + 90) % 360}, 95%, 76%, 0.34)`);
        halo.addColorStop(1, 'rgba(255, 255, 255, 0)');
      } else if (isGiant) {
        halo.addColorStop(0, 'rgba(186, 162, 255, 0.55)');
        halo.addColorStop(0.55, 'rgba(218, 206, 255, 0.25)');
        halo.addColorStop(1, 'rgba(255, 255, 255, 0)');
      } else if (isLaser) {
        halo.addColorStop(0, 'rgba(92, 232, 255, 0.58)');
        halo.addColorStop(0.5, 'rgba(160, 240, 255, 0.24)');
        halo.addColorStop(1, 'rgba(255, 255, 255, 0)');
      } else if (o.auraFlash > 0.05) {
        halo.addColorStop(0, `rgba(255, 212, 82, ${0.55 + o.auraFlash * 0.25})`);
        halo.addColorStop(0.5, 'rgba(255, 224, 130, 0.22)');
        halo.addColorStop(1, 'rgba(255, 224, 130, 0)');
      } else {
        halo.addColorStop(0, 'rgba(255, 136, 174, 0.52)');
        halo.addColorStop(0.45, 'rgba(255, 175, 204, 0.22)');
        halo.addColorStop(1, 'rgba(255, 195, 220, 0)');
      }
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(0, 0, haloR, 0, Math.PI * 2);
      ctx.fill();

      // Cute squash-and-stretch body
      ctx.scale(scaleX, scaleY);

      // Soft shadow directly under orb
      ctx.fillStyle = 'rgba(130, 82, 135, 0.14)';
      ctx.beginPath();
      ctx.ellipse(0, o.radius + 5, o.radius * 0.72, 4.5, 0, 0, Math.PI * 2);
      ctx.fill();

      // Draw Hero Cape / Royal Mantle billowing BEHIND Pip's round body!
      if (!o.shocked && this.equippedCostume) {
        this._renderPipBackCapeLayer(ctx, o.radius);
      }

      // Glowing radial body (morphs for Rainbow / Giant Ghost / Laser!)
      const bodyGrad = ctx.createRadialGradient(-o.radius * 0.32, -o.radius * 0.35, 3, 0, 0, o.radius);
      if (isRainbow) {
        bodyGrad.addColorStop(0, '#ffffff');
        bodyGrad.addColorStop(0.45, `hsl(${this.rainbowHue}, 100%, 76%)`);
        bodyGrad.addColorStop(1, `hsl(${(this.rainbowHue + 110) % 360}, 95%, 64%)`);
      } else if (isGiant) {
        bodyGrad.addColorStop(0, '#ffffff');
        bodyGrad.addColorStop(0.55, '#ece5ff');
        bodyGrad.addColorStop(1, '#c5b4f8');
      } else if (isLaser) {
        bodyGrad.addColorStop(0, '#ffffff');
        bodyGrad.addColorStop(0.5, '#a8f2ff');
        bodyGrad.addColorStop(1, '#49cbe8');
      } else if (o.auraFlash > 0.15) {
        bodyGrad.addColorStop(0, '#fffdf0');
        bodyGrad.addColorStop(0.55, '#ffe07d');
        bodyGrad.addColorStop(1, '#ffb838');
      } else {
        const colItem = (this.equippedCostume && getWardrobeItem(this.equippedCostume.color)) || { light: '#fff9fc', mid: '#ffb7cd', dark: '#ff779d' };
        bodyGrad.addColorStop(0, colItem.light);
        bodyGrad.addColorStop(0.5, colItem.mid);
        bodyGrad.addColorStop(1, colItem.dark);
      }
      ctx.fillStyle = bodyGrad;
      ctx.beginPath();
      ctx.arc(0, 0, o.radius, 0, Math.PI * 2);
      ctx.fill();

      // Crisp glossy highlight ring
      ctx.lineWidth = isRainbow ? 3 : 2.4;
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.94)';
      ctx.stroke();

      // Tiny glossy oval shine
      ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
      ctx.beginPath();
      ctx.ellipse(-6.5, -8, 4.8, 2.7, -0.5, 0, Math.PI * 2);
      ctx.fill();

      // Adorable expressive face
      const fx = o.lookX;
      ctx.fillStyle = '#602e4b';
      ctx.strokeStyle = '#602e4b';
      ctx.lineCap = 'round';
      ctx.lineWidth = 2.1;

      const petAct = this.state === 'start' && this.pet ? this.pet.activity : null;

      if (o.shocked) {
        const drawX = (ex, ey) => {
          ctx.beginPath();
          ctx.moveTo(ex - 2.6, ey - 2.6);
          ctx.lineTo(ex + 2.6, ey + 2.6);
          ctx.moveTo(ex + 2.6, ey - 2.6);
          ctx.lineTo(ex - 2.6, ey + 2.6);
          ctx.stroke();
        };
        drawX(-5.5, -1);
        drawX(5.5, -1);
        ctx.beginPath();
        ctx.arc(0, 5.5, 2.5, 0, Math.PI * 2);
        ctx.stroke();
      } else if (petAct === 'love') {
        // Cute tiny pink heart eyes!
        const drawMiniHeart = (hx, hy) => {
          ctx.save();
          ctx.translate(hx + fx * 0.6, hy);
          ctx.fillStyle = '#ff3b7a';
          ctx.beginPath();
          ctx.moveTo(0, 2.4);
          ctx.bezierCurveTo(-4, -0.5, -4, -3.8, -1.8, -3.8);
          ctx.bezierCurveTo(-0.5, -3.8, 0, -2.5, 0, -2.5);
          ctx.bezierCurveTo(0, -2.5, 0.5, -3.8, 1.8, -3.8);
          ctx.bezierCurveTo(4, -3.8, 4, -0.5, 0, 2.4);
          ctx.fill();
          ctx.restore();
        };
        drawMiniHeart(-5.8, -0.2);
        drawMiniHeart(5.8, -0.2);
        ctx.fillStyle = 'rgba(255, 110, 148, 0.65)';
        ctx.beginPath();
        ctx.ellipse(-9.5 + fx * 0.5, 3.6, 3.2, 1.9, 0, 0, Math.PI * 2);
        ctx.ellipse(9.5 + fx * 0.5, 3.6, 3.2, 1.9, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(fx * 0.5, 2.8, 3.2, 0.2, Math.PI - 0.2);
        ctx.stroke();
      } else if (petAct === 'nap') {
        // Sleepy closed curved eyes + tiny gentle breathing O mouth
        ctx.beginPath();
        ctx.arc(-5.6, 0.4, 2.6, 0.2, Math.PI - 0.2);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(5.6, 0.4, 2.6, 0.2, Math.PI - 0.2);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(0, 4.8, 1.3 + Math.sin(this.globalTime * 2) * 0.4, 0, Math.PI * 2);
        ctx.stroke();
      } else if (petAct === 'sing' || petAct === 'pet') {
        // Blissful happy ^ ^ eyes!
        ctx.beginPath();
        ctx.arc(-5.6 + fx * 0.5, 0.8, 2.7, Math.PI + 0.25, Math.PI * 2 - 0.25);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(5.6 + fx * 0.5, 0.8, 2.7, Math.PI + 0.25, Math.PI * 2 - 0.25);
        ctx.stroke();
        ctx.fillStyle = 'rgba(255, 110, 148, 0.58)';
        ctx.beginPath();
        ctx.ellipse(-9.5 + fx * 0.5, 3.2, 3.1, 1.8, 0, 0, Math.PI * 2);
        ctx.ellipse(9.5 + fx * 0.5, 3.2, 3.1, 1.8, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        if (petAct === 'sing') {
          ctx.arc(fx * 0.5, 4.5, 2.2, 0, Math.PI * 2);
        } else {
          ctx.arc(fx * 0.5, 2.4, 3.1, 0.2, Math.PI - 0.2);
        }
        ctx.stroke();
      } else if (petAct === 'tickle') {
        // Giggling > < eyes!
        ctx.beginPath();
        ctx.moveTo(-8, -2.5); ctx.lineTo(-3.8, 0); ctx.lineTo(-8, 2.5);
        ctx.moveTo(8, -2.5); ctx.lineTo(3.8, 0); ctx.lineTo(8, 2.5);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(0, 3.2, 3.2, 0.15, Math.PI - 0.15);
        ctx.stroke();
      } else if (petAct === 'boop' || petAct === 'surprised') {
        // Surprised wide sparkly eyes & cute tiny "o"!
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(-5.6, -0.8, 3.6, 0, Math.PI * 2);
        ctx.arc(5.6, -0.8, 3.6, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#602e4b';
        ctx.beginPath();
        ctx.arc(-5.6, -0.8, 2.1, 0, Math.PI * 2);
        ctx.arc(5.6, -0.8, 2.1, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(0, 5.2, 2.2, 0, Math.PI * 2);
        ctx.stroke();
      } else if (petAct === 'wink') {
        ctx.beginPath();
        ctx.arc(-5.6, -0.5, 2.6, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(-6.4, -1.4, 0.9, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(5.6, 0.5, 2.6, Math.PI + 0.25, Math.PI * 2 - 0.25);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(0, 2.5, 3.3, 0.2, Math.PI - 0.2);
        ctx.stroke();
      } else if (petAct === 'dizzy') {
        // Playful dizzy spiral-dots & wavy mouth
        ctx.beginPath();
        ctx.arc(-5.6, -0.5, 3.1, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(5.6, -0.5, 3.1, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = '#602e4b';
        ctx.beginPath();
        ctx.arc(-5.6 + Math.cos(this.globalTime * 12) * 1.4, -0.5 + Math.sin(this.globalTime * 12) * 1.4, 1.3, 0, Math.PI * 2);
        ctx.arc(5.6 - Math.cos(this.globalTime * 12) * 1.4, -0.5 - Math.sin(this.globalTime * 12) * 1.4, 1.3, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(0, 5.2, 2.4, Math.PI + 0.2, Math.PI * 2 - 0.2);
        ctx.stroke();
      } else if (o.isBlinking && !isRainbow) {
        ctx.beginPath();
        ctx.moveTo(-8 + fx, 0);
        ctx.lineTo(-3.5 + fx, 0);
        ctx.moveTo(3.5 + fx, 0);
        ctx.lineTo(8 + fx, 0);
        ctx.stroke();
      } else {
        const hasCustomEyes = this.equippedCostume && this.equippedCostume.eyes && this.equippedCostume.eyes !== 'eyes_classic';
        if (!hasCustomEyes) {
          ctx.fillStyle = '#3d1936';
          ctx.beginPath();
          ctx.arc(-5.6 + fx, -0.5, isRainbow ? 2.9 : 2.6, 0, Math.PI * 2);
          ctx.arc(5.6 + fx, -0.5, isRainbow ? 2.9 : 2.6, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.arc(-6.4 + fx, -1.4, 0.9, 0, Math.PI * 2);
          ctx.arc(4.8 + fx, -1.4, 0.9, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.fillStyle = 'rgba(255, 110, 148, 0.45)';
        ctx.beginPath();
        ctx.ellipse(-9.5 + fx, 3.2, 2.8, 1.6, 0, 0, Math.PI * 2);
        ctx.ellipse(9.5 + fx, 3.2, 2.8, 1.6, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = '#3d1936';
        ctx.lineWidth = isRainbow ? 2 : 1.8;
        ctx.beginPath();
        ctx.arc(fx, 2.5, isRainbow ? 3.8 : 2.6, 0.2, Math.PI - 0.2);
        ctx.stroke();
      }

      // Render equipped Pip Costume (hat, outfit, custom eyes!)
      if (!o.shocked && this.equippedCostume) {
        this._renderPipCostumeLayer(ctx, o.radius, fx);
      }

      // Cute golden crown on Pip once Lv. 999 Journey is completed!
      if (this.currentLevel >= MAX_LEVEL && !o.shocked && (!this.equippedCostume || this.equippedCostume.hat === 'hat_none')) {
        ctx.save();
        ctx.fillStyle = '#ffcb47';
        ctx.strokeStyle = '#fff9df';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(-9, -o.radius - 1);
        ctx.lineTo(-10, -o.radius - 10);
        ctx.lineTo(-4, -o.radius - 5);
        ctx.lineTo(0, -o.radius - 12);
        ctx.lineTo(4, -o.radius - 5);
        ctx.lineTo(10, -o.radius - 10);
        ctx.lineTo(9, -o.radius - 1);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }

      ctx.restore();
    }

    _renderParticles(ctx) {
      for (const p of this.particles) {
        const t = clamp(p.life / p.maxLife, 0, 1);
        ctx.save();
        ctx.globalAlpha = t;
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        if (p.kind === 'star') {
          drawStar(ctx, 0, 0, 5, p.size * (0.5 + t * 0.6), p.size * 0.28, 0);
        } else {
          ctx.beginPath();
          ctx.arc(0, 0, p.size * t, 0, Math.PI * 2);
        }
        ctx.fill();
        ctx.restore();
      }
    }

    _renderFloatingTexts(ctx) {
      for (const ft of this.floatingTexts) {
        const t = clamp(ft.life / ft.maxLife, 0, 1);
        const popScale = t > 0.78 ? 1 + (1 - (t - 0.78) / 0.22) * 0.35 : 1;
        ctx.save();
        ctx.globalAlpha = Math.min(1, t * 1.4);
        ctx.translate(ft.x, ft.y);
        ctx.scale(popScale, popScale);
        ctx.font = '700 28px Fredoka, ui-rounded, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.lineWidth = 5;
        ctx.strokeStyle = '#ffffff';
        ctx.strokeText(ft.text, 0, 0);
        ctx.fillStyle = ft.color || '#ff9c1a';
        ctx.fillText(ft.text, 0, 0);
        ctx.restore();
      }
    }
  }

  window.addEventListener('DOMContentLoaded', () => {
    window.dontTouchGame = new DontTouchGame();
  });
})();
