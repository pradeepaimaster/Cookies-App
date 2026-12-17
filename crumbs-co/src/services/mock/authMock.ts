import type { User } from '@/types';
import { fakeDelay, uid } from '@/lib/utils';
import type { AuthApi, SignupInput, StoredUser } from '../authTypes';

/**
 * Mock auth, used when Supabase isn't configured. Users live in localStorage
 * under `crumbs.users`, with a SHA-256 hash of the password (never the plain password).
 */
const USERS_KEY = 'crumbs.users';

function readUsers(): StoredUser[] {
  try {
    return JSON.parse(localStorage.getItem(USERS_KEY) ?? '[]') as StoredUser[];
  } catch {
    return [];
  }
}

function writeUsers(users: StoredUser[]) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

async function hashPassword(password: string): Promise<string> {
  const data = new TextEncoder().encode(`crumbs:${password}`);
  if (globalThis.crypto?.subtle) {
    const buf = await crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(buf), (b) => b.toString(16).padStart(2, '0')).join('');
  }
  // Fallback for non-secure contexts (e.g. LAN IP): simple FNV-1a hash.
  let h = 0x811c9dc5;
  for (const b of data) h = Math.imul(h ^ b, 0x01000193) >>> 0;
  return h.toString(16);
}

function toPublic({ passwordHash: _ignored, ...user }: StoredUser): User {
  return user;
}

export const mockAuth: AuthApi = {
  async signup(input: SignupInput) {
    await fakeDelay();
    const email = input.email.trim().toLowerCase();
    const users = readUsers();
    if (users.some((u) => u.email === email)) {
      throw new Error('An account with this email already exists. Try logging in.');
    }
    const stored: StoredUser = {
      id: uid('usr'),
      name: input.name.trim(),
      email,
      phone: input.phone?.trim() || undefined,
      passwordHash: await hashPassword(input.password),
    };
    writeUsers([...users, stored]);
    return { user: toPublic(stored), token: '' };
  },

  async login(emailInput, password) {
    await fakeDelay();
    const email = emailInput.trim().toLowerCase();
    const user = readUsers().find((u) => u.email === email);
    if (!user || user.passwordHash !== (await hashPassword(password))) {
      throw new Error('Incorrect email or password.');
    }
    return { user: toPublic(user), token: '' };
  },

  async guest() {
    await fakeDelay(200, 400);
    return { user: { id: 'guest', name: 'Guest', email: 'guest@crumbs.co', isGuest: true }, token: '' };
  },

  async requestPasswordReset() {
    await fakeDelay();
  },

  async updatePassword() {
    throw new Error('Password reset isn’t available in the demo backend.');
  },

  async logout() {},

  // The mock has no server session to listen to; authStore's persisted user is the session.
  onUserChanged: () => () => {},

  sendsRealResetEmail: false,
};
