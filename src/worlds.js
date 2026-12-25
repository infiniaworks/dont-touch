/* 11 Unique Worlds for Don't Touch (Pastel Sky + 10 Post-999 Worlds, 999–1999 levels each)
 * Each world has its own ambient palette, weather pool, creature costume set, and camera/route mode:
 *  - 'vertical'   : Classic vertical descent dodging
 *  - 'horizontal' : Side-scrolling horizontal runner (obstacles stream right -> left)
 *  - 'pan_route'  : Smoothly panning curved canyon/sky route camera
 *  - 'tilt_3d'    : Pseudo-3D perspective tilt camera with depth grid & speed lines
 */
(function () {
  const ROUTE_LABELS = {
    vertical: { name: 'Vertical Sky', icon: '⬇️' },
    horizontal: { name: 'Horizontal Run', icon: '➡️' },
    pan_route: { name: 'Panning Route', icon: '🎥' },
    tilt_3d: { name: '3D Tilt Route', icon: '🧭' },
  };

  const WORLDS = [
    {
      id: 'pastel_sky',
      index: 0,
      name: 'Pastel Sky',
      shortName: 'Sky',
      icon: '☁️',
      maxLevel: 999,
      routeMode: 'vertical',
      skyTop: '#ffefe6',
      skyBot: '#dff1ff',
      accent: '#ff8da6',
      islandTop: '#a8e3a8',
      islandRim: '#76c27e',
      creatureStyle: 'pastel',
      weatherPool: ['sunny', 'petals', 'windy', 'cloudy', 'rainy', 'snowy', 'starfall'],
      tagline: 'Classic cloud towns from Peach Meadow to Heartlight Castle',
    },
    {
      id: 'coral_lagoon',
      index: 1,
      name: 'Coral Lagoon',
      shortName: 'Lagoon',
      icon: '🌊',
      maxLevel: 999,
      routeMode: 'horizontal',
      skyTop: '#bdf2ee',
      skyBot: '#6bcbe0',
      accent: '#ff9685',
      islandTop: '#ffe3a8',
      islandRim: '#e0b363',
      creatureStyle: 'coral',
      weatherPool: ['sea_breeze', 'sea_breeze', 'rainy', 'sunny', 'windy'],
      tagline: 'Side-scrolling ocean sprint past glowing reefs & sea critters',
    },
    {
      id: 'emerald_canopy',
      index: 2,
      name: 'Emerald Canopy',
      shortName: 'Canopy',
      icon: '🌿',
      maxLevel: 999,
      routeMode: 'pan_route',
      skyTop: '#d7f7dc',
      skyBot: '#8cd6a4',
      accent: '#ffd166',
      islandTop: '#7fd18b',
      islandRim: '#4a9e5c',
      creatureStyle: 'forest',
      weatherPool: ['windy', 'rainy', 'sunny', 'cloudy', 'petals'],
      tagline: 'Panning jungle route woven with glowing fireflies & vines',
    },
    {
      id: 'frost_nebula',
      index: 3,
      name: 'Frost Nebula',
      shortName: 'Frost',
      icon: '❄️',
      maxLevel: 999,
      routeMode: 'tilt_3d',
      skyTop: '#d6e3ff',
      skyBot: '#a7b2f5',
      accent: '#78f5e6',
      islandTop: '#eaf4ff',
      islandRim: '#8ca9f0',
      creatureStyle: 'frost',
      weatherPool: ['snowy', 'snowy', 'starfall', 'windy', 'cloudy'],
      tagline: '3D cosmic frost tunnel beneath shimmering aurora grids',
    },
    {
      id: 'amber_canyon',
      index: 4,
      name: 'Amber Canyon',
      shortName: 'Canyon',
      icon: '🏜️',
      maxLevel: 999,
      routeMode: 'pan_route',
      skyTop: '#ffe8c2',
      skyBot: '#f5b887',
      accent: '#e07a3d',
      islandTop: '#f2c18d',
      islandRim: '#c78348',
      creatureStyle: 'canyon',
      weatherPool: ['sunny', 'windy', 'sunny', 'cloudy', 'starfall'],
      tagline: 'Winding sunlit mesa path with drifting golden sands',
    },
    {
      id: 'neon_breeze',
      index: 5,
      name: 'Neon Breeze',
      shortName: 'Neon',
      icon: '🌆',
      maxLevel: 999,
      routeMode: 'horizontal',
      skyTop: '#dfd4ff',
      skyBot: '#ffaed8',
      accent: '#42e6ff',
      islandTop: '#c4b8ff',
      islandRim: '#7f6ae6',
      creatureStyle: 'cyber',
      weatherPool: ['starfall', 'windy', 'rainy', 'cloudy', 'starfall'],
      tagline: 'High-speed horizontal synthwave skyline & cyber drones',
    },
    {
      id: 'sugar_galaxy',
      index: 6,
      name: 'Sugar Galaxy',
      shortName: 'Sugar',
      icon: '🍬',
      maxLevel: 999,
      routeMode: 'vertical',
      skyTop: '#ffe0f4',
      skyBot: '#dcd6ff',
      accent: '#ff70c8',
      islandTop: '#ffd1ec',
      islandRim: '#e085bc',
      creatureStyle: 'candy_space',
      weatherPool: ['petals', 'starfall', 'sunny', 'cloudy', 'petals'],
      tagline: 'Cotton-candy nebula dotted with floating macaron worlds',
    },
    {
      id: 'ember_peaks',
      index: 7,
      name: 'Ember Peaks',
      shortName: 'Ember',
      icon: '🌋',
      maxLevel: 999,
      routeMode: 'tilt_3d',
      skyTop: '#ffd9cc',
      skyBot: '#f29a8a',
      accent: '#ffbd4a',
      islandTop: '#f5b09a',
      islandRim: '#c76152',
      creatureStyle: 'ember',
      weatherPool: ['windy', 'sunny', 'starfall', 'cloudy', 'windy'],
      tagline: '3D sunset volcano route lit by warm rising embers',
    },
    {
      id: 'clockwork_skies',
      index: 8,
      name: 'Clockwork Skies',
      shortName: 'Clock',
      icon: '⚙️',
      maxLevel: 999,
      routeMode: 'pan_route',
      skyTop: '#f5ead6',
      skyBot: '#d9c3a5',
      accent: '#d99a36',
      islandTop: '#e8d5b5',
      islandRim: '#b39162',
      creatureStyle: 'clockwork',
      weatherPool: ['cloudy', 'windy', 'sunny', 'rainy', 'starfall'],
      tagline: 'Panning sky-citadel of brass gears & drifting airships',
    },
    {
      id: 'astral_express',
      index: 9,
      name: 'Astral Express',
      shortName: 'Astral',
      icon: '🚄',
      maxLevel: 999,
      routeMode: 'horizontal',
      skyTop: '#cdd6ff',
      skyBot: '#f7d8ff',
      accent: '#ffdf6b',
      islandTop: '#dfe5ff',
      islandRim: '#8d9ce8',
      creatureStyle: 'astral',
      weatherPool: ['starfall', 'starfall', 'snowy', 'windy', 'petals'],
      tagline: 'Horizontal starlight railway dashing across the milky way',
    },
    {
      id: 'mythic_prism',
      index: 10,
      name: 'Mythic Prism',
      shortName: 'Prism',
      icon: '💎',
      maxLevel: 1999,
      routeMode: 'tilt_3d',
      skyTop: '#fff4de',
      skyBot: '#d9f4ff',
      accent: '#ff85d8',
      islandTop: '#f4e3ff',
      islandRim: '#c48df0',
      creatureStyle: 'prism',
      weatherPool: ['starfall', 'petals', 'snowy', 'sea_breeze', 'sunny'],
      tagline: '3D crystal finale spanning 1,999 radiant prismatic levels',
    },
  ];

  // Creature costume / visual metadata per post-999 world
  const CREATURE_STYLES = {
    coral: { hat: 'shell', color: '#ff9685', accent: '#fff4d9', label: 'Reef' },
    forest: { hat: 'mushroom', color: '#ff7d66', accent: '#fff3db', label: 'Sprout' },
    frost: { hat: 'crystal', color: '#8ef5ff', accent: '#ffffff', label: 'Glacier' },
    canyon: { hat: 'bandana', color: '#e67838', accent: '#ffe188', label: 'Nomad' },
    cyber: { hat: 'visor', color: '#42e6ff', accent: '#ff73d0', label: 'Synth' },
    candy_space: { hat: 'halo_candy', color: '#ff7cd0', accent: '#fff280', label: 'Sweet' },
    ember: { hat: 'flame', color: '#ff9a38', accent: '#ffe97a', label: 'Ember' },
    clockwork: { hat: 'gear', color: '#d99a36', accent: '#fff0c4', label: 'Brass' },
    astral: { hat: 'star_cap', color: '#ffdf6b', accent: '#a8b8ff', label: 'Astral' },
    prism: { hat: 'prism_crown', color: '#ff85d8', accent: '#75f5eb', label: 'Prism' },
  };

  function getWorldByIndex(idx) {
    const i = Math.max(0, Math.min(WORLDS.length - 1, Math.floor(Number(idx) || 0)));
    return WORLDS[i];
  }

  function getWorldById(id) {
    return WORLDS.find((w) => w.id === id) || WORLDS[0];
  }

  function getWorldWeather(world, lv) {
    const pool = world && world.weatherPool ? world.weatherPool : ['sunny', 'cloudy', 'windy'];
    const h = Math.abs((lv * 37 + (world ? world.index : 0) * 19 + (lv >> 1) * 11) % pool.length);
    return pool[h];
  }

  // Rich 2-page illustrated Story Chapter for each of the 10 new Worlds (narrated by Ava voiceover!)
  const WORLD_STORIES = {
    coral_lagoon: {
      id: 'world_coral_lagoon',
      title: 'Dive Into Coral Lagoon',
      teaser: 'Horizontal ocean sprint with reef critters & glowing kelp.',
      pages: [
        { badge: 'WORLD 2 · CORAL LAGOON', emoji: '🌊', title: 'Dive Into Coral Lagoon', text: 'Beyond the Pastel Sky, a shimmering turquoise ocean opened wide. Pip took a deep bubbly breath and dived into Coral Lagoon!' },
        { badge: 'WORLD 2 · HORIZONTAL RUN', emoji: '🐚', title: 'Racing the Reef', text: 'Sunbeams danced through swaying kelp as cheerful reef critters raced alongside Pip in a bright horizontal sprint!' },
      ],
    },
    emerald_canopy: {
      id: 'world_emerald_canopy',
      title: 'Whispers of Emerald Canopy',
      teaser: 'Panning jungle route lit by golden fireflies & vines.',
      pages: [
        { badge: 'WORLD 3 · EMERALD CANOPY', emoji: '🌿', title: 'Beneath the Canopy', text: 'Tall emerald trees folded over the clouds like a secret roof, and golden fireflies winked hello to little Pip.' },
        { badge: 'WORLD 3 · PANNING ROUTE', emoji: '🍄', title: 'Winding Jungle Path', text: 'The sky gently panned left and right along winding jungle vines, guiding Pip past tiny mushroom hats giggling in the leaves.' },
      ],
    },
    frost_nebula: {
      id: 'world_frost_nebula',
      title: 'Drift Through Frost Nebula',
      teaser: '3D cosmic frost tunnel under crystal aurora rings.',
      pages: [
        { badge: 'WORLD 4 · FROST NEBULA', emoji: '❄️', title: 'Into the Frost Tunnel', text: 'High above the wind, the stars turned icy blue and silver. Pip entered the breathtaking 3D tunnel of Frost Nebula!' },
        { badge: 'WORLD 4 · 3D TILT ROUTE', emoji: '💎', title: 'Crystal Hum', text: 'Crystal rings hummed softly as snowflakes drifted sideways, keeping Pip\'s warm bubble-heart glowing brightest in the cold.' },
      ],
    },
    amber_canyon: {
      id: 'world_amber_canyon',
      title: 'Sands of Amber Canyon',
      teaser: 'Sunlit sandstone mesas & warm golden breeze.',
      pages: [
        { badge: 'WORLD 5 · AMBER CANYON', emoji: '🏜️', title: 'Golden Mesas', text: 'Warm golden dust sparkled over stepped sandstone mesas, where the afternoon sun painted every cloud like sweet amber.' },
        { badge: 'WORLD 5 · PANNING ROUTE', emoji: '☀️', title: 'Nomad Winds', text: 'Pip swept gracefully along the curving canyon path, waving at cheerful little nomad sprites resting beneath the shade.' },
      ],
    },
    neon_breeze: {
      id: 'world_neon_breeze',
      title: 'Lights of Neon Breeze',
      teaser: 'High-speed horizontal synthwave twilight skyline.',
      pages: [
        { badge: 'WORLD 6 · NEON BREEZE', emoji: '🌆', title: 'Synthwave Twilight', text: 'As twilight arrived, glowing pastel skyscrapers lit up the horizon like a neon synthwave dreamscape.' },
        { badge: 'WORLD 6 · HORIZONTAL RUN', emoji: '🤖', title: 'Electric Sky Lanes', text: 'Zipping horizontally across neon sky lanes, Pip outpaced tiny visor bots humming playful electric melodies!' },
      ],
    },
    sugar_galaxy: {
      id: 'world_sugar_galaxy',
      title: 'Orbit of Sugar Galaxy',
      teaser: 'Cotton-candy nebula & floating macaron planets.',
      pages: [
        { badge: 'WORLD 7 · SUGAR GALAXY', emoji: '🍬', title: 'Sweet Starlight', text: 'Cotton-candy clouds drifted between frosted macaron planets, filling the night sky with sweet twinkling confetti.' },
        { badge: 'WORLD 7 · VERTICAL SKY', emoji: '🧁', title: 'Sugar Halos', text: 'Every critter here wore a sugar halo, bouncing joyfully as Pip climbed higher through the Sugar Galaxy!' },
      ],
    },
    ember_peaks: {
      id: 'world_ember_peaks',
      title: 'Glow of Ember Peaks',
      teaser: '3D sunset volcano route lit by rising embers.',
      pages: [
        { badge: 'WORLD 8 · EMBER PEAKS', emoji: '🌋', title: 'Cozy Volcano Skies', text: 'Warm coral ridges glowed softly beneath rising golden embers, inviting Pip into the sunset peaks of Ember Peaks.' },
        { badge: 'WORLD 8 · 3D TILT ROUTE', emoji: '🔥', title: 'Brave Little Spark', text: 'Tilting gracefully through the 3D sunset route, Pip felt braver with every glowing spark that floated past.' },
      ],
    },
    clockwork_skies: {
      id: 'world_clockwork_skies',
      title: 'Chimes of Clockwork Skies',
      teaser: 'Spinning brass gears & warm sepia sky bridges.',
      pages: [
        { badge: 'WORLD 9 · CLOCKWORK SKIES', emoji: '⚙️', title: 'The Great Sky Watch', text: 'Gentle chimes echoed through sepia clouds, where giant floating brass gears turned together like a giant sky watch.' },
        { badge: 'WORLD 9 · PANNING ROUTE', emoji: '🦉', title: 'Tick & Tock', text: 'Pip followed the panning cloud bridge past clockwork owl sprites, keeping perfect rhythm with every cheerful tick and tock.' },
      ],
    },
    astral_express: {
      id: 'world_astral_express',
      title: 'Board the Astral Express',
      teaser: 'Horizontal starlight railway across the Milky Way.',
      pages: [
        { badge: 'WORLD 10 · ASTRAL EXPRESS', emoji: '🚄', title: 'Starlight Rails', text: 'Starlight rails stretched across the endless Milky Way, shimmering like golden ribbons inviting Pip aboard the Astral Express!' },
        { badge: 'WORLD 10 · HORIZONTAL RUN', emoji: '⭐', title: 'Silver Bells', text: 'Speeding horizontally beside shooting stars, Pip raced past conductor critters ringing tiny silver bells for safe travels.' },
      ],
    },
    mythic_prism: {
      id: 'world_mythic_prism',
      title: 'Crown of Mythic Prism',
      teaser: '3D crystal finale across 1,999 radiant levels!',
      pages: [
        { badge: 'WORLD 11 · MYTHIC PRISM', emoji: '💎', title: 'Edge of Imagination', text: 'At the very edge of imagination, diamond rainbows split the sky into every color Pip had ever dreamed of.' },
        { badge: 'WORLD 11 · 1,999 LEVELS', emoji: '👑', title: 'Legend of the Sky', text: 'Across 1,999 radiant prismatic levels, Pip soared as the true legend of the Pastel Skies!' },
      ],
    },
  };

  // Dynamic per-level-checkpoint story chapters for EVERY world (Worlds 2–11)!
  function getWorldCheckpointStory(world, lv) {
    if (!world || world.index === 0) return null;
    const base = WORLD_STORIES[world.id];
    if (!base) return null;
    const cap = world.maxLevel || 999;
    if (lv < 10) return base;

    const milestones = [
      { min: 10, tag: 'FIRST HORIZON', title: `First Wind in ${world.name}`, line: `At Lv. ${lv}, ${world.name}'s skies opened brighter around Pip! The cheeky local critters cheered as Pip found its rhythm.` },
      { min: 50, tag: 'RISING GLOW', title: `Deeper Into ${world.name}`, line: `Fifty glowing levels inside ${world.name}! Pip's bubble-heart adapted effortlessly to the ${world.routeMode.replace('_', ' ')} route.` },
      { min: 150, tag: 'BRAVE TRAVELER', title: `Echoes of ${world.name}`, line: `At Lv. ${lv}, distant landmarks across ${world.name} shimmered beneath Pip. Every dodge felt smoother than the last.` },
      { min: 300, tag: 'SKY VOYAGER', title: `Heart of ${world.name}`, line: `Three hundred levels strong! The weather of ${world.name} swirled gently around Pip as costumed monsters danced aside.` },
      { min: 500, tag: 'HALFWAY MARK', title: `Halfway Across ${world.name}`, line: `Halfway to the ${world.name} Crown! Pip looked back across glowing clouds, proud of how far a tiny fragile orb could fly.` },
      { min: 700, tag: 'STARLIGHT PATH', title: `Twilight Over ${world.name}`, line: `Past Lv. ${lv}, rare power-ups sparked in the ${world.name} breeze. Pip fused brighter light than ever before.` },
      { min: 900, tag: 'FINAL STRETCH', title: `Approaching the ${world.name} Crown`, line: `The horizon of ${world.name} glowed golden at Lv. ${lv}! Only the final sky bridges stand between Pip and victory.` },
      { min: 999, tag: 'WORLD FINALE', title: `Champion of ${world.name}!`, line: `After conquering ${cap} levels of ${world.name}, Pip raised a shimmering crown above the clouds! Another world awaits on the Sky Map.` },
    ];
    let chosen = milestones[0];
    for (const m of milestones) {
      if (lv >= m.min) chosen = m;
    }
    return {
      id: `${base.id}_cp_${chosen.min}`,
      voiceId: base.id, // Plays the world's soft Ava narration MP3 on page 1!
      title: chosen.title,
      teaser: chosen.line,
      pages: [
        {
          badge: `WORLD ${world.index + 1} · LV. ${lv}`,
          emoji: world.icon,
          title: chosen.title,
          text: chosen.line,
        },
        {
          badge: `WORLD ${world.index + 1} · ${chosen.tag}`,
          emoji: lv >= cap ? '👑' : '✨',
          title: lv >= cap ? 'Journey Complete!' : `Keep Soaring, Pip!`,
          text:
            lv >= cap
              ? `Pip's glow shines forever over ${world.name}. Return to the World Map anytime to explore new horizons!`
              : `Continue through ${world.name} (${lv} / ${cap}) to unlock the next sky landmark and earn checkpoint rewards!`,
        },
      ],
    };
  }

  window.DT_Worlds = {
    WORLDS,
    ROUTE_LABELS,
    CREATURE_STYLES,
    WORLD_STORIES,
    getWorldByIndex,
    getWorldById,
    getWorldWeather,
    getWorldCheckpointStory,
  };
})();
