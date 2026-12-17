import type { User } from '@/types';

export interface AuthResult {
  user: User;
  /** Empty: the Supabase client manages access tokens itself. Kept for API compatibility. */
  token: string;
}

/** Signup either signs the user in, or (when the project requires email confirmation) asks them to confirm first. */
export type SignupResult = (AuthResult & { needsEmailConfirmation?: false }) | { needsEmailConfirmation: true; email: string };

export interface SignupInput {
  name: string;
  email: string;
  phone?: string;
  password: string;
}

export interface StoredUser extends User {
  passwordHash: string;
}

/** What every auth backend (mock or Supabase) provides. */
export interface AuthApi {
  signup(input: SignupInput): Promise<SignupResult>;
  /** `remember` false → the session ends when the browser tab closes. */
  login(email: string, password: string, remember?: boolean): Promise<AuthResult>;
  guest(): Promise<AuthResult>;
  requestPasswordReset(email: string): Promise<void>;
  /** Sets a new password for the signed-in user (used by the reset-password link). */
  updatePassword(password: string): Promise<void>;
  logout(): Promise<void>;
  /** Calls back with the signed-in user (or null) whenever the server session changes. Returns an unsubscribe. */
  onUserChanged(cb: (user: User | null) => void): () => void;
  /** False for the mock, which only pretends to email a reset link. */
  sendsRealResetEmail: boolean;
}
