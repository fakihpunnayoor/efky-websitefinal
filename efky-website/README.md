# EFKY website

React + Vite shop with Google / guest sign-in, private per-account carts, addresses and orders, and a
Supabase back end.
Sign in with Google or Continue as Guest; Cash on Delivery, WhatsApp and UPI orders.

> **First time? Read [`SETUP.md`](./SETUP.md).** It lists every key you need and exactly where each one goes.

| URL                   | Page                                   | Needs sign-in |
| --------------------- | -------------------------------------- | :-----------: |
| `/`                   | Home                                   |               |
| `/products`           | Products (flavors lineup)              |               |
| `/checkout`           | Selected Items                         | ✔ |
| `/checkout/address`   | Delivery address                       | ✔ |
| `/checkout/payment`   | Payment                                | ✔ |
| `/order/EF-XXXXXX`    | Order (Confirming → Confirmed)         | ✔ |
| `/orders`             | Your Orders                            | ✔ |
| (drawers)             | Cart · Orders · Account                | ✔ |

## Run it

```bash
npm install      # first time only
npm run dev      # open the address it prints (usually http://localhost:5173)
```

Needs Node 20.19+ (22 recommended). Sign-in and data need your Supabase keys in `.env.local` — see `SETUP.md`.

## Build / deploy

```bash
npm run build    # creates the dist/ folder
npm run preview  # try the production build locally
```

`vercel.json`, `netlify.toml` and `public/_redirects` / `public/_headers` are included, so Vercel and Netlify work
out of the box (page routing, security headers, caching). Set the two `VITE_SUPABASE_…` variables on the host
**before** building. Full steps are in `SETUP.md`.

## Where things are

| What | File |
| --- | --- |
| Supabase keys (names only — never the keys) | `.env.example`  →  copy to `.env.local` |
| Database tables + privacy rules | `supabase/schema.sql` |
| Google / guest sign-in logic | `src/lib/auth.js` |
| Account (cart, addresses, orders) data access | `src/lib/api.js` |
| Sign-in box · Account drawer · sign-in gate | `src/components/auth/` |
| Sign-in-first guard (e.g. "Add to Cart" while signed out) | `src/lib/useGuard.js` |
| Per-account reset (keeps accounts separate) | `UserScope` in `src/App.jsx` |
| Currency, WhatsApp number, service / delivery charge, gift codes, UPI code | `src/lib/config.js` |
| UPI pop-up wording | `src/components/checkout/UpiModal.jsx` |
| Product IDs and prices | `src/lib/catalog.js` |
| Flavors (names, text, colours) | `src/lib/flavors.js` |
| Number of product cards | `TOTAL_PRODUCTS` in `src/components/products/FlavorsSection.jsx` |
| Add a page | create it in `src/pages/`, add one line to `ROUTES` in `src/App.jsx` (`{ auth: true }` = needs sign-in) |
