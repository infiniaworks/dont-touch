/* Pip's Wardrobe (Colors, Hats, Outfits, Eyes) & Coin Shop Packs (100 Coins = Rp35.000) */
(function () {
  // Live Stripe Payment Links (IDR — Coin price product)
  const STRIPE_COIN_LINKS = {
    coins_100: 'https://buy.stripe.com/eVq28rg7a7nVeegasz2kw02', // 100 Coins — Rp35.000
    coins_250: 'https://buy.stripe.com/7sYfZh7AE0Zxgmo6cj2kw04', // 250 Coins — Rp75.000
    coins_600: 'https://buy.stripe.com/00wdR93ko5fNfik1W32kw05', // 600 Coins — Rp165.000
    coins_1500: 'https://buy.stripe.com/6oUeVd4os0Zxeeg44b2kw03', // 1,500 Coins — Rp335.000
  };

  const COIN_PACKS = [
    { sku: 'coins_100', coins: 100, price: 'Rp35.000', label: '100 Coins', badge: 'STARTER' },
    { sku: 'coins_250', coins: 250, price: 'Rp75.000', label: '250 Coins', badge: 'POPULAR' },
    { sku: 'coins_600', coins: 600, price: 'Rp165.000', label: '600 Coins', badge: '+100 BONUS' },
    {
      sku: 'coins_1500',
      coins: 1500,
      price: 'Rp335.000',
      label: '1,500 Coins + 4 Mythic Bonuses',
      badge: 'BEST VALUE · +4 FREE',
      bonusCostumeIds: ['col_starlight_pearl', 'hat_halo_crown', 'outfit_seraph_wings', 'eyes_nova_galaxy'],
    },
  ];

  const WARDROBE_ITEMS = [
    // ---- COLORS (body skin palette — 5 FREE starter colors + 13 unlockable!) ----
    { id: 'col_pink', slot: 'color', name: 'Pip Pink', icon: '🩷', price: 0, tier: 'Free', light: '#ffe3ed', mid: '#ff9dbb', dark: '#ff6d9a', blush: 'rgba(255, 92, 142, 0.45)' },
    { id: 'col_sky', slot: 'color', name: 'Sky Puff', icon: '☁️', price: 0, tier: 'Free', light: '#e6f6ff', mid: '#8cd0ff', dark: '#4aa8f0', blush: 'rgba(255, 135, 175, 0.4)' },
    { id: 'col_mint', slot: 'color', name: 'Mint Mochi', icon: '🍵', price: 0, tier: 'Free', light: '#e8fff5', mid: '#80e5bf', dark: '#42c496', blush: 'rgba(255, 130, 165, 0.42)' },
    { id: 'col_lemon', slot: 'color', name: 'Lemon Soda', icon: '🍋', price: 0, tier: 'Free', light: '#fffde0', mid: '#ffe97d', dark: '#f5c436', blush: 'rgba(255, 130, 110, 0.42)' },
    { id: 'col_lavender', slot: 'color', name: 'Berry Cloud', icon: '🪻', price: 0, tier: 'Free', light: '#f4ecff', mid: '#c6adff', dark: '#9672f2', blush: 'rgba(255, 128, 185, 0.4)' },
    { id: 'col_peach', slot: 'color', name: 'Peach Fizz', icon: '🍑', price: 30, tier: 'Cute', light: '#fff0e5', mid: '#ffb48c', dark: '#ff8559', blush: 'rgba(255, 110, 78, 0.45)' },
    { id: 'col_coral', slot: 'color', name: 'Coral Pop', icon: '🪸', price: 40, tier: 'Cute', light: '#ffeae6', mid: '#ff9682', dark: '#f05f4f', blush: 'rgba(255, 82, 102, 0.45)' },
    { id: 'col_matcha', slot: 'color', name: 'Matcha Cream', icon: '🌿', price: 55, tier: 'Cute', light: '#f2ffe8', mid: '#a8df8e', dark: '#6eb856', blush: 'rgba(255, 145, 155, 0.4)' },
    { id: 'col_blueberry', slot: 'color', name: 'Blueberry Milk', icon: '🫐', price: 75, tier: 'Cute', light: '#e8efff', mid: '#8cb0ff', dark: '#547de6', blush: 'rgba(255, 135, 190, 0.42)' },
    { id: 'col_lilac', slot: 'color', name: 'Lilac Dream', icon: '💜', price: 90, tier: 'Rare', light: '#f7eaff', mid: '#d09cff', dark: '#9c5ee8', blush: 'rgba(255, 120, 190, 0.44)' },
    { id: 'col_butter', slot: 'color', name: 'Honey Gold', icon: '🍯', price: 120, tier: 'Rare', light: '#fff8db', mid: '#ffd86b', dark: '#f2ac2e', blush: 'rgba(255, 120, 96, 0.45)' },
    { id: 'col_tangerine', slot: 'color', name: 'Mango Tango', icon: '🍊', price: 140, tier: 'Rare', light: '#fff2e0', mid: '#ffbe66', dark: '#f08222', blush: 'rgba(255, 92, 92, 0.42)' },
    { id: 'col_rose', slot: 'color', name: 'Ruby Rose', icon: '🌹', price: 160, tier: 'Rare', light: '#ffe6ec', mid: '#ff6f91', dark: '#d63360', blush: 'rgba(255, 200, 215, 0.48)' },
    { id: 'col_sakura', slot: 'color', name: 'Sakura Pearl', icon: '🌸', price: 180, tier: 'Epic', light: '#fff5fa', mid: '#ffa6cf', dark: '#e660a0', blush: 'rgba(255, 72, 135, 0.5)' },
    { id: 'col_ocean', slot: 'color', name: 'Deep Lagoon', icon: '🌊', price: 210, tier: 'Epic', light: '#e0ffff', mid: '#56d6db', dark: '#1e99ab', blush: 'rgba(255, 150, 185, 0.4)' },
    { id: 'col_cotton', slot: 'color', name: 'Cotton Candy', icon: '🍭', price: 250, tier: 'Epic', light: '#fff0fb', mid: '#fface8', dark: '#7ac7ff', blush: 'rgba(255, 110, 175, 0.5)' },
    { id: 'col_obsidian', slot: 'color', name: 'Midnight Plum', icon: '🌙', price: 290, tier: 'Epic', light: '#b5a2de', mid: '#5d498a', dark: '#2d204d', blush: 'rgba(255, 130, 185, 0.48)' },
    { id: 'col_galaxy', slot: 'color', name: 'Prism Galaxy', icon: '🌌', price: 350, tier: 'Mythic', light: '#e6fff9', mid: '#9eb3ff', dark: '#ff70c8', blush: 'rgba(255, 215, 100, 0.55)' },
    { id: 'col_ny2027_champagne', slot: 'color', name: 'Champagne Pop', icon: '🥂', price: 0, tier: '2027', event: '2027', light: '#fff9ee', mid: '#f7d5a8', dark: '#d99862', blush: 'rgba(255, 130, 150, 0.48)' },
    { id: 'col_ny2027_midnight', slot: 'color', name: 'Midnight Spark', icon: '🎆', price: 0, tier: '2027', event: '2027', light: '#ffe89c', mid: '#4e58a8', dark: '#1e224f', blush: 'rgba(255, 198, 92, 0.55)' },
    { id: 'col_aurora', slot: 'color', name: 'Aurora Opal', icon: '🫧', price: 220, tier: 'Epic', light: '#e8fffb', mid: '#8ce3ff', dark: '#9e88ff', blush: 'rgba(255, 130, 195, 0.48)' },
    { id: 'col_sunset_sorbet', slot: 'color', name: 'Sunset Sorbet', icon: '🌅', price: 240, tier: 'Epic', light: '#fff6d8', mid: '#ff9eb0', dark: '#ff6e7f', blush: 'rgba(255, 224, 118, 0.52)' },
    { id: 'col_starlight_pearl', slot: 'color', name: 'Starlight Pearl', icon: '💎', price: 420, tier: 'Mythic', bonusBundle: 'coins_1500', light: '#ffffff', mid: '#d8e3ff', dark: '#f2b8e8', blush: 'rgba(255, 115, 175, 0.46)' },
    { id: 'col_royal_velvet', slot: 'color', name: 'Royal Velvet', icon: '👑', price: 450, tier: 'Mythic', light: '#e8cfff', mid: '#8e5ce6', dark: '#3e1e80', blush: 'rgba(255, 130, 200, 0.52)' },
    { id: 'col_nebula_nova', slot: 'color', name: 'Nebula Nova', icon: '🌠', price: 480, tier: 'Mythic', light: '#ffe2f2', mid: '#5eb8ff', dark: '#292266', blush: 'rgba(255, 210, 108, 0.55)' },

    // ---- HATS & ACCESSORIES ----
    { id: 'hat_none', slot: 'hat', name: 'Bare Orb', icon: '🫧', price: 0, tier: 'Free' },
    { id: 'hat_sprout', slot: 'hat', name: 'Leaf Sprout', icon: '🌱', price: 40, tier: 'Cute' },
    { id: 'hat_sakura', slot: 'hat', name: 'Sakura Pin', icon: '🌸', price: 65, tier: 'Cute' },
    { id: 'hat_bow', slot: 'hat', name: 'Sweet Bow', icon: '🎀', price: 80, tier: 'Cute' },
    { id: 'hat_sailor', slot: 'hat', name: 'Sailor Cap', icon: '⚓', price: 110, tier: 'Rare' },
    { id: 'hat_beanie', slot: 'hat', name: 'Winter Beanie', icon: '🧶', price: 140, tier: 'Rare' },
    { id: 'hat_crown', slot: 'hat', name: 'Royal Crown', icon: '👑', price: 240, tier: 'Epic' },
    { id: 'hat_wings', slot: 'hat', name: 'Angel Halo', icon: '😇', price: 400, tier: 'Mythic' },
    { id: 'hat_ny2027_party', slot: 'hat', name: 'Party Cone', icon: '🥳', price: 0, tier: '2027', event: '2027' },
    { id: 'hat_ny2027_crown', slot: 'hat', name: '2027 Crown', icon: '✨', price: 0, tier: '2027', event: '2027' },
    { id: 'hat_bunny_ears', slot: 'hat', name: 'Cloud Bunny', icon: '🐰', price: 160, tier: 'Rare' },
    { id: 'hat_cat_ears', slot: 'hat', name: 'Pastel Kitty', icon: '🐱', price: 180, tier: 'Rare' },
    { id: 'hat_moon_tiara', slot: 'hat', name: 'Celestial Tiara', icon: '🌙', price: 380, tier: 'Mythic' },
    { id: 'hat_royal_scepter_crown', slot: 'hat', name: 'Imperial Rose', icon: '⚜️', price: 440, tier: 'Mythic' },
    { id: 'hat_halo_crown', slot: 'hat', name: 'Halo Crown', icon: '👑', price: 460, tier: 'Mythic', bonusBundle: 'coins_1500' },

    // ---- CLOTHES & OUTFITS ----
    { id: 'outfit_none', slot: 'outfit', name: 'No Outfit', icon: '✨', price: 0, tier: 'Free' },
    { id: 'outfit_bowtie', slot: 'outfit', name: 'Tiny Bowtie', icon: '🤵', price: 50, tier: 'Cute' },
    { id: 'outfit_scarf', slot: 'outfit', name: 'Cozy Scarf', icon: '🧣', price: 85, tier: 'Cute' },
    { id: 'outfit_collar', slot: 'outfit', name: 'Sailor Collar', icon: '⛵', price: 120, tier: 'Rare' },
    { id: 'outfit_cape', slot: 'outfit', name: 'Hero Cape', icon: '🦸', price: 190, tier: 'Epic' },
    { id: 'outfit_royal', slot: 'outfit', name: 'Royal Mantle', icon: '💎', price: 320, tier: 'Mythic' },
    { id: 'outfit_ny2027_sash', slot: 'outfit', name: 'Golden Sash', icon: '🎀', price: 0, tier: '2027', event: '2027' },
    { id: 'outfit_ny2027_cape', slot: 'outfit', name: 'Firework Cape', icon: '🎇', price: 0, tier: '2027', event: '2027' },
    { id: 'outfit_pearl_kimono', slot: 'outfit', name: 'Sakura Wrap', icon: '🌸', price: 240, tier: 'Epic' },
    { id: 'outfit_fairy_wings', slot: 'outfit', name: 'Fairy Wings', icon: '🧚', price: 260, tier: 'Epic' },
    { id: 'outfit_angel_wings', slot: 'outfit', name: 'Angel Wings', icon: '🕊️', price: 360, tier: 'Mythic' },
    { id: 'outfit_starlight_cape', slot: 'outfit', name: 'Galaxy Cape', icon: '🌌', price: 460, tier: 'Mythic' },
    { id: 'outfit_seraph_wings', slot: 'outfit', name: 'Seraph Wings', icon: '✨', price: 490, tier: 'Mythic', bonusBundle: 'coins_1500' },

    // ---- EYES & EXPRESSIONS ----
    { id: 'eyes_classic', slot: 'eyes', name: 'Classic Cute', icon: '😊', price: 0, tier: 'Free' },
    { id: 'eyes_sparkle', slot: 'eyes', name: 'Sparkle Eyes', icon: '🥹', price: 70, tier: 'Cute' },
    { id: 'eyes_shades', slot: 'eyes', name: 'Star Shades', icon: '😎', price: 130, tier: 'Rare' },
    { id: 'eyes_heart', slot: 'eyes', name: 'Heart Gaze', icon: '😍', price: 180, tier: 'Epic' },
    { id: 'eyes_halo', slot: 'eyes', name: 'Galaxy Stars', icon: '🤩', price: 280, tier: 'Mythic' },
    { id: 'eyes_ny2027_star', slot: 'eyes', name: 'Starlight 2027', icon: '🌟', price: 0, tier: '2027', event: '2027' },
    { id: 'eyes_gem_diamond', slot: 'eyes', name: 'Crystal Gems', icon: '💎', price: 200, tier: 'Rare' },
    { id: 'eyes_crescent_moon', slot: 'eyes', name: 'Dreamy Moons', icon: '🌙', price: 240, tier: 'Epic' },
    { id: 'eyes_rainbow_prism', slot: 'eyes', name: 'Prism Sparkle', icon: '🌈', price: 340, tier: 'Mythic' },
    { id: 'eyes_royal_hearts', slot: 'eyes', name: 'Imperial Ruby', icon: '💎', price: 380, tier: 'Mythic' },
    { id: 'eyes_nova_galaxy', slot: 'eyes', name: 'Nova Galaxy', icon: '🌠', price: 420, tier: 'Mythic', bonusBundle: 'coins_1500' },
  ];

  const DEFAULT_EQUIPPED = {
    color: 'col_pink',
    hat: 'hat_none',
    outfit: 'outfit_none',
    eyes: 'eyes_classic',
  };

  function getItem(id) {
    return WARDROBE_ITEMS.find((i) => i.id === id) || null;
  }

  function getItemsBySlot(slot) {
    return WARDROBE_ITEMS.filter((i) => i.slot === slot);
  }

  function getCoinPack(sku) {
    return COIN_PACKS.find((p) => p.sku === sku) || COIN_PACKS[0];
  }

  window.DT_Wardrobe = {
    STRIPE_COIN_LINKS,
    COIN_PACKS,
    WARDROBE_ITEMS,
    DEFAULT_EQUIPPED,
    getItem,
    getItemsBySlot,
    getCoinPack,
  };
})();
