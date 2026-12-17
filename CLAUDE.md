# Crumbs & Co. — Cookies & Cakes Ordering App

Claude Code loads this file automatically. It's the handoff between sessions: keep **Status** and **Next up** current.

## Project

- `bakery-app-spec.md`: the original product spec (screens, design system, animations, done checklist). Follow it.
- `crumbs-co/`: the app. React 18 + TS + Vite 6, Tailwind 3, Framer Motion, React Router 6, Zustand (persist), React Hook Form + Zod 4, Lucide, Sonner.
- GitHub: https://github.com/pradeepaimaster/Cookies-App. **Workflow: work on a feature branch (e.g. `feature/supabase-auth`), push it and open a PR into `main`; don't push features straight to `main`** (user's choice, 2026-12-17). Commit messages end with the Co-Authored-By trailer.
- Run: `cd crumbs-co; npm run dev` → http://localhost:5173. Check: `npm run build` (tsc + vite). Preview config: `.claude/launch.json` (name `crumbs-co`).
- Test login for the local mock backend: `crumbs-co/TEST_ACCOUNTS.local.md` (gitignored; the account only exists in the browser where it was created). Or use "Continue as guest".

## Architecture (read before changing things)

- **`src/services/*` is the only layer that talks to the "backend".** Pages and components never import `src/data/`. Today the services are mocks: localStorage plus a 300–800 ms fake delay. `apiClient.ts` reads `VITE_API_URL`.
  - `authService`: users in localStorage `crumbs.users` (SHA-256 password hash), plus a guest login.
  - `productService`: with Supabase, products come from the `products` table (30 s cache, falls back to `data/products.ts` if unreachable); without, from `data/products.ts`. Images are generated SVG data URIs (`assets/art.ts`), matched by id; DB-only products get a generic picture. `catalogSync.ts` re-prices the saved cart from the DB at startup.
  - `orderService`: orders per user in `crumbs.orders`. Status is derived from elapsed time (placed → baking at 2 min → out_for_delivery at 15 min → delivered at 45 min). Also does coupon validation.
  - `paymentService`: UI mock. Takes at most the card's last 4 digits; a card ending `0000` is declined. **Never store card data anywhere.**
- Stores (`src/store/`): `authStore` (user, empty `token` for a future JWT, "remember me" → localStorage vs sessionStorage), `cartStore`, `orderStore` (checkout draft + saved addresses), `themeStore`, `flyStore`.
- Pricing (`src/lib/pricing.ts`): total = subtotal − discount + delivery (₹49, free above ₹999 or with FREEDEL) + 5% GST on the discounted subtotal. Coupons: SWEET10 (10% off), FREEDEL.
- Dark mode uses CSS-variable tokens (`page`, `surface`, `ink`, `line`, `muted`, `price`, `danger`, `success`) defined in `index.css`. Use these, not raw cream/cocoa, for anything that must flip in dark mode.

## Gotchas learned the hard way

- **Redirects inside animated routes:** use `components/layout/Redirect.tsx`, never a bare `<Navigate>`. Pages keep rendering while they animate out, and a plain `<Navigate>` there loops forever ("Maximum update depth").
- **Framer variants don't propagate reliably through `<AnimatePresence>`.** Lists inside AnimatePresence give each item explicit `initial`/`animate` with an `i * STAGGER` delay (see `ProductGrid`, `Orders`). Otherwise items stay stuck at opacity 0.
- After editing `tailwind.config.js`, restart the dev server; it keeps the old config.
- The folder path has spaces. The Bash tool's wrapper breaks on it, so use PowerShell or the file tools.
- Git uses `http.sslBackend=schannel` (repo-local) for GitHub HTTPS. Git was updated to 2.56. Pushes that need a sign-in must run in the Terminal panel, not the non-interactive shell.
- PowerShell's execution policy blocks `npm.ps1` on this PC: in the Terminal panel use `npm.cmd` / `npx.cmd`.

## Status (2026-12-17)

- Spec phases 1–10 done and tested in the browser: auth, dashboard (search + filter + sort), product detail, cart drawer + fly-to-cart, coupons, checkout, payment (card/UPI/COD, 0000 fail + retry), order success + tracker + invoice print, My Orders + reorder, dark mode, 404, responsive at 375/768/1280.
- Not verified live: reduced-motion behaviour, print/invoice layout.
- First commit `acf2b54` "first commit - base foundation" pushed to `main`.
- Firebase (auth + orders) was tried and **reverted** on 2026-12-17 (commit `074786c`, reverted on `main`). The user chose Supabase instead. A Firebase project `crumbs-co` still exists in their Firebase console (theirs to delete).
- Supabase auth + orders built on branch `feature/supabase-auth` (PR into `main`). Setup and schema: `crumbs-co/SUPABASE.md`.
  - `lib/supabase.ts` → `supabaseEnabled` (needs `VITE_SUPABASE_URL` + `VITE_SUPABASE_ANON_KEY` in `.env.local`); otherwise the mock in `services/mock/*` is used.
  - Auth (`services/supabase/authSupabase.ts`): signup (name/phone in user metadata; handles "confirm your email"), login + remember me (custom storage: localStorage vs sessionStorage), guest = anonymous sign-in, reset email → `/reset-password` page → `updateUser`, logout. `authSync.ts` mirrors `onAuthStateChange` into authStore.
  - DB (`supabase/schema.sql`, `supabase/seed.sql` generated by `npm run gen:seed`): profiles (signup trigger), products, coupons, orders, all with RLS; `place_order()` security-definer function prices server-side. **Verified on PGlite** (real Postgres in the scratchpad, with stand-ins for `auth`): schema + seed load, totals match `lib/pricing.ts`, bad input rejected, RLS blocks order writes/coupon reads/role changes.
  - Mock mode re-checked in the browser (guest, My Orders, reset page).
  - **Working on the user's real Supabase project** (2026-12-17): keys in `.env.local` (publishable key), schema + seed run, signup and an order placed by the user and visible in Table Editor. First run hit "permission denied for table orders": new Supabase projects don't auto-grant table access to anon/authenticated, so schema.sql now has explicit grants and `supabase/fix-001-grants.sql` patches older setups (user ran it).
  - Anonymous sign-ins were still **off** in the project when last checked (guest login fails until the user enables them).
  - `payment_status` is `cod_pending` (cash) / `demo_unverified` (card, UPI) by design until a gateway exists.
  - Port 5173 is often held by an old dev server started before `.env.local` existed; the user's fresh server lands on 5174.

## Next up

- PR for `feature/supabase-auth` → `main` not opened yet (no `gh` CLI on this PC: user opens it from https://github.com/pradeepaimaster/Cookies-App/pull/new/feature/supabase-auth, or via the app's Create PR action), then merge.
- Branch `feature/products-from-db` (stacked on `feature/supabase-auth`): products loaded from Supabase. Verified live against the user's project: startup fetch of /rest/v1/products returns 200 with 16 rows, and a stale saved cart price was corrected from the DB. Merge `feature/supabase-auth` first, then PR this branch into `main`.
- Later: saved addresses table (still in `orderStore`/localStorage), payments (Razorpay or Stripe, not decided), hosting.
