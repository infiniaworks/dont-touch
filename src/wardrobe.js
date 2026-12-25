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
    { sku: 'coins_1500', coins: 1500, price: 'Rp335.000', label: '1,500 Coins', badge: 'BEST VALUE' },
  ];

  const WARDROBE_ITEMS = [
    // ---- COLORS (body skin palette) ----
    { id: 'col_pink', slot: 'color', name: 'Pip Pink', icon: '🩷', price: 0, tier: 'Free', light: '#ffe3ed', mid: '#ff9dbb', dark: '#ff6d9a', blush: 'rgba(255, 92, 142, 0.45)' },
    { id: 'col_peach', slot: 'color', name: 'Peach Fizz', icon: '🍑', price: 30, tier: 'Cute', light: '#fff0e5', mid: '#ffb48c', dark: '#ff8559', blush: 'rgba(255, 110, 78, 0.45)' },
    { id: 'col_mint', slot: 'color', name: 'Mint Mochi', icon: '🍵', price: 45, tier: 'Cute', light: '#e8fff5', mid: '#80e5bf', dark: '#42c496', blush: 'rgba(255, 130, 165, 0.42)' },
    { id: 'col_sky', slot: 'color', name: 'Sky Puff', icon: '☁️', price: 60, tier: 'Cute', light: '#e6f6ff', mid: '#8cd0ff', dark: '#4aa8f0', blush: 'rgba(255, 135, 175, 0.4)' },
    { id: 'col_lilac', slot: 'color', name: 'Lilac Dream', icon: '💜', price: 90, tier: 'Rare', light: '#f4eaff', mid: '#c4a4ff', dark: '#946cf2', blush: 'rgba(255, 128, 185, 0.42)' },
    { id: 'col_butter', slot: 'color', name: 'Honey Gold', icon: '🍯', price: 120, tier: 'Rare', light: '#fff8db', mid: '#ffd86b', dark: '#f2ac2e', blush: 'rgba(255, 120, 96, 0.45)' },
    { id: 'col_sakura', slot: 'color', name: 'Sakura Pearl', icon: '🌸', price: 180, tier: 'Epic', light: '#fff5fa', mid: '#ffa6cf', dark: '#e660a0', blush: 'rgba(255, 72, 135, 0.5)' },
    { id: 'col_galaxy', slot: 'color', name: 'Prism Galaxy', icon: '🌌', price: 350, tier: 'Mythic', light: '#e6fff9', mid: '#9eb3ff', dark: '#ff70c8', blush: 'rgba(255, 215, 100, 0.55)' },

    // ---- HATS & ACCESSORIES ----
    { id: 'hat_none', slot: 'hat', name: 'Bare Orb', icon: '🫧', price: 0, tier: 'Free' },
    { id: 'hat_sprout', slot: 'hat', name: 'Leaf Sprout', icon: '🌱', price: 40, tier: 'Cute' },
    { id: 'hat_sakura', slot: 'hat', name: 'Sakura Pin', icon: '🌸', price: 65, tier: 'Cute' },
    { id: 'hat_bow', slot: 'hat', name: 'Sweet Bow', icon: '🎀', price: 80, tier: 'Cute' },
    { id: 'hat_sailor', slot: 'hat', name: 'Sailor Cap', icon: '⚓', price: 110, tier: 'Rare' },
    { id: 'hat_beanie', slot: 'hat', name: 'Winter Beanie', icon: '🧶', price: 140, tier: 'Rare' },
    { id: 'hat_crown', slot: 'hat', name: 'Royal Crown', icon: '👑', price: 240, tier: 'Epic' },
    { id: 'hat_wings', slot: 'hat', name: 'Angel Halo', icon: '😇', price: 400, tier: 'Mythic' },

    // ---- CLOTHES & OUTFITS ----
    { id: 'outfit_none', slot: 'outfit', name: 'No Outfit', icon: '✨', price: 0, tier: 'Free' },
    { id: 'outfit_bowtie', slot: 'outfit', name: 'Tiny Bowtie', icon: '🤵', price: 50, tier: 'Cute' },
    { id: 'outfit_scarf', slot: 'outfit', name: 'Cozy Scarf', icon: '🧣', price: 85, tier: 'Cute' },
    { id: 'outfit_collar', slot: 'outfit', name: 'Sailor Collar', icon: '⛵', price: 120, tier: 'Rare' },
    { id: 'outfit_cape', slot: 'outfit', name: 'Hero Cape', icon: '🦸', price: 190, tier: 'Epic' },
    { id: 'outfit_royal', slot: 'outfit', name: 'Royal Mantle', icon: '💎', price: 320, tier: 'Mythic' },

    // ---- EYES & EXPRESSIONS ----
    { id: 'eyes_classic', slot: 'eyes', name: 'Classic Cute', icon: '😊', price: 0, tier: 'Free' },
    { id: 'eyes_sparkle', slot: 'eyes', name: 'Sparkle Eyes', icon: '🥹', price: 70, tier: 'Cute' },
    { id: 'eyes_shades', slot: 'eyes', name: 'Star Shades', icon: '😎', price: 130, tier: 'Rare' },
    { id: 'eyes_heart', slot: 'eyes', name: 'Heart Gaze', icon: '😍', price: 180, tier: 'Epic' },
    { id: 'eyes_halo', slot: 'eyes', name: 'Galaxy Stars', icon: '🤩', price: 280, tier: 'Mythic' },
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
