import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import type { Address } from '@/types';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';

const schema = z.object({
  fullName: z.string().trim().min(2, 'Enter the recipient’s name'),
  phone: z.string().trim().regex(/^[6-9]\d{9}$/, 'Enter a 10-digit mobile number'),
  line1: z.string().trim().min(5, 'Enter house / flat and street'),
  line2: z.string().trim().optional(),
  city: z.string().trim().min(2, 'Enter a city'),
  state: z.string().trim().min(2, 'Enter a state'),
  pincode: z.string().trim().regex(/^[1-9]\d{5}$/, 'Enter a 6-digit PIN code'),
});

interface Props {
  defaultValues?: Partial<Address>;
  onSave: (a: Address) => void;
  onCancel?: () => void;
}

export function AddressForm({ defaultValues, onSave, onCancel }: Props) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<Address>({
    resolver: zodResolver(schema),
    defaultValues: { fullName: '', phone: '', line1: '', line2: '', city: '', state: '', pincode: '', ...defaultValues },
  });

  return (
    <form onSubmit={handleSubmit((v) => onSave({ ...v, line2: v.line2 || undefined }))} noValidate className="grid gap-4 sm:grid-cols-2">
      <Input label="Full name" autoComplete="name" error={errors.fullName?.message} {...register('fullName')} />
      <Input
        label="Phone"
        type="tel"
        inputMode="numeric"
        maxLength={10}
        autoComplete="tel-national"
        error={errors.phone?.message}
        {...register('phone')}
      />
      <Input
        label="Address line 1"
        autoComplete="address-line1"
        placeholder="Flat 4B, Sunrise Apartments, MG Road"
        containerClassName="sm:col-span-2"
        error={errors.line1?.message}
        {...register('line1')}
      />
      <Input
        label="Address line 2 (optional)"
        autoComplete="address-line2"
        placeholder="Landmark"
        containerClassName="sm:col-span-2"
        {...register('line2')}
      />
      <Input label="City" autoComplete="address-level2" error={errors.city?.message} {...register('city')} />
      <Input label="State" autoComplete="address-level1" error={errors.state?.message} {...register('state')} />
      <Input
        label="PIN code"
        inputMode="numeric"
        maxLength={6}
        autoComplete="postal-code"
        error={errors.pincode?.message}
        {...register('pincode')}
      />
      <div className="flex items-end gap-2 sm:justify-end">
        {onCancel && (
          <Button variant="ghost" onClick={onCancel}>
            Cancel
          </Button>
        )}
        <Button type="submit">Save address</Button>
      </div>
    </form>
  );
}
