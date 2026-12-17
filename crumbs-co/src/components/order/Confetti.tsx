import { useMemo } from 'react';
import { motion, useReducedMotion } from 'framer-motion';

const COLORS = ['#D4A373', '#F28482', '#84A98C', '#EADBC8', '#3E2723', '#F6C744'];

/** One-off confetti burst from the centre of its container. */
export function Confetti({ count = 48 }: { count?: number }) {
  const reduce = useReducedMotion();
  const pieces = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => {
        const angle = (i / count) * Math.PI * 2 + Math.random() * 0.5;
        const dist = 120 + Math.random() * 220;
        return {
          id: i,
          x: Math.cos(angle) * dist,
          y: Math.sin(angle) * dist * 0.7 - 60,
          fall: 140 + Math.random() * 160,
          rotate: Math.random() * 720 - 360,
          color: COLORS[i % COLORS.length],
          w: 6 + Math.random() * 6,
          h: 8 + Math.random() * 8,
          round: Math.random() > 0.6,
          delay: Math.random() * 0.15,
        };
      }),
    [count],
  );

  if (reduce) return null;

  return (
    <div className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-visible print:hidden" aria-hidden>
      {pieces.map((p) => (
        <motion.span
          key={p.id}
          className="absolute"
          style={{ width: p.w, height: p.h, backgroundColor: p.color, borderRadius: p.round ? '999px' : '2px' }}
          initial={{ x: 0, y: 0, opacity: 1, rotate: 0, scale: 0.6 }}
          animate={{ x: p.x, y: [0, p.y, p.y + p.fall], opacity: [1, 1, 0], rotate: p.rotate, scale: 1 }}
          transition={{ duration: 1.8, delay: 0.35 + p.delay, ease: 'easeOut', times: [0, 0.45, 1] }}
        />
      ))}
    </div>
  );
}
