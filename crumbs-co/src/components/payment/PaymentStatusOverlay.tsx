import { useRef } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { XCircle } from 'lucide-react';
import { SpinningCookie } from '@/components/illustrations';
import { Button } from '@/components/ui/Button';
import { useFocusTrap } from '@/lib/hooks';

interface Props {
  phase: 'idle' | 'processing' | 'failed';
  message?: string;
  onRetry: () => void;
  onChangeMethod: () => void;
}

/** Full-screen processing loader and payment-failed retry screen. */
export function PaymentStatusOverlay({ phase, message, onRetry, onChangeMethod }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  useFocusTrap(ref, phase === 'failed', onChangeMethod);

  return createPortal(
    <AnimatePresence>
      {phase !== 'idle' && (
        <motion.div
          key="overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[80] flex items-center justify-center bg-page/90 p-6 backdrop-blur-md"
        >
          <AnimatePresence mode="wait">
            {phase === 'processing' ? (
              <motion.div
                key="processing"
                role="status"
                aria-live="assertive"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="flex flex-col items-center text-center"
              >
                <SpinningCookie className="h-24 w-24" />
                <p className="mt-6 font-display text-2xl font-semibold">Processing payment…</p>
                <p className="mt-2 text-muted">Please don’t close or refresh this page.</p>
                <div className="mt-6 h-1.5 w-56 overflow-hidden rounded-full bg-line">
                  <motion.div className="h-full bg-caramel" initial={{ width: '0%' }} animate={{ width: '100%' }} transition={{ duration: 2, ease: 'easeInOut' }} />
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="failed"
                ref={ref}
                role="alertdialog"
                aria-modal="true"
                aria-labelledby="pay-fail-title"
                aria-describedby="pay-fail-msg"
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0, x: [0, -8, 8, -5, 5, 0] }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.4 }}
                className="w-full max-w-md rounded-2xl border border-line bg-surface p-8 text-center shadow-lg"
              >
                <XCircle className="mx-auto h-16 w-16 text-strawberry" aria-hidden />
                <h2 id="pay-fail-title" className="mt-4 text-2xl font-semibold">
                  Payment failed
                </h2>
                <p id="pay-fail-msg" className="mt-2 text-muted">
                  {message ?? 'Something went wrong.'} No money was taken.
                </p>
                <div className="mt-8 flex flex-col gap-3">
                  <Button size="lg" fullWidth onClick={onRetry}>
                    Try again
                  </Button>
                  <Button size="lg" variant="secondary" fullWidth onClick={onChangeMethod}>
                    Use a different card or method
                  </Button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
