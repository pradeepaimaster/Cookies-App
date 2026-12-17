import { useMemo, useRef } from 'react';
import { createPortal } from 'react-dom';
import { motion } from 'framer-motion';
import { useFlyStore, type Flight } from '@/store/flyStore';
import { useCartStore } from '@/store/cartStore';

const SIZE = 56;

function FlyingImage({ flight }: { flight: Flight }) {
  const land = useFlyStore((s) => s.land);
  const bumpCart = useCartStore((s) => s.bumpCart);
  const openDrawer = useCartStore((s) => s.openDrawer);
  const done = useRef(false);

  const path = useMemo(() => {
    const target = document.getElementById('cart-icon')?.getBoundingClientRect();
    const sx = flight.from.x + flight.from.width / 2 - SIZE / 2;
    const sy = flight.from.y + flight.from.height / 2 - SIZE / 2;
    const tx = target ? target.left + target.width / 2 - SIZE / 2 : window.innerWidth - 64;
    const ty = target ? target.top + target.height / 2 - SIZE / 2 : 16;
    const startScale = Math.min(3, Math.max(1, flight.from.width / SIZE));
    return { sx, sy, tx, ty, mx: (sx + tx) / 2, my: Math.min(sy, ty) - 60, startScale };
  }, [flight]);

  return (
    <motion.img
      src={flight.src}
      alt=""
      className="absolute left-0 top-0 rounded-full object-cover shadow-lg ring-2 ring-white"
      style={{ width: SIZE, height: SIZE }}
      initial={{ x: path.sx, y: path.sy, scale: path.startScale, opacity: 0.95 }}
      animate={{
        x: [path.sx, path.mx, path.tx],
        y: [path.sy, path.my, path.ty],
        scale: [path.startScale, 1, 0.3],
        opacity: [0.95, 1, 0.7],
      }}
      transition={{ duration: 0.75, ease: 'easeInOut', times: [0, 0.45, 1] }}
      onAnimationComplete={() => {
        if (done.current) return;
        done.current = true;
        land(flight.id);
        bumpCart();
        if (flight.openDrawer) setTimeout(() => openDrawer(true), 250);
      }}
    />
  );
}

/** Renders product images flying to the cart icon. */
export function FlyToCartLayer() {
  const flights = useFlyStore((s) => s.flights);
  if (flights.length === 0) return null;
  return createPortal(
    <div className="pointer-events-none fixed inset-0 z-[70]" aria-hidden>
      {flights.map((f) => (
        <FlyingImage key={f.id} flight={f} />
      ))}
    </div>,
    document.body,
  );
}
