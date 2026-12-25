# Coin Shop Setup Guide (Google Play Billing v8 + Stripe)

Base rate: **100 Coins = $2.00** (used to unlock Pip's premium colors, hats, outfits & eyes in **Pip's Closet**).

---

## 1. Android — Google Play Console (Consumable In-App Products)

Open **Google Play Console → Don't Touch → Monetize with Play → Products → In-app products → Create product**.

Create these **4 exact Product IDs** (One-time **consumable** purchases — already wired in `MainActivity.kt` with `consumeAsync`):

| Product ID (SKU) | Name | Price | Coins Granted |
|---|---|---|---|
| `coins_100` | 100 Coins | **$2.00** | 100 Coins |
| `coins_250` | 250 Coins | **$4.99** | 250 Coins |
| `coins_600` | 600 Coins | **$9.99** | 600 Coins (+100 bonus) |
| `coins_1500` | 1,500 Coins | **$19.99** | 1,500 Coins (+500 bonus) |

1. Mark each product **Active**.
2. Keep `remove_ads_coffee` as your existing non-consumable product.
3. No code changes needed on Android — `MainActivity.kt` automatically loads localized prices, handles pending/canceled purchases, consumes each coin pack, and recovers any unconsumed coin purchases on resume.

---

## 2. Website — Stripe Payment Links

Open **Stripe Dashboard → Product catalog → Add product** and create 4 one-time products:

| Pack | Price | Redirect URL (After payment → Don't show confirmation page → Redirect) |
|---|---|---|
| `coins_100` | **$2.00** | `https://donttouch.infiniaworks.id/play.html?coins_paid=100` |
| `coins_250` | **$4.99** | `https://donttouch.infiniaworks.id/play.html?coins_paid=250` |
| `coins_600` | **$9.99** | `https://donttouch.infiniaworks.id/play.html?coins_paid=600` |
| `coins_1500` | **$19.99** | `https://donttouch.infiniaworks.id/play.html?coins_paid=1500` |

1. For each product, click **Create payment link**.
2. Under **After payment**, select **Don't show confirmation page → Redirect to your website** and paste the exact redirect URL from the table above.
3. Copy the 4 generated `https://buy.stripe.com/...` URLs and paste them into `STRIPE_COIN_LINKS` at the top of `src/wardrobe.js`:
   ```js
   const STRIPE_COIN_LINKS = {
     coins_100: 'https://buy.stripe.com/...',
     coins_250: 'https://buy.stripe.com/...',
     coins_600: 'https://buy.stripe.com/...',
     coins_1500: 'https://buy.stripe.com/...',
   };
   ```
4. Never put your Stripe **Secret Key (`sk_live_...`)** in client JS.
5. Bump `?v=` in `play.html` and push to GitHub Pages.
