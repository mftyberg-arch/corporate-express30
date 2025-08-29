# Corporate Express — Production Build

Deploy-ready on **Vercel** with Stripe (live), Resend emails, GA4, SEO, and a Markdown blog.

## Environment Variables (Vercel → Project → Settings → Env Vars)
- `STRIPE_SECRET_KEY` = your **live** key (sk_live_...)
- `STRIPE_PUBLISHABLE_KEY` = your **live** key (pk_live_...)
- `RESEND_API_KEY` = your Resend API key (re_...)
- `FROM_EMAIL` = info@corp-xpress.com

## Deploy
- Upload to Vercel (or push to Git and import). Vercel runs `npm install` + `npm run build`.

## Google Analytics
- GA4 Measurement ID **G-MS6182SS8Y** is installed in `index.html`.
- Success page fires `order_completed` with entity, state, add-ons and value.

## Stripe Checkout Flow
1. Client posts to `/api/create-checkout-session` (server calculates total using `config/pricing.json`).
2. On success, Stripe redirects to `/success?session_id=...`.
3. `/api/send-confirmation` verifies payment, emails Customer + Admin, returns order summary, and provides GA event payload.

## Pricing & State Fees
- Edit all pricing in one file: `config/pricing.json` (packages, add-ons, 50 states + DC, publishing states).

## Blog (Markdown)
- Add posts to `/content/blog` with frontmatter (`title, date, author, image, description`).
- Blog index and post pages are generated automatically.

## Notes
- `vercel.json` pins Node 18 for functions.
- For webhooks later, add a new API route to handle `checkout.session.completed`.
