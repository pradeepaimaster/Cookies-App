import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import { authService } from '@/services/authService';
import { useAuthStore } from '@/store/authStore';
import { AuthShell, PasswordToggle } from '@/components/auth/AuthShell';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';

const schema = z
  .object({
    password: z
      .string()
      .min(8, 'Use at least 8 characters')
      .regex(/[A-Za-z]/, 'Include at least one letter')
      .regex(/\d/, 'Include at least one number'),
    confirmPassword: z.string().min(1, 'Confirm your password'),
  })
  .refine((v) => v.password === v.confirmPassword, { path: ['confirmPassword'], message: 'Passwords don’t match' });

type FormValues = z.infer<typeof schema>;

/**
 * Where the password-reset email link lands. Supabase signs the user in from
 * the link (a short-lived recovery session); here they choose a new password.
 */
export default function ResetPassword() {
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const [showPw, setShowPw] = useState(false);
  // The session from the link is picked up asynchronously; give it a moment before calling the link invalid.
  const [waited, setWaited] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setWaited(true), 2500);
    return () => clearTimeout(t);
  }, []);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({ resolver: zodResolver(schema), defaultValues: { password: '', confirmPassword: '' } });

  if (!authService.sendsRealResetEmail || !user || user.isGuest) {
    return (
      <AuthShell title="Reset password" subtitle={waited ? 'This reset link is invalid or has expired.' : 'Checking your reset link…'}>
        {waited && (
          <p className="text-sm text-muted">
            Request a new link from{' '}
            <Link to="/login" className="font-semibold text-ink underline-offset-4 hover:underline">
              the login page
            </Link>{' '}
            (“Forgot password?”).
          </p>
        )}
      </AuthShell>
    );
  }

  const onSubmit = async (v: FormValues) => {
    try {
      await authService.updatePassword(v.password);
      toast.success('Password updated. You’re logged in.');
      navigate('/', { replace: true });
    } catch (err) {
      toast.error((err as Error).message);
    }
  };

  return (
    <AuthShell title="Choose a new password" subtitle={`For ${user.email}`}>
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
        <Input
          label="New password"
          type={showPw ? 'text' : 'password'}
          autoComplete="new-password"
          placeholder="At least 8 characters"
          error={errors.password?.message}
          rightSlot={<PasswordToggle shown={showPw} onToggle={() => setShowPw((s) => !s)} />}
          {...register('password')}
        />
        <Input
          label="Confirm new password"
          type={showPw ? 'text' : 'password'}
          autoComplete="new-password"
          error={errors.confirmPassword?.message}
          {...register('confirmPassword')}
        />
        <Button type="submit" size="lg" fullWidth loading={isSubmitting}>
          Save new password
        </Button>
      </form>
    </AuthShell>
  );
}
