import type { User } from '@/types';

export interface AuthResult {
  user: User;
  /** Empty: the Firebase SDK manages ID tokens itself. Kept for API compatibility. */
  token: string;
}

export interface SignupInput {
  name: string;
  email: string;
  phone?: string;
  password: string;
}

export interface StoredUser extends User {
  passwordHash: string;
}

/** What every auth backend (mock or Firebase) provides. */
export interface AuthApi {
  signup(input: SignupInput): Promise<AuthResult>;
  /** `remember` false → the session ends when the browser tab closes. */
  login(email: string, password: string, remember?: boolean): Promise<AuthResult>;
  guest(): Promise<AuthResult>;
  requestPasswordReset(email: string): Promise<void>;
  logout(): Promise<void>;
  /** Calls back with the signed-in user (or null) whenever the server session changes. Returns an unsubscribe. */
  onUserChanged(cb: (user: User | null) => void): () => void;
  /** False for the mock, which only pretends to email a reset link. */
  sendsRealResetEmail: boolean;
}
