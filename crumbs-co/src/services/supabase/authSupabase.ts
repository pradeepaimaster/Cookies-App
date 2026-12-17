import { AuthError, type User as SupabaseUser } from '@supabase/supabase-js';
import type { User } from '@/types';
import { sb, setRememberSession } from '@/lib/supabase';
import type { AuthApi } from '../authTypes';

/** Turns Supabase Auth errors into messages a customer can act on. */
function friendly(err: unknown): Error {
  if (!(err instanceof AuthError)) return err instanceof Error ? err : new Error(String(err));
  switch (err.code) {
    case 'invalid_credentials':
      return new Error('Incorrect email or password.');
    case 'email_not_confirmed':
      return new Error('Please confirm your email first: open the link we sent you, then log in.');
    case 'user_already_exists':
    case 'email_exists':
      return new Error('An account with this email already exists. Try logging in.');
    case 'weak_password':
      return new Error('Choose a stronger password.');
    case 'over_request_rate_limit':
    case 'over_email_send_rate_limit':
      return new Error('Too many attempts. Wait a minute and try again.');
    case 'anonymous_provider_disabled':
      return new Error('Guest checkout isn’t enabled for this project yet.');
    case 'email_provider_disabled':
    case 'signup_disabled':
      return new Error('Email sign-up isn’t enabled for this project yet.');
    case 'same_password':
      return new Error('Choose a password different from your current one.');
    default:
      if (err.status === 0 || /fetch/i.test(err.message)) {
        return new Error('Can’t reach the server. Check your connection and try again.');
      }
      return new Error(err.message);
  }
}

/** Name and phone come from the signup metadata (also copied into public.profiles by a trigger). */
function toUser(u: SupabaseUser): User {
  if (u.is_anonymous) return { id: u.id, name: 'Guest', email: '', isGuest: true };
  const meta = u.user_metadata ?? {};
  return {
    id: u.id,
    name: (meta.name as string | undefined) || u.email?.split('@')[0] || 'Friend',
    email: u.email ?? '',
    phone: (meta.phone as string | undefined) || undefined,
  };
}

export const supabaseAuth: AuthApi = {
  async signup(input) {
    setRememberSession(true);
    const email = input.email.trim().toLowerCase();
    const { data, error } = await sb().auth.signUp({
      email,
      password: input.password,
      options: {
        data: { name: input.name.trim(), phone: input.phone?.trim() || null },
        emailRedirectTo: `${location.origin}/`,
      },
    });
    if (error) throw friendly(error);
    // With email confirmation on, an existing email comes back as a user with no identities.
    if (data.user && data.user.identities?.length === 0) {
      throw new Error('An account with this email already exists. Try logging in.');
    }
    if (!data.session || !data.user) return { needsEmailConfirmation: true, email };
    return { user: toUser(data.user), token: '' };
  },

  async login(email, password, remember = true) {
    setRememberSession(remember);
    const { data, error } = await sb().auth.signInWithPassword({ email: email.trim().toLowerCase(), password });
    if (error) throw friendly(error);
    return { user: toUser(data.user), token: '' };
  },

  async guest() {
    setRememberSession(false);
    const { data, error } = await sb().auth.signInAnonymously();
    if (error) throw friendly(error);
    return { user: toUser(data.user!), token: '' };
  },

  async requestPasswordReset(email) {
    const { error } = await sb().auth.resetPasswordForEmail(email.trim().toLowerCase(), {
      redirectTo: `${location.origin}/reset-password`,
    });
    if (error) throw friendly(error);
  },

  async updatePassword(password) {
    const { error } = await sb().auth.updateUser({ password });
    if (error) throw friendly(error);
  },

  async logout() {
    await sb().auth.signOut();
  },

  onUserChanged(cb) {
    // Don't call other Supabase methods inside this callback (it can deadlock); toUser doesn't.
    const { data } = sb().auth.onAuthStateChange((_event, session) => cb(session?.user ? toUser(session.user) : null));
    return () => data.subscription.unsubscribe();
  },

  sendsRealResetEmail: true,
};
