import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Redirect } from '@/components/layout/Redirect';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, CalendarDays, Clock, MapPin, Plus, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { useCartStore } from '@/store/cartStore';
import { useAuthStore } from '@/store/authStore';
import { useOrderStore } from '@/store/orderStore';
import { DELIVERY_SLOTS, deliveryDates, formatDate, isSlotAvailable, toISODate } from '@/lib/pricing';
import { cn } from '@/lib/utils';
import { Stepper } from '@/components/checkout/Stepper';
import { OrderSummaryPanel } from '@/components/checkout/OrderSummaryPanel';
import { AddressForm } from '@/components/checkout/AddressForm';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';

const stepMotion = {
  initial: { opacity: 0, x: 24 },
  animate: { opacity: 1, x: 0, transition: { duration: 0.3 } },
  exit: { opacity: 0, x: -24, transition: { duration: 0.2 } },
};

function AddressStep({ onNext }: { onNext: () => void }) {
  const user = useAuthStore((s) => s.user);
  const { savedAddresses, selectedAddressId, addAddress, selectAddress, removeAddress } = useOrderStore();
  const [adding, setAdding] = useState(savedAddresses.length === 0);

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-semibold">Where should we deliver?</h2>

      {savedAddresses.length > 0 && (
        <fieldset>
          <legend className="mb-3 text-sm font-medium text-muted">Saved addresses</legend>
          <div className="grid gap-3 sm:grid-cols-2">
            {savedAddresses.map((a) => {
              const active = a.id === selectedAddressId;
              return (
                <label
                  key={a.id}
                  className={cn(
                    'relative flex cursor-pointer gap-3 rounded-2xl border-2 bg-surface p-4 transition-colors',
                    active ? 'border-ink' : 'border-line hover:border-caramel',
                  )}
                >
                  <input
                    type="radio"
                    name="address"
                    className="mt-1 h-4 w-4 accent-caramel"
                    checked={active}
                    onChange={() => selectAddress(a.id)}
                  />
                  <span className="min-w-0 flex-1 text-sm">
                    <span className="block font-semibold">{a.fullName}</span>
                    <span className="block text-muted">
                      {a.line1}
                      {a.line2 ? `, ${a.line2}` : ''}
                    </span>
                    <span className="block text-muted">
                      {a.city}, {a.state} {a.pincode}
                    </span>
                    <span className="block text-muted">📞 {a.phone}</span>
                  </span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.preventDefault();
                      removeAddress(a.id);
                      toast('Address removed');
                    }}
                    className="absolute right-2 top-2 rounded-full p-1.5 text-muted hover:bg-line/60 hover:text-danger"
                    aria-label={`Delete address for ${a.fullName}`}
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </label>
              );
            })}
          </div>
        </fieldset>
      )}

      <AnimatePresence initial={false} mode="wait">
        {adding ? (
          <motion.div key="form" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
            <Card>
              <h3 className="mb-4 flex items-center gap-2 font-display text-base font-semibold">
                <MapPin className="h-4 w-4" aria-hidden /> New address
              </h3>
              <AddressForm
                defaultValues={{ fullName: user?.name === 'Guest' ? '' : user?.name, phone: user?.phone }}
                onSave={(a) => {
                  addAddress(a);
                  setAdding(false);
                  toast.success('Address saved');
                }}
                onCancel={savedAddresses.length ? () => setAdding(false) : undefined}
              />
            </Card>
          </motion.div>
        ) : (
          <motion.div key="add" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <Button variant="secondary" onClick={() => setAdding(true)}>
              <Plus className="h-4 w-4" aria-hidden /> Add a new address
            </Button>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex justify-end border-t border-line pt-6">
        <Button size="lg" onClick={onNext} disabled={!selectedAddressId || adding}>
          Continue to delivery <ArrowRight className="h-4 w-4" aria-hidden />
        </Button>
      </div>
    </div>
  );
}

function DeliveryStep({ onBack, onNext }: { onBack: () => void; onNext: () => void }) {
  const { deliveryDate, deliverySlot, setDelivery } = useOrderStore();
  const dates = deliveryDates();
  const today = toISODate(new Date());
  const date = deliveryDate && dates.includes(deliveryDate) ? deliveryDate : null;
  const slotOk = date && deliverySlot ? isSlotAvailable(date, DELIVERY_SLOTS.find((s) => s.label === deliverySlot)?.startHour ?? 0) : false;

  return (
    <div className="space-y-8">
      <h2 className="text-2xl font-semibold">When would you like it?</h2>

      <fieldset>
        <legend className="mb-3 flex items-center gap-2 text-sm font-medium">
          <CalendarDays className="h-4 w-4" aria-hidden /> Delivery date
        </legend>
        <div className="scrollbar-none -mx-1 flex gap-2 overflow-x-auto px-1 pb-1" role="radiogroup" aria-label="Delivery date">
          {dates.map((d, i) => {
            const active = d === date;
            const [weekday, day, month] = [
              i === 0 ? 'Today' : i === 1 ? 'Tomorrow' : formatDate(d, { weekday: 'short' }),
              formatDate(d, { day: 'numeric' }),
              formatDate(d, { month: 'short' }),
            ];
            return (
              <motion.button
                key={d}
                type="button"
                role="radio"
                aria-checked={active}
                whileTap={{ scale: 0.96 }}
                onClick={() => {
                  const keepSlot = deliverySlot && isSlotAvailable(d, DELIVERY_SLOTS.find((s) => s.label === deliverySlot)?.startHour ?? 0);
                  setDelivery(d, keepSlot ? deliverySlot : null);
                }}
                className={cn(
                  'flex min-w-[84px] shrink-0 flex-col items-center rounded-2xl border-2 px-3 py-3 transition-colors',
                  active ? 'border-ink bg-ink text-page' : 'border-line bg-surface hover:border-caramel',
                )}
              >
                <span className="text-sm">{weekday}</span>
                <span className="font-display text-2xl font-semibold">{day}</span>
                <span className="text-sm opacity-70">{month}</span>
              </motion.button>
            );
          })}
        </div>
      </fieldset>

      <fieldset disabled={!date}>
        <legend className="mb-3 flex items-center gap-2 text-sm font-medium">
          <Clock className="h-4 w-4" aria-hidden /> Time slot
        </legend>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4" role="radiogroup" aria-label="Time slot">
          {DELIVERY_SLOTS.map((s) => {
            const available = !date || isSlotAvailable(date, s.startHour);
            const active = deliverySlot === s.label && available && !!date;
            return (
              <motion.button
                key={s.id}
                type="button"
                role="radio"
                aria-checked={active}
                whileTap={available ? { scale: 0.96 } : undefined}
                disabled={!available || !date}
                onClick={() => setDelivery(date, s.label)}
                className={cn(
                  'rounded-2xl border-2 px-3 py-3 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-40',
                  active ? 'border-ink bg-ink text-page' : 'border-line bg-surface enabled:hover:border-caramel',
                )}
              >
                {s.label}
                {!available && <span className="block text-sm font-normal">Unavailable</span>}
              </motion.button>
            );
          })}
        </div>
        {date === today && <p className="mt-2 text-sm text-muted">Same-day slots need at least 2 hours of baking time.</p>}
      </fieldset>

      <div className="flex justify-between gap-3 border-t border-line pt-6">
        <Button variant="ghost" size="lg" onClick={onBack}>
          <ArrowLeft className="h-4 w-4" aria-hidden /> Back
        </Button>
        <Button size="lg" onClick={onNext} disabled={!date || !slotOk}>
          Continue to payment <ArrowRight className="h-4 w-4" aria-hidden />
        </Button>
      </div>
    </div>
  );
}

export default function Checkout() {
  const items = useCartStore((s) => s.items);
  const navigate = useNavigate();
  const location = useLocation();
  const initialStep = (location.state as { step?: number } | null)?.step ?? 0;
  const [step, setStep] = useState(initialStep);

  // Guard: checkout needs something in the cart.
  if (items.length === 0) return <Redirect to="/cart" replace />;

  return (
    <div className="mx-auto max-w-page px-4 pb-8 pt-4 sm:px-6">
      <h1 className="mb-8 text-2xl font-semibold sm:text-5xl">Checkout</h1>
      <div className="grid gap-8 lg:grid-cols-[1fr_380px]">
        <div>
          <Stepper current={step} />
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={step} {...stepMotion}>
              {step === 0 ? (
                <AddressStep onNext={() => setStep(1)} />
              ) : (
                <DeliveryStep onBack={() => setStep(0)} onNext={() => navigate('/payment')} />
              )}
            </motion.div>
          </AnimatePresence>
        </div>
        <OrderSummaryPanel />
      </div>
    </div>
  );
}
