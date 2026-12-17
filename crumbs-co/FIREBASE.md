# Firebase backend

The app talks to its backend only through `src/services/*`. Each service picks
its implementation at startup (`src/lib/firebase.ts` → `firebaseEnabled`):

| Env | Backend |
|---|---|
| nothing set (plain `npm run dev`) | localStorage mock (`services/mock/*`) |
| `VITE_USE_FIREBASE_EMULATORS=true` (`npm run dev:emulator`) | local Firebase emulators, project `demo-crumbs` |
| `VITE_FIREBASE_*` web config in `.env.local` | a real Firebase project |

## Run locally against the emulators

```powershell
npm run emulators          # Auth + Firestore + Functions + UI at http://127.0.0.1:4000
npm run seed:emulator      # products + coupons into the Firestore emulator
npm run dev:emulator       # the app, wired to the emulators
```

- The **Firestore emulator needs Java 21** (`winget install EclipseAdoptium.Temurin.21.JRE`).
  Without Java, `npm run emulators:auth` runs only the Auth emulator: login, signup,
  guest and logout work; profiles and orders can't be saved.
- Emulator data is wiped when the emulator stops.
- Password-reset emails aren't sent by the emulator; the link appears in the emulator's terminal output.

## Free (Spark) plan mode

Project `crumbs-co` runs on the free plan, which has no Cloud Functions. `.env.local`
sets `VITE_ORDERS_MODE=client`, so the browser writes orders itself
(`orderFirebase.ts → createFromClient`), and `firestore.rules` has an
`allow create` on `orders` with `validClientOrder()` checks (owner, status, payment,
totals add up). **Prices aren't re-checked by a server in this mode.** Before real
customers: move to Blaze, deploy `placeOrder`, remove `VITE_ORDERS_MODE` and the
`allow create` rule.

Deploy rules + index (free): `npx firebase login`, then `npx firebase deploy --only firestore`.
The orders index takes a few minutes to build after the first deploy; until then My Orders shows an error.

## Hook up a real project (later)

1. Create a project at https://console.firebase.google.com, add a **Web app**, copy its config into `.env.local` (see `.env.example`).
2. Authentication → Sign-in method: enable **Email/Password** and **Anonymous**.
3. Firestore: create the database (region `asia-south1`, production mode).
4. `npx firebase login`, then `npx firebase use --add` (pick the project; this updates `.firebaserc`).
5. `npx firebase deploy --only firestore` (rules + indexes).
6. Seed: `npm run seed -- --project <id>` (needs `gcloud auth application-default login`).
7. Functions need the **Blaze** (pay-as-you-go) plan: `npx firebase deploy --only functions`.

## Firestore schema

### `users/{uid}`: profile (owner read/write)
| field | type | notes |
|---|---|---|
| name | string | ≤ 80 chars |
| email | string | |
| phone | string? | |
| role | `'customer'` \| `'admin'` | client can only create `customer`; admins set via Admin SDK |
| createdAt | timestamp | server time |

### `users/{uid}/addresses/{id}`: saved addresses (owner only; not wired up yet)
`fullName, phone, line1, line2?, city, state, pincode, createdAt`

### `products/{id}`: public read, no client writes
`name, category ('cookies'|'cakes'), price (₹, 0.5 kg for cakes), sizes?[{label, priceDelta}], flavours?[], description, rating, tags[], inStock, updatedAt`.
Images aren't stored; the app draws them (`src/assets/art.ts`).

### `coupons/{CODE}`: server only
`label, kind ('percent'|'free_delivery'), value? (percent), active`

### `orders/{orderId}`: owner read; only `placeOrder` writes
| field | notes |
|---|---|
| userId | Firebase uid |
| items[] | `{productId, name, category, unitPrice, quantity, size, flavour, message, lineTotal}`, priced by the server |
| address | snapshot at order time |
| deliveryDate, deliverySlot | `YYYY-MM-DD` (today … +6 days IST), slot label |
| couponCode | applied code or null |
| totals | `{subtotal, discount, deliveryFee, tax, total, itemCount}`, computed server-side |
| currency | `'INR'` |
| status | `placed` → `baking` → `out_for_delivery` → `delivered` |
| statusHistory[] | `{status, at}` |
| payment | `{method, status, gatewayOrderId, gatewayPaymentId}`. Status is `cod_pending` or `demo_unverified` until the gateway lands |
| createdAt, updatedAt | server timestamps |

Order ids look like `CC-2026-482913` (doc id). Index: `userId ASC, createdAt DESC`.

### `payments/{id}`: server only (gateway step)

## Cloud Functions (`functions/`)

- `placeOrder` (callable, `asia-south1`): validates the cart, address, date and slot, re-prices
  from `products`, applies `coupons`, writes `orders/{id}`. Pricing lives in
  `functions/src/pricing.ts`, which mirrors `src/lib/pricing.ts`; keep them in step.
- Order status in the UI still advances on the demo timer (`services/orderTypes.ts → demoStatus`)
  until a kitchen/admin tool writes real statuses; it never goes behind the stored status.
