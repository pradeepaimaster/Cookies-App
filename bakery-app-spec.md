# Crumbs & Co. — Cookies & Cakes Ordering App (Frontend Spec)

> Paste this file into your project root and tell Claude Code:
> **"Read bakery-app-spec.md and build the app phase by phase. Stop after each phase so I can review."**

---

## 1. Goal

A minimal, animated React web app for ordering cookies and cakes.
Frontend only for now. All data is mocked so a real backend can be added later with little rework.

**User flow:**
Signup / Login → Dashboard (browse) → Product detail → Cart → Checkout → Payment → Order Confirmed → My Orders

---

## 2. Tech Stack

| Purpose | Tool |
|---|---|
| Build tool | Vite + React 18 + TypeScript |
| Styling | Tailwind CSS |
| Animation | Framer Motion |
| Routing | React Router v6 |
| State | Zustand (with `persist` to localStorage) |
| Forms | React Hook Form + Zod |
| Icons | Lucide React |
| Toasts | Sonner |

**Setup commands:**
```bash
npm create vite@latest crumbs-co -- --template react-ts
cd crumbs-co
npm i react-router-dom zustand framer-motion react-hook-form zod @hookform/resolvers lucide-react sonner clsx
npm i -D tailwindcss postcss autoprefixer
npx tailwindcss init -p
npm run dev
```

---

## 3. Folder Structure

```
src/
  assets/              # images, illustrations
  components/
    ui/                # Button, Input, Card, Badge, Modal, Skeleton, QuantityStepper
    layout/            # Navbar, Footer, PageTransition, ProtectedRoute
    product/           # ProductCard, ProductGrid, CategoryTabs, SearchBar
    cart/              # CartDrawer, CartItem, CartSummary
  pages/
    Login.tsx
    Signup.tsx
    Dashboard.tsx
    ProductDetail.tsx
    Cart.tsx
    Checkout.tsx
    Payment.tsx
    OrderSuccess.tsx
    Orders.tsx
    OrderDetail.tsx
    NotFound.tsx
  store/
    authStore.ts
    cartStore.ts
    orderStore.ts
  services/            # ⭐ the ONLY place that "talks to backend"
    authService.ts
    productService.ts
    orderService.ts
    paymentService.ts
  data/
    products.ts        # mock products
  types/
    index.ts
  lib/
    utils.ts           # formatPrice, cn(), generateOrderId
    motion.ts          # shared animation variants
  App.tsx
  main.tsx
```

**Rule:** Pages and components never read `data/` directly. They call `services/`, which return Promises with a fake delay (300–800ms). Later, swap the service internals for real API calls.

---

## 4. Design System (Minimal + Warm)

### Colors
| Token | Hex | Use |
|---|---|---|
| `cream` | `#FFF8F0` | Page background |
| `cocoa` | `#3E2723` | Main text, primary buttons |
| `caramel` | `#D4A373` | Accent, highlights, prices |
| `strawberry` | `#F28482` | Badges, "new", cart count |
| `mint` | `#84A98C` | Success states |
| `sand` | `#EADBC8` | Borders, card hover |

### Typography
- Headings: **Fraunces** (Google Fonts, soft serif)
- Body: **Inter**
- Sizes: keep it to 4 — `text-sm`, `text-base`, `text-2xl`, `text-5xl`

### Style rules
- Lots of white space, max width `1200px`
- Rounded corners: `rounded-2xl` on cards, `rounded-full` on buttons
- Soft shadows only (`shadow-sm`, hover `shadow-lg`)
- No heavy gradients; one subtle grain/noise texture on hero is OK
- Support dark mode toggle (cocoa background, cream text) — nice to have

---

## 5. Animation Guide (Framer Motion)

Put shared variants in `lib/motion.ts`.

| Where | Animation |
|---|---|
| Page change | Fade + slide up 16px, 0.35s, `AnimatePresence mode="wait"` |
| Product grid | Stagger children 0.06s, each card fades up |
| Product card hover | Lift `y: -6`, image scale `1.05`, shadow grows |
| Add to cart | Small product image **flies to the cart icon**, cart icon bounces, count pops |
| Cart drawer | Slides in from right with spring; backdrop fades |
| Buttons | `whileTap={{ scale: 0.96 }}` |
| Category tabs | Sliding pill indicator using `layoutId` |
| Quantity change | Number rolls up/down |
| Remove cart item | Collapse height + fade out |
| Payment processing | Card flips / loader with rotating cookie icon |
| Order success | Checkmark draws itself (SVG path), confetti burst, details fade in one by one |
| Skeletons | Shimmer while services "load" |

**Respect `prefers-reduced-motion`** — use `useReducedMotion()` and disable big motion.

---

## 6. Types

```ts
type Category = 'cookies' | 'cakes';

interface Product {
  id: string;
  name: string;
  category: Category;
  price: number;          // in INR
  image: string;
  description: string;
  rating: number;         // 0–5
  tags: string[];         // 'bestseller', 'new', 'eggless', 'vegan'
  sizes?: { label: string; priceDelta: number }[];  // cakes: 0.5kg / 1kg / 2kg
  flavours?: string[];
  inStock: boolean;
}

interface CartItem {
  id: string;             // productId + size + flavour
  product: Product;
  quantity: number;
  size?: string;
  flavour?: string;
  message?: string;       // "Happy Birthday Riya" (cakes only)
}

interface User { id: string; name: string; email: string; phone?: string; }

interface Address {
  fullName: string; phone: string; line1: string; line2?: string;
  city: string; state: string; pincode: string;
}

type OrderStatus = 'placed' | 'baking' | 'out_for_delivery' | 'delivered';

interface Order {
  id: string;             // e.g. CC-2026-4821
  items: CartItem[];
  address: Address;
  deliveryDate: string;
  deliverySlot: string;
  paymentMethod: 'card' | 'upi' | 'cod';
  subtotal: number; deliveryFee: number; tax: number; discount: number; total: number;
  status: OrderStatus;
  createdAt: string;
}
```

---

## 7. Screens & Features

### 7.1 Signup
- Fields: Name, Email, Phone, Password, Confirm Password
- Zod validation with inline errors that shake gently
- Password strength bar (animated width + colour)
- Show/hide password eye icon
- "Already have an account? Log in" link
- On success → toast "Welcome!" → redirect to Dashboard

### 7.2 Login
- Email + Password, "Remember me", "Forgot password?" (UI only)
- Split layout: left = floating cookie/cake illustration (gentle up/down loop), right = form
- Fake auth: `authService.login()` checks users saved in localStorage
- "Continue as Guest" button (optional)

### 7.3 Protected Routes
- `ProtectedRoute` redirects to `/login` if not logged in, then returns user to the page they wanted

### 7.4 Navbar
- Logo, Search, Cart icon with animated count badge, Profile menu (My Orders, Logout)
- Shrinks + adds blur background on scroll

### 7.5 Dashboard (Home)
- **Hero**: greeting "Good afternoon, {name} 🍪", tagline, one featured cake
- **Category tabs**: All / Cookies / Cakes (sliding pill)
- **Search** with 300ms debounce
- **Filters**: price range, tags (eggless, vegan, bestseller)
- **Sort**: popular, price low→high, high→low, rating
- **Product grid**: responsive (1 / 2 / 3 / 4 columns)
- **ProductCard**: image, name, price, rating, tag badge, quick "+ Add" button
- Empty state when no results (cute illustration + "Clear filters")
- Skeleton cards while loading

### 7.6 Product Detail (`/product/:id`)
- Large image (shared `layoutId` from card for smooth transition)
- Name, price, rating, description
- Cakes: size selector (price updates with animation), flavour selector, message on cake (max 30 chars)
- Quantity stepper
- "Add to Cart" + "Buy Now"
- "You may also like" row

### 7.7 Cart (Drawer + Full Page)
- Drawer opens when item added (auto-close after 2s) or on cart icon click
- Each item: image, name, size/flavour, quantity stepper, price, remove
- Coupon input — mock codes: `SWEET10` (10% off), `FREEDEL` (free delivery)
- Summary: Subtotal, Delivery (₹49, free above ₹999), GST 5%, Discount, **Total**
- Empty cart state → "Browse treats" button
- Cart persists after refresh (Zustand persist)

### 7.8 Checkout (`/checkout`)
- Stepper on top: **Address → Delivery → Payment** (animated progress line)
- **Address**: form + saved addresses list (localStorage), pick one
- **Delivery**: date picker (today + next 6 days, chips), time slots (10–12, 12–3, 3–6, 6–9)
- Order summary sticky on right (desktop) / collapsible at bottom (mobile)

### 7.9 Payment (`/payment`)
- Tabs: **Card / UPI / Cash on Delivery**
- **Card**: live card preview that updates as you type and flips when CVV is focused; auto-format number (`4242 4242 4242 4242`), expiry `MM/YY`
- **UPI**: UPI ID input + mock QR code
- **COD**: simple confirmation note
- "Pay ₹X" button → processing animation (2s) → success
- Mock rule: card ending `0000` = payment fails → show retry screen
- ⚠️ This is a **UI mock only**. Never save card numbers or CVV anywhere (no localStorage). Real payments later via Razorpay/Stripe hosted checkout.

### 7.10 Order Success (`/order/success/:id`)
- Animated checkmark + confetti
- Order ID (copy button), estimated delivery date & slot
- Items list, address, payment method, price breakdown
- **Status tracker**: Placed → Baking → Out for delivery → Delivered (mock: current step pulses)
- Buttons: "Track Order", "Continue Shopping", "Download Invoice" (`window.print()` styled page)
- Cart is cleared after order is placed

### 7.11 My Orders (`/orders`) + Order Detail (`/orders/:id`)
- List of past orders (cards with date, total, status badge)
- Filter by status
- Detail page = same layout as success page, plus "Reorder" button (adds items back to cart)

### 7.12 Extras
- 404 page with a "crumbled cookie" illustration
- Toasts for add/remove/coupon/errors
- Fully responsive (mobile first)
- Accessible: labels on inputs, focus rings, keyboard navigation in drawer/modals, alt text

---

## 8. Routes

| Path | Page | Protected |
|---|---|---|
| `/login` | Login | No |
| `/signup` | Signup | No |
| `/` | Dashboard | Yes |
| `/product/:id` | Product Detail | Yes |
| `/cart` | Cart | Yes |
| `/checkout` | Checkout | Yes (cart not empty) |
| `/payment` | Payment | Yes (address chosen) |
| `/order/success/:id` | Order Success | Yes |
| `/orders` | My Orders | Yes |
| `/orders/:id` | Order Detail | Yes |
| `*` | 404 | No |

---

## 9. Mock Data

Create `data/products.ts` with **at least 16 products** (8 cookies, 8 cakes).

Examples:
- Cookies: Choco Chip Classic, Double Dark Brownie Cookie, Oatmeal Raisin, Red Velvet Crinkle, Peanut Butter Crunch, Matcha White Choc, Nutella Stuffed, Almond Biscotti
- Cakes: Belgian Chocolate Truffle, Red Velvet, Blueberry Cheesecake, Pineapple Fresh Cream, Black Forest, Rasmalai Fusion, Lotus Biscoff, Mango Mousse

Images: use Unsplash URLs or local placeholders in `assets/`.

---

## 10. Backend-Ready Notes

- All data access goes through `services/*` → easy to replace with `fetch`/`axios` later
- Keep an `apiClient.ts` stub with `baseURL` from `import.meta.env.VITE_API_URL`
- Auth store holds a `token` field (empty for now) for future JWT
- Future endpoints to plan for:
  - `POST /auth/signup`, `POST /auth/login`, `GET /auth/me`
  - `GET /products`, `GET /products/:id`
  - `POST /orders`, `GET /orders`, `GET /orders/:id`
  - `POST /payments/create-intent`, `POST /payments/verify`

---

## 11. Build Phases (for Claude Code)

Build one phase at a time and stop for review after each.

1. **Setup** — Vite, Tailwind, fonts, colour tokens, router, folder structure, `lib/motion.ts`
2. **UI kit** — Button, Input, Card, Badge, Skeleton, QuantityStepper, Modal, PageTransition
3. **Auth** — Signup, Login, authStore, authService, ProtectedRoute, Navbar
4. **Dashboard** — mock data, productService, hero, tabs, search, filters, sort, grid
5. **Product Detail** — sizes, flavours, message, shared image transition
6. **Cart** — cartStore, drawer, fly-to-cart animation, coupons, summary
7. **Checkout** — stepper, address, delivery date/slot
8. **Payment** — card preview flip, UPI, COD, processing + fail state
9. **Order Success + My Orders** — confetti, tracker, invoice print, reorder
10. **Polish** — responsive check, dark mode, reduced motion, a11y, 404, empty states

---

## 12. Done Checklist

- [ ] Can sign up, log out, log back in
- [ ] Refresh keeps user logged in and cart intact
- [ ] Search + filter + sort work together
- [ ] Cake size changes price correctly
- [ ] Coupons apply and totals are correct (subtotal, delivery, 5% GST, discount)
- [ ] Can't open checkout with empty cart
- [ ] Card ending `0000` shows failure + retry
- [ ] Successful order shows on My Orders
- [ ] Animations smooth (60fps) and disabled with reduced motion
- [ ] Looks good at 375px, 768px, 1280px
- [ ] No card data stored anywhere
