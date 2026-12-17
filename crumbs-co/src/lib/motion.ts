import type { Transition, Variants } from 'framer-motion';

/** Shared easing — soft, slightly springy ease-out. */
export const easeOut: Transition['ease'] = [0.22, 1, 0.36, 1];

/** Page change: fade + slide up 16px, 0.35s. Use with <AnimatePresence mode="wait">. */
export const pageVariants: Variants = {
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.35, ease: easeOut } },
  exit: { opacity: 0, y: -16, transition: { duration: 0.25, ease: easeOut } },
};

/** Reduced-motion page change: opacity only. */
export const pageVariantsReduced: Variants = {
  initial: { opacity: 0 },
  animate: { opacity: 1, transition: { duration: 0.2 } },
  exit: { opacity: 0, transition: { duration: 0.15 } },
};

/** Stagger step between list items (product grid, order list). */
export const STAGGER = 0.06;

/**
 * Container that staggers its children 0.06s. Only use when children are
 * direct motion descendants — variants don't propagate reliably through
 * <AnimatePresence>; lists inside one use explicit per-item delays instead.
 */
export const staggerContainer: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: STAGGER } },
};

/** Each card / list item fades up. */
export const fadeUp: Variants = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: 0.35, ease: easeOut } },
};

/** Product card hover: lift. Image scale is applied separately on the <img>. */
export const cardHover = {
  rest: { y: 0, boxShadow: '0 1px 2px rgba(62,39,35,0.06)' },
  hover: { y: -6, boxShadow: '0 16px 32px -12px rgba(62,39,35,0.25)' },
};
export const cardImageHover = {
  rest: { scale: 1 },
  hover: { scale: 1.05 },
};

/** Buttons. */
export const tap = { scale: 0.96 };

/** Cart drawer: slides in from the right with a spring. */
export const drawerVariants: Variants = {
  hidden: { x: '100%' },
  show: { x: 0, transition: { type: 'spring', stiffness: 320, damping: 34 } },
  exit: { x: '100%', transition: { duration: 0.25, ease: easeOut } },
};

/** Backdrop for drawer/modals. */
export const backdropVariants: Variants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { duration: 0.2 } },
  exit: { opacity: 0, transition: { duration: 0.2 } },
};

/** Modal dialog pop. */
export const modalVariants: Variants = {
  hidden: { opacity: 0, scale: 0.96, y: 8 },
  show: { opacity: 1, scale: 1, y: 0, transition: { duration: 0.25, ease: easeOut } },
  exit: { opacity: 0, scale: 0.96, y: 8, transition: { duration: 0.15 } },
};

/** Remove cart item: collapse height + fade out. */
export const collapse: Variants = {
  initial: { opacity: 0, height: 0 },
  animate: { opacity: 1, height: 'auto', transition: { duration: 0.25, ease: easeOut } },
  exit: { opacity: 0, height: 0, transition: { duration: 0.25, ease: easeOut } },
};

/** Quantity / number rolling up or down. `custom` = direction (1 up, -1 down). */
export const numberRoll: Variants = {
  initial: (dir: number) => ({ y: dir > 0 ? 12 : -12, opacity: 0 }),
  animate: { y: 0, opacity: 1, transition: { duration: 0.2, ease: easeOut } },
  exit: (dir: number) => ({ y: dir > 0 ? -12 : 12, opacity: 0, transition: { duration: 0.15 } }),
};

/** Cart count badge pop. */
export const badgePop: Variants = {
  initial: { scale: 0.4, opacity: 0 },
  animate: { scale: 1, opacity: 1, transition: { type: 'spring', stiffness: 500, damping: 18 } },
  exit: { scale: 0.4, opacity: 0 },
};

/** Cart icon bounce after something lands in it. */
export const cartBounce = {
  scale: [1, 1.25, 0.9, 1.08, 1],
  transition: { duration: 0.5 },
};

/** Inline form error: gentle shake. */
export const shake = {
  x: [0, -6, 6, -4, 4, 0],
  transition: { duration: 0.35 },
};

/** Gentle floating loop for illustrations. */
export const floatLoop = {
  y: [0, -12, 0],
  transition: { duration: 4, repeat: Infinity, ease: 'easeInOut' as const },
};

/** Rotating cookie loader. */
export const spin = {
  rotate: 360,
  transition: { duration: 1.2, repeat: Infinity, ease: 'linear' as const },
};

/** SVG checkmark that draws itself. Apply to a <motion.path>. */
export const drawPath: Variants = {
  hidden: { pathLength: 0, opacity: 0 },
  show: {
    pathLength: 1,
    opacity: 1,
    transition: { pathLength: { duration: 0.6, ease: easeOut, delay: 0.2 }, opacity: { duration: 0.01 } },
  },
};

/** Details fading in one by one (order success). */
export const sequence: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.12, delayChildren: 0.6 } },
};

/** Shared layoutId helpers so card ↔ detail transitions line up. */
export const layoutIds = {
  productImage: (id: string) => `product-image-${id}`,
  categoryPill: 'category-pill',
  paymentTab: 'payment-tab',
  checkoutStep: 'checkout-step',
};
