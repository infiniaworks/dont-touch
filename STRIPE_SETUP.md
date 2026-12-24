# Website Payment Setup (Stripe Payment Link)

**Don't Touch** separates billing cleanly by platform:
- **Android app**: Google Play Billing (`remove_ads_coffee`) — required by Google Play policy.
- **Website (`https://donttouch.infiniaworks.id/`)**: **Stripe Payment Link** for:
  - **Product ID**: `prod_Vrwfhm9pR6oVL6`
  - **Price ID**: `price_1UqCmUDNth5LolmHLXqHUF3H`

*(Using a hosted Stripe Payment Link keeps your Stripe Secret Key completely off GitHub Pages — zero backend needed and 100% PCI-compliant.)*

## 1-Minute Setup
1. Open your **Stripe Dashboard → Products →** select **`prod_Vrwfhm9pR6oVL6`**.
2. Next to price **`price_1UqCmUDNth5LolmHLXqHUF3H`**, click **`⋯` → Create payment link**.
3. Under **After payment**, select **Don't show confirmation page → Redirect to your website**, and enter:
   ```
   https://donttouch.infiniaworks.id/play.html?coffee_paid=1
   ```
4. Click **Create link** and copy the **`https://buy.stripe.com/...`** URL.
5. Paste it into `STRIPE_CONFIG.paymentLinkUrl` at the top of `src/game.js`:
   ```js
   const STRIPE_CONFIG = {
     productId: 'prod_Vrwfhm9pR6oVL6',
     priceId: 'price_1UqCmUDNth5LolmHLXqHUF3H',
     paymentLinkUrl: 'https://buy.stripe.com/YOUR_REAL_LINK',
   };
   ```
6. Commit & push — anyone who pays via Stripe is redirected straight back to `?coffee_paid=1`, which automatically unlocks **Ad-Free Supporter ♥**, hides all web ad slots, shows a thank-you celebration, and saves the state in their browser.

*(Optional future upgrade: if you later want cross-device email login or cryptographic webhook verification, add a tiny Cloudflare Worker / Vercel Function calling the Stripe Checkout Session API with your `STRIPE_SECRET_KEY` kept strictly in server env vars.)*
