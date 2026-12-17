import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Lock } from 'lucide-react';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { formatPrice } from '@/lib/utils';
import { CardPreview } from './CardPreview';

export const formatCardNumber = (v: string) =>
  v
    .replace(/\D/g, '')
    .slice(0, 16)
    .replace(/(.{4})/g, '$1 ')
    .trim();

export const formatExpiry = (v: string) => {
  const d = v.replace(/\D/g, '').slice(0, 4);
  return d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d;
};

function notExpired(mmYY: string) {
  const [mm, yy] = mmYY.split('/').map(Number);
  const now = new Date();
  const end = new Date(2000 + yy, mm, 1); // first day of the month after expiry
  return end > now;
}

const schema = z.object({
  number: z.string().refine((v) => v.replace(/\s/g, '').length === 16, 'Enter the 16-digit card number'),
  name: z.string().trim().min(2, 'Enter the name on the card'),
  expiry: z
    .string()
    .regex(/^(0[1-9]|1[0-2])\/\d{2}$/, 'Use MM/YY')
    .refine(notExpired, 'This card has expired'),
  cvv: z.string().regex(/^\d{3,4}$/, '3 or 4 digits'),
});
type CardValues = z.infer<typeof schema>;

interface Props {
  amount: number;
  /** Receives only the last 4 digits. The full number and CVV never leave this component's memory. */
  onPay: (last4: string) => void;
}

export function CardForm({ amount, onPay }: Props) {
  const [cvvFocused, setCvvFocused] = useState(false);
  const {
    control,
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<CardValues>({ resolver: zodResolver(schema), defaultValues: { number: '', name: '', expiry: '', cvv: '' } });
  const [number, name, expiry, cvv] = watch(['number', 'name', 'expiry', 'cvv']);

  return (
    <div className="grid gap-8 md:grid-cols-2 md:items-center">
      <CardPreview number={number} name={name} expiry={expiry} cvv={cvv} flipped={cvvFocused} />
      <form onSubmit={handleSubmit((v) => onPay(v.number.replace(/\s/g, '').slice(-4)))} noValidate className="space-y-4" autoComplete="off">
        <Controller
          control={control}
          name="number"
          render={({ field }) => (
            <Input
              label="Card number"
              inputMode="numeric"
              autoComplete="off"
              placeholder="4242 4242 4242 4242"
              error={errors.number?.message}
              {...field}
              onChange={(e) => field.onChange(formatCardNumber(e.target.value))}
            />
          )}
        />
        <Input label="Name on card" autoComplete="off" placeholder="Riya Sharma" error={errors.name?.message} {...register('name')} />
        <div className="grid grid-cols-2 gap-4">
          <Controller
            control={control}
            name="expiry"
            render={({ field }) => (
              <Input
                label="Expiry"
                inputMode="numeric"
                autoComplete="off"
                placeholder="MM/YY"
                error={errors.expiry?.message}
                {...field}
                onChange={(e) => field.onChange(formatExpiry(e.target.value))}
              />
            )}
          />
          <Controller
            control={control}
            name="cvv"
            render={({ field }) => (
              <Input
                label="CVV"
                type="password"
                inputMode="numeric"
                autoComplete="off"
                placeholder="•••"
                maxLength={4}
                error={errors.cvv?.message}
                {...field}
                onChange={(e) => field.onChange(e.target.value.replace(/\D/g, '').slice(0, 4))}
                onFocus={() => setCvvFocused(true)}
                onBlur={() => {
                  setCvvFocused(false);
                  field.onBlur();
                }}
              />
            )}
          />
        </div>
        <Button type="submit" size="lg" fullWidth>
          <Lock className="h-4 w-4" aria-hidden /> Pay {formatPrice(amount)}
        </Button>
      </form>
    </div>
  );
}
