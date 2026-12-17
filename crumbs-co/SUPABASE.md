# Supabase backend

The app talks to its backend only through `src/services/*`. With
`VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in `.env.local`, auth and orders
use Supabase (`services/supabase/*`); without them the localStorage mock
(`services/mock/*`) is used, as before. Products are still shown from
`src/data/products.ts`; the database copy is what `place_order` prices from.

Everything below works on the **free plan**.

## One-time setup (Supabase dashboard)

1. **Run the SQL.** SQL Editor → New query → paste `supabase/schema.sql` → Run.
   Then a new query with `supabase/seed.sql` → Run (16 products, 2 coupons).
2. **Guest checkout.** Authentication → Sign In / Providers → turn on
   **Allow anonymous sign-ins** → Save.
3. **Email confirmation (your choice).** Authentication → Sign In / Providers → Email →
   **Confirm email**. On: new users must click the emailed link before they can log in
   (the app tells them so). Off: signup logs straight in; easier while testing.
4. **Redirect URLs** (for the reset-password and confirmation links).
   Authentication → URL Configuration:
   - Site URL: `http://localhost:5173`
   - Redirect URLs: add `http://localhost:5173/**` (and `http://localhost:5174/**` if Vite picks that port).
5. **Keys.** Project Settings → API (or the **Connect** button): copy the **Project URL** and the
   **anon / publishable** key into `crumbs-co/.env.local`:
   ```
   VITE_SUPABASE_URL=https://<project-ref>.supabase.co
   VITE_SUPABASE_ANON_KEY=<anon or publishable key>
   ```
   Never put the **service_role / secret** key in the app or in chat.
6. Restart `npm run dev`.

The built-in email sender on the free plan is limited to a few emails per hour, fine for testing.

## Troubleshooting

- **"permission denied for table orders/products"**: the project was set up with the first
  version of `schema.sql`, which lacked table grants. Run `supabase/fix-001-grants.sql` once.
- **"Guest checkout isn't enabled"**: step 2 (anonymous sign-ins) isn't switched on.
- **Port 5173 in use**: an older dev server is still running; it may not have the keys. Use the
  address the new one prints, or stop the old one.

## Where to see data

- Users: Authentication → Users.
- Tables: Table Editor → `profiles`, `orders`, `products`, `coupons`.

## Schema (supabase/schema.sql)

| table | who can do what |
|---|---|
| `profiles` (id = auth user id, name, email, phone, role, created_at) | created by a trigger at signup; owner reads; owner may change only name/phone |
| `products` (id, name, category, price, sizes, flavours, description, rating, tags, in_stock) | anyone reads; no browser writes |
| `coupons` (code, label, kind, value, active) | no browser access |
| `orders` (id `CC-2026-482913`, user_id, items, address, delivery_date/slot, coupon_code, subtotal, discount, delivery_fee, tax, total, status, status_history, payment_method, payment_status, gateway ids, timestamps) | owner reads; no browser writes |

`place_order(p_items, p_address, p_delivery_date, p_delivery_slot, p_payment_method, p_coupon_code)`
is the only way to create an order. It runs on the server (security definer), prices
every line from `products`, applies the coupon from `coupons`, validates the address,
date (today … +6 days, India time) and slot, and returns the new order id. Its pricing
mirrors `src/lib/pricing.ts`; keep them in step. Signed-in users and guests may call it.

`payment_status` is `cod_pending` or `demo_unverified` until a payment gateway is added.
Order status in the UI still advances on the demo timer (`services/orderTypes.ts → demoStatus`).

## Changing the catalogue

With Supabase configured, **the app shows products from the `products` table**
(`services/productService.ts`). Edit them in Table Editor → products: price, name,
description, `in_stock`, sizes, flavours, tags. The app picks changes up on the next page
load (it caches for 30 seconds), and saved carts are re-priced from the database at startup,
so the cart always matches what `place_order` charges.

- Pictures are drawn in code (`src/assets/art.ts`) and matched by product `id`. A product
  added only in the database gets a generic cookie or cake picture until it gets its own
  art in `src/data/products.ts`. Don't rename an existing `id`.
- If Supabase can't be reached, the shop falls back to the built-in list in `data/products.ts`
  (ordering still needs the database).
- To reset the table to the built-in list: `npm run gen:seed`, then run `supabase/seed.sql`.
