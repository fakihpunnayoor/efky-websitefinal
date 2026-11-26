# EFKY — Setup & Deployment Guide

Read top to bottom once. About 20–30 minutes (the Google part is the slowest).

> **No SMS provider, Twilio or phone-number login is needed any more.** Customers sign in with **Google** or tap **Continue as Guest**.

---

## 1. What is included

| Feature | How it works |
| --- | --- |
| **Continue with Google** | Real Google sign-in, verified by Google, through Supabase Auth (secure PKCE flow). |
| **Continue as Guest** | One tap, no form, no code. Creates a private guest account on that device (Supabase "anonymous sign-in"). Everything below works for guests too. |
| **Account section** | Account icon → name (editable), email, "Verified" badge, sign-in method (Google / Guest), member-since date, order & address counts, **Log out**. Same layout for every account; missing details show "Not added". |
| **Private data per account** | Cart, addresses and orders belong to one account; the database itself refuses to show anyone else's rows. Logging out removes everything personal from the screen; logging back in (same Google account) brings that account's data back. A guest's data lives only on that device. |
| **Checkout** | Selected Items → Address → Payment. Address must be valid before any order can be placed. |
| **Payment options** | 1 Cash on Delivery · 2 Order via WhatsApp · 3 UPI Payment (pop-up with verification code, then **Confirm Your Order**) · 4 Credit/Debit Card, 5 EMI, 6 Pay Later (shown as *Currently Unavailable*). |
| **Gift card** | `Validoffer@15` and `Validoffer-10` take **15 %** off the total; the old price is shown struck through. |
| **After an order** | "Order Confirmed" screen → after ~5.5 s automatically opens **Your Orders**. Also reachable from the **Orders** button in the navbar. |
| **Orders "sheet" for you** | Every Cash on Delivery, UPI and WhatsApp order is saved to the `orders` table with **phone number, address, product ID(s) and payment mode** in the first columns. |
| **Ready to deploy** | Vercel + Netlify config (page routing, security headers, caching), favicon, SEO tags, error screen. No extra npm packages. |

---

## 2. Everything you need to provide (and exactly where it goes)

You never need to send me any of these — they go into your own dashboards / files.

| # | What | Where you get it | Where you put it |
| --- | --- | --- | --- |
| 1 | **Supabase Project URL** | Supabase → *Project Settings* → *API* | `.env.local` → `VITE_SUPABASE_URL=` **and** your host's Environment Variables |
| 2 | **Supabase anon / publishable key** | same page | `.env.local` → `VITE_SUPABASE_ANON_KEY=` **and** your host's Environment Variables |
| 3 | **Google Client ID + Client Secret** | Google Cloud Console (Step 5) | **Supabase dashboard** → *Authentication* → *Sign In / Providers* → *Google* — **not** in the code |
| 4 | **Your website address** (e.g. `https://efky.in`) | where you deploy | **Supabase** → *Authentication* → *URL Configuration* (Step 3) **and** Google Cloud's "Authorized JavaScript origins" (Step 5) |

That's all. Never use the Supabase `service_role` / "secret" key in this project — everything starting with `VITE_` is published inside the website.

---

## 3. Step by step

### Step 1 — Create the database tables
1. Supabase Dashboard → **SQL Editor** → **New query**.
2. Open `supabase/schema.sql`, paste **all** of it, click **Run**.
   Safe to run again, and it upgrades earlier versions (it removes test orders saved before accounts existed).

### Step 2 — Put your Supabase keys in `.env.local`
1. Copy `.env.example` to a new file named **`.env.local`** (same folder as `package.json`).
2. Fill in:
   ```
   VITE_SUPABASE_URL=https://abcdefghijklmnop.supabase.co
   VITE_SUPABASE_ANON_KEY=eyJhbGciOi...
   ```
3. Restart `npm run dev` (Vite only reads this file on start).

### Step 3 — Tell Supabase your website address(es)
Supabase → **Authentication** → **URL Configuration**.

**What is "your website address"?** The web address people type to open the shop:
- while you are testing on your computer: `http://localhost:5173`
- after deploying: the address your host gives you (e.g. `https://efky.vercel.app`) and/or your own domain (e.g. `https://www.efky.in`)

Fill in:
- **Site URL** → your main live address (use `http://localhost:5173` until you deploy).
- **Redirect URLs** → click *Add URL* and add **both forms** for every address the site runs on:
  - `http://localhost:5173` and `http://localhost:5173/**`
  - `https://your-live-address` and `https://your-live-address/**`

Without this, Google sign-in can't send people back to your site. **Do it again whenever you add a new address** (a custom domain, for example).

### Step 4 — Switch on guest sign-in
Supabase → **Authentication** → **Sign In / Providers** → in the **User Signups** section at the top, turn on **Allow anonymous sign-ins** → **Save**.

Optional but wise: **Authentication → Rate Limits** → keep "Anonymous users" modest so bots can't create unlimited guest accounts.

### Step 5 — Google sign-in (Client ID + Secret)
You create the credentials in Google Cloud, then paste them into **Supabase** (not into the code).

**A. In Supabase first** — open *Authentication → Sign In / Providers → Google* and switch it on. Leave the page open: it shows a **"Callback URL (for OAuth)"** that looks like `https://<your-project-ref>.supabase.co/auth/v1/callback`. You'll need to copy it in step C.

**B. In Google Cloud Console** (console.cloud.google.com), signed in with your Google account:
1. Top bar → project picker → **New project** → name it `EFKY` → **Create**, then select it.
2. Open **Google Auth Platform** (search for it at the top). If it says *Get started*, click it and fill in: App name `EFKY`, your support email, audience **External**, your contact email → agree → **Create**.
   (Older consoles call this *APIs & Services → OAuth consent screen* — same thing.)
3. **Branding**: add the app name and logo if you like; under *Authorized domains* add your domain (e.g. `efky.in`) and `supabase.co`. Save.
4. **Audience**: click **Publish app** (so it reads *In production*). While it says *Testing*, only people you list as test users can sign in. Basic sign-in (email + profile) needs no Google review.
5. **Clients** → **Create client** → *Application type*: **Web application** → Name: `EFKY web`.
6. Under **Authorized JavaScript origins** add:
   - `http://localhost:5173`
   - `https://your-live-address` (add it once you know it; you can come back and edit this)
7. Under **Authorized redirect URIs** add the **Supabase callback URL** you copied in step A.
8. **Create**. A box shows your **Client ID** and **Client secret** — copy both (you can reopen them later under *Clients*).

**C. Back in Supabase** — on the Google provider page paste the **Client ID** and **Client Secret** → **Save**. (Leave "Skip nonce checks" off.)

Test: run the site → *Sign in* → *Continue with Google* → choose your Google account → you land back on the site, signed in.

### Step 6 — Run it locally
```bash
npm install
npm run dev
```
Try: Add to Cart → sign-in box → *Continue as Guest* → item is added → checkout → address → payment → place an order → check *Supabase → Table Editor → orders*.

### Step 7 — Deploy

**Vercel** (recommended)
1. Push the project to GitHub (`.env.local` is git-ignored — it won't be uploaded).
2. vercel.com → *Add New → Project* → import the repo (Framework: **Vite**; `vercel.json` is included).
3. **Environment Variables**: add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.
4. **Deploy**.
5. Add the new live address to **Supabase → URL Configuration** (Step 3) and Google's **Authorized JavaScript origins** (Step 5.6).

**Netlify**: *Add new site → Import from Git*. Build command `npm run build`, publish directory `dist` (already in `netlify.toml`). Add the same two environment variables, then redeploy.

> Environment variables are baked in at **build** time — change them, then redeploy.

---

## 4. Go-live checklist
- [ ] `schema.sql` has been run
- [ ] Both `VITE_…` variables are set on the host, and the site was redeployed after setting them
- [ ] Supabase Site URL + Redirect URLs include the live address (both forms)
- [ ] **Allow anonymous sign-ins** is on
- [ ] Google: app **published**, live address in Authorized JavaScript origins, Supabase callback URL in Authorized redirect URIs, Client ID + Secret saved in Supabase
- [ ] Place a test order as a guest **and** with Google; check *Table Editor → orders*
- [ ] You know how to move an order along: *Table Editor → orders* → edit **status** (`pending` → `packing` → `shipped` → `delivered`)

---

## 5. Your orders "sheet" (where the data goes)
Supabase → **Table Editor** → **orders**. The first columns are the sheet:

| Column | Example |
| --- | --- |
| `customer_phone` | 9876543210 |
| `address_text` | 12-3/4 Sunrise Apartments, Road No. 5, Banjara Hills, Hyderabad, Telangana - 500034 |
| `product_ids` | G7K2A, B3X9M |
| `payment_mode` | Cash on Delivery · UPI · WhatsApp |
| `total`, `status`, `gift_code`, `discount_amount`, `created_at`, … | |

Cash on Delivery and UPI orders are saved the moment the customer finishes ordering (UPI: when they press **Confirm Your Order**). UPI and WhatsApp orders start as `pending` — set them to `packing` once payment is sorted. Use **Export → CSV** in the Table Editor to open them in Excel / Google Sheets.

## 6. Things you can change
| What | Where |
| --- | --- |
| Gift codes and their % | `GIFT_CODES` in `src/lib/config.js` (and the 15 % safety limit in `supabase/schema.sql` if you go above 15) |
| UPI verification code (PAS4) | `UPI_VERIFICATION_CODE` in `src/lib/config.js` |
| UPI pop-up wording | `src/components/checkout/UpiModal.jsx` |
| Seconds before redirecting to Your Orders | `ORDERS_REDIRECT_MS` in `src/lib/config.js` |
| WhatsApp number, currency, service / delivery charge | `src/lib/config.js` |
| Product IDs and prices | `src/lib/catalog.js` |

## 7. How privacy is enforced (short version)
- Every row in `addresses`, `orders` and `carts` carries a `user_id` that **the database fills in from the login token** — the website cannot choose or fake it. **Row Level Security** only returns rows whose `user_id` is the caller's own; people who aren't signed in have no access.
- On orders, customers can only change the delivery address — never status, prices or items. The database also rejects orders whose total doesn't add up or whose discount is above 15 %.
- On the website, everything personal lives in a block that is discarded and rebuilt when the account changes; logout also deletes the session and checkout data from the browser.

**Good to know**
- A **guest** account lives only on that device. If a guest logs out (or clears browser data) their cart and orders can't be recovered — the site warns them first.
- Prices are calculated in the visitor's browser (the database checks the arithmetic, not the catalogue prices). That's fine for Cash on Delivery orders you review yourself; add a server-side price check before taking online card payments.
- The gift codes are visible to anyone who inspects the site's code, so treat them as promo codes, not secrets.

---

## 8. If something doesn't work
| You see | Likely cause / fix |
| --- | --- |
| "Sign-in isn't set up yet" in the sign-in box | `.env.local` missing/misspelled or dev server not restarted. On a host: variables not set before the build → redeploy. |
| "Guest sign-in is not enabled yet" | Step 4: switch on **Allow anonymous sign-ins**. |
| Google: `redirect_uri_mismatch` | The Supabase callback URL isn't in Google's *Authorized redirect URIs* (Step 5.7). |
| Google works but you land on the wrong site / get an error | Your address is missing from Supabase *Redirect URLs* (Step 3). |
| Google: "Access blocked / app not verified" for other people | App still in *Testing* — **Publish** it (Step 5.4). |
| Orders/cart don't save; red error in the browser console | `schema.sql` not run, or keys belong to a different project. |
| "new row violates … constraint" when ordering | `schema.sql` is from an older version — run the latest one. |
| Pages like `/products` give 404 after deploying | The host rewrite wasn't deployed — `vercel.json` / `netlify.toml` / `public/_redirects` handle it. |

Send me the exact error text (never a secret key) and I'll help.
