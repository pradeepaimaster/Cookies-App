# Crumbs & Co. — Cookies & Cakes Ordering (frontend)

Built from [`../bakery-app-spec.md`](../bakery-app-spec.md). React 18 + TypeScript + Vite, Tailwind, Framer Motion, React Router 6, Zustand, React Hook Form + Zod, Lucide, Sonner.

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # type-check + production build
```

## Try it

- Sign up (or **Continue as guest**) → browse → add to cart → checkout → pay.
- Coupons: `SWEET10` (10% off), `FREEDEL` (free delivery).
- Card payments: any 16-digit number with a future expiry works; a card **ending in `0000` is declined** (retry screen).
- Order status advances with time (Placed → Baking at 2 min → Out for delivery at 15 min → Delivered at 45 min).

## Where things live

| Folder | What |
|---|---|
| `src/services/` | The only layer that "talks to the backend". Mocked with 300–800 ms delays, data in localStorage. `apiClient.ts` reads `VITE_API_URL` for the real API. |
| `src/store/` | Zustand stores: `authStore` (user + empty `token` for a future JWT), `cartStore`, `orderStore` (checkout draft + saved addresses), `themeStore`, `flyStore` (fly-to-cart animation). |
| `src/data/products.ts` | 16 mock products (8 cookies, 8 cakes). Images are generated SVG illustrations from `src/assets/art.ts`; swap `image` for photo URLs any time. |
| `src/lib/` | `utils.ts` (`formatPrice`, `cn`, `generateOrderId`), `pricing.ts` (totals, GST, delivery, coupons, slots), `motion.ts` (shared animation variants), `hooks.ts`. |

## Notes

- **Payments are a UI mock.** Card number/CVV live only in the form's memory; at most the last 4 digits reach `paymentService`, and nothing card-related is ever written to storage. Real payments should use Razorpay/Stripe hosted checkout.
- Mock passwords are stored as a SHA-256 hash in localStorage — fine for a demo, not real security.
- Reduced motion: `<MotionConfig reducedMotion="user">` plus `useReducedMotion()` turns off the big motion (fly-to-cart, confetti, floating/rotating loops).
- Totals: subtotal − discount + delivery (₹49, free above ₹999 or with `FREEDEL`) + 5% GST on the discounted subtotal.
