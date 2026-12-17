import type { User } from '@/types';
import { fakeDelay, uid } from '@/lib/utils';

/**
 * Mock auth. Users live in localStorage under `crumbs.users`, with a SHA-256
 * hash of the password (never the plain password).
 * Later: POST /auth/signup, POST /auth/login, GET /auth/me.
 */
const USERS_KEY = 'crumbs.users';

interface StoredUser extends User {
  passwordHash: string;
}

export interface AuthResult {
  user: User;
  token: string; // empty for now; a JWT later
}

export interface SignupInput {
  name: string;
  email: string;
  phone?: string;
  password: string;
}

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

export const authService = {
  async signup(input: SignupInput): Promise<AuthResult> {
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

  async login(emailInput: string, password: string): Promise<AuthResult> {
    await fakeDelay();
    const email = emailInput.trim().toLowerCase();
    const user = readUsers().find((u) => u.email === email);
    if (!user || user.passwordHash !== (await hashPassword(password))) {
      throw new Error('Incorrect email or password.');
    }
    return { user: toPublic(user), token: '' };
  },

  async guest(): Promise<AuthResult> {
    await fakeDelay(200, 400);
    return { user: { id: 'guest', name: 'Guest', email: 'guest@crumbs.co' }, token: '' };
  },

  async requestPasswordReset(_email: string): Promise<void> {
    await fakeDelay();
  },
};
