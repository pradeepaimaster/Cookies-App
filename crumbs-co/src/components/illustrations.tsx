import { motion, useReducedMotion } from 'framer-motion';
import { cakeArt, cookieArt } from '@/assets/art';
import { floatLoop } from '@/lib/motion';

/** Empty cookie jar — empty search results / empty cart. */
export function CookieJar({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 160 160" className={className} role="img" aria-label="An empty cookie jar">
      <ellipse cx="80" cy="146" rx="52" ry="6" fill="currentColor" opacity="0.08" />
      <rect x="44" y="18" width="72" height="16" rx="6" fill="#D4A373" />
      <rect x="40" y="30" width="80" height="10" rx="5" fill="#C08A55" />
      <path d="M38 44 Q38 38 46 38 L114 38 Q122 38 122 44 L126 132 Q126 144 112 144 L48 144 Q34 144 34 132 Z" fill="#FFFFFF" stroke="#EADBC8" strokeWidth="3" opacity="0.9" />
      <path d="M50 52 L48 120" stroke="#EADBC8" strokeWidth="6" strokeLinecap="round" />
      <circle cx="72" cy="132" r="3" fill="#D4A373" />
      <circle cx="88" cy="134" r="2" fill="#D4A373" />
      <circle cx="98" cy="130" r="2.5" fill="#C08A55" />
      <path d="M68 94 q12 -8 24 0" stroke="#3E2723" strokeWidth="3" fill="none" strokeLinecap="round" opacity="0.6" />
      <circle cx="68" cy="82" r="3" fill="#3E2723" opacity="0.6" />
      <circle cx="92" cy="82" r="3" fill="#3E2723" opacity="0.6" />
    </svg>
  );
}

/** Crumbled cookie — 404. */
export function CrumbledCookie({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 200 160" className={className} role="img" aria-label="A cookie broken into crumbs">
      <ellipse cx="100" cy="148" rx="80" ry="7" fill="currentColor" opacity="0.08" />
      <path d="M40 70 A44 44 0 0 1 98 32 L92 74 L70 96 Z" fill="#D9A45E" />
      <path d="M104 30 A44 44 0 0 1 150 92 L110 84 L98 70 Z" fill="#D9A45E" transform="rotate(14 128 60)" />
      <path d="M58 110 L84 104 L100 122 L92 140 L60 136 Z" fill="#C78D4E" />
      <path d="M118 104 L146 110 L140 136 L112 132 Z" fill="#D9A45E" />
      <circle cx="62" cy="62" r="5" fill="#4A2C2A" />
      <circle cx="80" cy="48" r="4" fill="#4A2C2A" />
      <circle cx="132" cy="58" r="5" fill="#4A2C2A" />
      <circle cx="78" cy="122" r="4" fill="#4A2C2A" />
      <circle cx="128" cy="120" r="4" fill="#4A2C2A" />
      <circle cx="40" cy="140" r="3" fill="#C78D4E" />
      <circle cx="160" cy="140" r="3.5" fill="#C78D4E" />
      <circle cx="104" cy="144" r="2.5" fill="#C78D4E" />
      <circle cx="170" cy="128" r="2" fill="#C78D4E" />
    </svg>
  );
}

/** Empty order box — no orders yet. */
export function EmptyBox({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 160 160" className={className} role="img" aria-label="An empty bakery box">
      <ellipse cx="80" cy="144" rx="56" ry="6" fill="currentColor" opacity="0.08" />
      <path d="M28 64 L80 48 L132 64 L132 130 L80 144 L28 130 Z" fill="#EADBC8" />
      <path d="M80 80 L80 144 L28 130 L28 64 Z" fill="#E0CCB3" />
      <path d="M28 64 L80 80 L132 64" fill="none" stroke="#D4A373" strokeWidth="2" />
      <path d="M28 64 L10 40 L62 26 L80 48 Z" fill="#F2E6D6" />
      <path d="M132 64 L150 40 L98 26 L80 48 Z" fill="#F2E6D6" />
      <path d="M80 92 L80 132" stroke="#F28482" strokeWidth="4" />
    </svg>
  );
}

/** Floating cookie + cake for the login screen (gentle up/down loop). */
export function FloatingTreats() {
  const reduce = useReducedMotion();
  const cookie = cookieArt({ bg: 'transparent', base: '#DDA867', edge: '#C78D4E', chip: '#4A2C2A' });
  const cake = cakeArt({ bg: 'transparent', sponge: '#4A2C2A', frosting: '#3B2314', layer: '#7A4E36', drip: '#2E1A10', topping: 'cherries', toppingColor: '#D7263D' });
  return (
    <div className="relative mx-auto aspect-square w-full max-w-md" aria-hidden>
      <motion.img
        src={cake}
        alt=""
        className="absolute inset-x-0 top-[12%] mx-auto w-[85%]"
        animate={reduce ? undefined : floatLoop}
      />
      <motion.img
        src={cookie}
        alt=""
        className="absolute bottom-[6%] left-0 w-[46%]"
        animate={reduce ? undefined : { ...floatLoop, transition: { ...floatLoop.transition, delay: 1.2, duration: 3.4 } }}
      />
      <motion.img
        src={cookie}
        alt=""
        className="absolute right-[2%] top-[4%] w-[28%] rotate-12"
        animate={reduce ? undefined : { ...floatLoop, transition: { ...floatLoop.transition, delay: 0.6, duration: 4.6 } }}
      />
    </div>
  );
}

/** Rotating cookie — payment processing loader. */
export function SpinningCookie({ className }: { className?: string }) {
  const reduce = useReducedMotion();
  return (
    <motion.svg
      viewBox="0 0 64 64"
      className={className}
      animate={reduce ? { opacity: [1, 0.5, 1] } : { rotate: 360 }}
      transition={reduce ? { duration: 1.2, repeat: Infinity } : { duration: 1.2, repeat: Infinity, ease: 'linear' }}
      aria-hidden
    >
      <circle cx="32" cy="32" r="28" fill="#D4A373" />
      <circle cx="32" cy="32" r="28" fill="none" stroke="#C08A55" strokeWidth="3" />
      <g fill="#3E2723">
        <circle cx="22" cy="22" r="4" />
        <circle cx="40" cy="20" r="3" />
        <circle cx="44" cy="38" r="4" />
        <circle cx="26" cy="42" r="3.5" />
        <circle cx="33" cy="31" r="2.5" />
      </g>
    </motion.svg>
  );
}
