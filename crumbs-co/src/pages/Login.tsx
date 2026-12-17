import { useState } from 'react';
import { Link, useLocation, useNavigate, type Location } from 'react-router-dom';
import { Redirect } from '@/components/layout/Redirect';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import { Mail } from 'lucide-react';
import { authService } from '@/services/authService';
import { useAuthStore } from '@/store/authStore';
import { AuthShell, PasswordToggle } from '@/components/auth/AuthShell';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';

const schema = z.object({
  email: z.string().trim().min(1, 'Enter your email').email('Enter a valid email address'),
  password: z.string().min(1, 'Enter your password'),
  remember: z.boolean(),
});
type FormValues = z.infer<typeof schema>;

function ForgotPassword({ open, onClose, defaultEmail }: { open: boolean; onClose: () => void; defaultEmail: string }) {
  const [email, setEmail] = useState(defaultEmail);
  const [sending, setSending] = useState(false);
  return (
    <Modal open={open} onClose={onClose} title="Reset password" description="We’ll email you a link to choose a new password.">
      <form
        className="space-y-4"
        onSubmit={async (e) => {
          e.preventDefault();
          setSending(true);
          try {
            await authService.requestPasswordReset(email);
            onClose();
            toast.success(
              authService.sendsRealResetEmail
                ? 'If that email has an account, a reset link is on its way.'
                : 'If that email has an account, a reset link is on its way. (Demo — no email is sent.)',
            );
          } catch (err) {
            toast.error((err as Error).message);
          } finally {
            setSending(false);
          }
        }}
      >
        <Input label="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="email" />
        <Button type="submit" fullWidth loading={sending}>
          Send reset link
        </Button>
      </form>
    </Modal>
  );
}

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const user = useAuthStore((s) => s.user);
  const setSession = useAuthStore((s) => s.setSession);
  const [showPw, setShowPw] = useState(false);
  const [forgotOpen, setForgotOpen] = useState(false);
  const [guestLoading, setGuestLoading] = useState(false);

  const from = (location.state as { from?: Location } | null)?.from;
  const redirectTo = from ? `${from.pathname}${from.search ?? ''}` : '/';

  const {
    register,
    handleSubmit,
    getValues,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({ resolver: zodResolver(schema), defaultValues: { email: '', password: '', remember: true } });

  if (user) return <Redirect to={redirectTo} replace />;

  const onSubmit = async (values: FormValues) => {
    try {
      const { user, token } = await authService.login(values.email, values.password, values.remember);
      setSession(user, token, values.remember);
      toast.success(`Welcome back, ${user.name.split(' ')[0]}!`);
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError('password', { message: (err as Error).message });
    }
  };

  const onGuest = async () => {
    setGuestLoading(true);
    try {
      const { user, token } = await authService.guest();
      setSession(user, token, false);
      toast.success('Browsing as a guest');
      navigate(redirectTo, { replace: true });
    } catch (err) {
      toast.error((err as Error).message);
      setGuestLoading(false);
    }
  };

  return (
    <AuthShell title="Welcome back" subtitle="Log in to order your favourite treats.">
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
        <Input
          label="Email"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          leftIcon={<Mail className="h-4 w-4" />}
          error={errors.email?.message}
          {...register('email')}
        />
        <Input
          label="Password"
          type={showPw ? 'text' : 'password'}
          autoComplete="current-password"
          placeholder="••••••••"
          error={errors.password?.message}
          rightSlot={<PasswordToggle shown={showPw} onToggle={() => setShowPw((s) => !s)} />}
          {...register('password')}
        />
        <div className="flex items-center justify-between text-sm">
          <label className="flex cursor-pointer items-center gap-2">
            <input type="checkbox" className="h-4 w-4 rounded accent-caramel" {...register('remember')} />
            Remember me
          </label>
          <button type="button" onClick={() => setForgotOpen(true)} className="font-medium underline-offset-4 hover:underline">
            Forgot password?
          </button>
        </div>
        <Button type="submit" size="lg" fullWidth loading={isSubmitting}>
          Log in
        </Button>
      </form>

      <div className="my-6 flex items-center gap-3 text-sm text-muted">
        <span className="h-px flex-1 bg-line" /> or <span className="h-px flex-1 bg-line" />
      </div>
      <Button variant="secondary" size="lg" fullWidth onClick={onGuest} loading={guestLoading}>
        Continue as guest
      </Button>

      <p className="mt-8 text-center text-sm text-muted">
        New here?{' '}
        <Link to="/signup" state={location.state} className="font-semibold text-ink underline-offset-4 hover:underline">
          Create an account
        </Link>
      </p>

      <ForgotPassword open={forgotOpen} onClose={() => setForgotOpen(false)} defaultEmail={getValues('email')} key={String(forgotOpen)} />
    </AuthShell>
  );
}
