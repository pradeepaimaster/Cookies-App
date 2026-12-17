import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Redirect } from '@/components/layout/Redirect';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import { authService } from '@/services/authService';
import { useAuthStore } from '@/store/authStore';
import { AuthShell, PasswordToggle } from '@/components/auth/AuthShell';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';

const schema = z
  .object({
    name: z.string().trim().min(2, 'Tell us your name (at least 2 letters)'),
    email: z.string().trim().min(1, 'Enter your email').email('Enter a valid email address'),
    phone: z
      .string()
      .trim()
      .regex(/^[6-9]\d{9}$/, 'Enter a 10-digit Indian mobile number'),
    password: z
      .string()
      .min(8, 'Use at least 8 characters')
      .regex(/[A-Za-z]/, 'Include at least one letter')
      .regex(/\d/, 'Include at least one number'),
    confirmPassword: z.string().min(1, 'Confirm your password'),
  })
  .refine((v) => v.password === v.confirmPassword, { path: ['confirmPassword'], message: 'Passwords don’t match' });

type FormValues = z.infer<typeof schema>;

/** 0–4 score from length and character variety. */
function passwordScore(pw: string): number {
  if (!pw) return 0;
  let s = 0;
  if (pw.length >= 8) s++;
  if (pw.length >= 12) s++;
  if (/[a-z]/.test(pw) && /[A-Z]/.test(pw)) s++;
  if (/\d/.test(pw)) s++;
  if (/[^A-Za-z0-9]/.test(pw)) s++;
  return Math.min(4, Math.max(1, s));
}

const strength = [
  { label: '', color: '#EADBC8' },
  { label: 'Weak', color: '#F28482' },
  { label: 'Fair', color: '#D4A373' },
  { label: 'Good', color: '#B5B26B' },
  { label: 'Strong', color: '#84A98C' },
];

function StrengthBar({ password }: { password: string }) {
  const score = passwordScore(password);
  const meta = strength[score];
  return (
    <div className="mt-2" aria-live="polite">
      <div className="h-1.5 overflow-hidden rounded-full bg-line">
        <motion.div
          className="h-full rounded-full"
          initial={false}
          animate={{ width: `${(score / 4) * 100}%`, backgroundColor: meta.color }}
          transition={{ type: 'spring', stiffness: 260, damping: 30 }}
        />
      </div>
      {password && <p className="mt-1 text-sm text-muted">Password strength: {meta.label}</p>}
    </div>
  );
}

export default function Signup() {
  const navigate = useNavigate();
  const location = useLocation();
  const user = useAuthStore((s) => s.user);
  const setSession = useAuthStore((s) => s.setSession);
  const [showPw, setShowPw] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { name: '', email: '', phone: '', password: '', confirmPassword: '' },
  });
  const password = watch('password');

  if (user) return <Redirect to="/" replace />;

  const onSubmit = async (v: FormValues) => {
    try {
      const result = await authService.signup({ name: v.name, email: v.email, phone: v.phone, password: v.password });
      if (result.needsEmailConfirmation) {
        toast.success('Almost there! Check your email', {
          description: `We sent a confirmation link to ${result.email}. Open it, then log in.`,
          duration: 10000,
        });
        navigate('/login', { replace: true });
        return;
      }
      const { user, token } = result;
      setSession(user, token, true);
      toast.success(`Welcome, ${user.name.split(' ')[0]}! 🍪`);
      navigate('/', { replace: true });
    } catch (err) {
      setError('email', { message: (err as Error).message });
    }
  };

  return (
    <AuthShell title="Create account" subtitle="Join Crumbs & Co. — it takes 30 seconds.">
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
        <Input label="Full name" autoComplete="name" placeholder="Riya Sharma" error={errors.name?.message} {...register('name')} />
        <div className="grid gap-4 sm:grid-cols-2">
          <Input label="Email" type="email" autoComplete="email" placeholder="you@example.com" error={errors.email?.message} {...register('email')} />
          <Input
            label="Phone"
            type="tel"
            inputMode="numeric"
            autoComplete="tel-national"
            placeholder="98765 43210"
            maxLength={10}
            error={errors.phone?.message}
            {...register('phone')}
          />
        </div>
        <div>
          <Input
            label="Password"
            type={showPw ? 'text' : 'password'}
            autoComplete="new-password"
            placeholder="At least 8 characters"
            error={errors.password?.message}
            rightSlot={<PasswordToggle shown={showPw} onToggle={() => setShowPw((s) => !s)} />}
            {...register('password')}
          />
          <StrengthBar password={password} />
        </div>
        <Input
          label="Confirm password"
          type={showPw ? 'text' : 'password'}
          autoComplete="new-password"
          error={errors.confirmPassword?.message}
          {...register('confirmPassword')}
        />
        <Button type="submit" size="lg" fullWidth loading={isSubmitting} className="!mt-6">
          Create account
        </Button>
      </form>
      <p className="mt-8 text-center text-sm text-muted">
        Already have an account?{' '}
        <Link to="/login" state={location.state} className="font-semibold text-ink underline-offset-4 hover:underline">
          Log in
        </Link>
      </p>
    </AuthShell>
  );
}
