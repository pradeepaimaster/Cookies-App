# Crumbs & Co. — Cookies & Cakes Ordering App

Claude Code loads this file automatically. It's the handoff between sessions: keep **Status** and **Next up** current.

## Project

- `bakery-app-spec.md`: the original product spec (screens, design system, animations, done checklist). Follow it.
- `crumbs-co/`: the app. React 18 + TS + Vite 6, Tailwind 3, Framer Motion, React Router 6, Zustand (persist), React Hook Form + Zod 4, Lucide, Sonner.
- GitHub: https://github.com/pradeepaimaster/Cookies-App (branch `main`). Commit messages end with the Co-Authored-By trailer.
- Run: `cd crumbs-co; npm run dev` → http://localhost:5173. Check: `npm run build` (tsc + vite). Preview config: `.claude/launch.json` (name `crumbs-co`).
- Test login for the local mock backend: `crumbs-co/TEST_ACCOUNTS.local.md` (gitignored; the account only exists in the browser where it was created). Or use "Continue as guest".

## Architecture (read before changing things)

- **`src/services/*` is the only layer that talks to the "backend".** Pages and components never import `src/data/`. Today the services are mocks: localStorage plus a 300–800 ms fake delay. `apiClient.ts` reads `VITE_API_URL`.
  - `authService`: users in localStorage `crumbs.users` (SHA-256 password hash), plus a guest login.
  - `productService`: 16 products from `data/products.ts`. Images are generated SVG data URIs (`assets/art.ts`).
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

## Status (2026-12-17)

- Spec phases 1–10 done and tested in the browser: auth, dashboard (search + filter + sort), product detail, cart drawer + fly-to-cart, coupons, checkout, payment (card/UPI/COD, 0000 fail + retry), order success + tracker + invoice print, My Orders + reorder, dark mode, 404, responsive at 375/768/1280.
- Not verified live: reduced-motion behaviour, print/invoice layout.
- First commit `acf2b54` "first commit - base foundation" pushed to `main`.
- Firebase step 1 done (2026-12-17), plus most of step 3 (orders). See `crumbs-co/FIREBASE.md` for the schema and run steps.
  - Services switch backend at startup (`lib/firebase.ts` → `firebaseEnabled`): plain `npm run dev` = localStorage mock (unchanged), `npm run dev:emulator` (port 5174 in the preview config `crumbs-co-emulator`) = emulators, `VITE_FIREBASE_*` in `.env.local` = real project.
  - Auth on Firebase: signup (+ `users/{uid}` doc, written without blocking), login with remember-me persistence, guest = anonymous, real reset email, logout, `authSync.ts` mirrors `onAuthStateChanged` into authStore. **Tested live on the Auth emulator** (signup, duplicate email, wrong password, login, reload restores session, logout, guest).
  - Orders: `functions/` has the `placeOrder` callable (asia-south1) that re-prices from `products` + `coupons` and writes `orders/{id}`; client reads orders from Firestore. `scripts/seed-firestore.ts` seeds products + coupons. Rules + index written. **Not tested live**: no Java, so no Firestore emulator.

- Real Firebase project **`crumbs-co`** on the free Spark plan (user's choice, "to learn how it works"). Config in `crumbs-co/.env.local` (gitignored), `.firebaserc` default = `crumbs-co` (alias `emulator` = `demo-crumbs`). `VITE_ORDERS_MODE=client`: the browser writes orders, guarded by `validClientOrder()` in `firestore.rules` (no server re-pricing). Email/Password + Anonymous sign-in enabled by the user. The Firestore database was auto-created by `firebase deploy` in **nam5 (US)**, not asia-south1 (location is permanent; user decides whether to recreate). Rules + orders index deployed 2026-12-17.

## Next up

- PowerShell blocks `npm.ps1` on this PC (execution policy): use `npx.cmd` / `npm.cmd`. CLI is logged in.
- **Waiting on the user:** they sign up and place an order on `npm run dev`. Claude doesn't enter credentials into the real project itself.
- After that: check the users/orders docs in the console, My Orders (index may take minutes to build).
- Before real customers: Blaze plan, deploy `placeOrder`, drop `VITE_ORDERS_MODE` and the orders `allow create` rule. placeOrder itself is still untested (no Java / no Blaze).
- Step 3 remainder: saved addresses still in `orderStore` (localStorage); move to `users/{uid}/addresses`.
- Step 4 payments: ask Razorpay (recommended for INR) or Stripe. `payment.status` is `demo_unverified` until then.
- Step 5: hosting deploy (`firebase.json` already has hosting → `dist`).
- Not done: the firebase chunk is ~750 kB (188 kB gzip); Vite warns. Could lazy-load if it matters.
