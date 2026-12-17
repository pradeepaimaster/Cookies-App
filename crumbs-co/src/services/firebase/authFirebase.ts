import {
  browserLocalPersistence,
  browserSessionPersistence,
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendPasswordResetEmail,
  setPersistence,
  signInAnonymously,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
  type User as FirebaseUser,
} from 'firebase/auth';
import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore';
import { FirebaseError } from 'firebase/app';
import type { User } from '@/types';
import { fb } from '@/lib/firebase';
import type { AuthApi } from '../authTypes';

/** Turns Firebase error codes into messages a customer can act on. */
function friendly(err: unknown): Error {
  if (!(err instanceof FirebaseError)) return err instanceof Error ? err : new Error(String(err));
  switch (err.code) {
    case 'auth/email-already-in-use':
      return new Error('An account with this email already exists. Try logging in.');
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
    case 'auth/invalid-email':
      return new Error('Incorrect email or password.');
    case 'auth/weak-password':
      return new Error('Choose a stronger password (at least 6 characters).');
    case 'auth/too-many-requests':
      return new Error('Too many attempts. Wait a minute and try again.');
    case 'auth/network-request-failed':
      return new Error('Can’t reach the server. Check your connection and try again.');
    case 'auth/operation-not-allowed':
    case 'auth/admin-restricted-operation':
      return new Error('This sign-in method isn’t enabled for the project yet.');
    default:
      return new Error(err.message.replace(/^Firebase: /, ''));
  }
}

function toUser(u: FirebaseUser, extra: Partial<User> = {}): User {
  if (u.isAnonymous) return { id: u.uid, name: 'Guest', email: '', isGuest: true };
  return {
    id: u.uid,
    name: extra.name ?? u.displayName ?? u.email?.split('@')[0] ?? 'Friend',
    email: u.email ?? '',
    phone: extra.phone,
  };
}

/** Reads name/phone from users/{uid}. Gives up after 3 s so sign-in never waits on Firestore. */
async function loadProfile(u: FirebaseUser): Promise<Partial<User>> {
  if (u.isAnonymous) return {};
  try {
    const timeout = new Promise<never>((_, reject) => setTimeout(() => reject(new Error('timeout')), 3000));
    const snap = await Promise.race([getDoc(doc(fb().db, 'users', u.uid)), timeout]);
    const d = snap.data();
    return d ? { name: d.name as string, phone: (d.phone as string | undefined) || undefined } : {};
  } catch {
    return {};
  }
}

/**
 * True while signup runs. onAuthStateChanged fires as soon as the account is
 * created, before the display name and profile doc exist, so the listener
 * waits for signup to hand over the complete user instead.
 */
let signingUp = false;

export const firebaseAuth: AuthApi = {
  async signup(input) {
    const { auth, db } = fb();
    signingUp = true;
    try {
      await setPersistence(auth, browserLocalPersistence);
      const email = input.email.trim().toLowerCase();
      const name = input.name.trim();
      const phone = input.phone?.trim() || undefined;
      const cred = await createUserWithEmailAndPassword(auth, email, input.password);
      await updateProfile(cred.user, { displayName: name });
      // Not awaited: Firestore queues the write and syncs it when it can, so a
      // slow or unreachable Firestore never blocks signup.
      setDoc(doc(db, 'users', cred.user.uid), {
        name,
        email,
        ...(phone ? { phone } : {}),
        role: 'customer',
        createdAt: serverTimestamp(),
      }).catch((err) => console.warn('Could not create the user profile document', err));
      return { user: toUser(cred.user, { name, phone }), token: '' };
    } catch (err) {
      throw friendly(err);
    } finally {
      signingUp = false;
    }
  },

  async login(email, password, remember = true) {
    const { auth } = fb();
    try {
      await setPersistence(auth, remember ? browserLocalPersistence : browserSessionPersistence);
      const cred = await signInWithEmailAndPassword(auth, email.trim().toLowerCase(), password);
      return { user: toUser(cred.user, await loadProfile(cred.user)), token: '' };
    } catch (err) {
      throw friendly(err);
    }
  },

  async guest() {
    const { auth } = fb();
    try {
      await setPersistence(auth, browserSessionPersistence);
      const cred = await signInAnonymously(auth);
      return { user: toUser(cred.user), token: '' };
    } catch (err) {
      throw friendly(err);
    }
  },

  async requestPasswordReset(email) {
    try {
      await sendPasswordResetEmail(fb().auth, email.trim().toLowerCase());
    } catch (err) {
      // Don't reveal whether an account exists for this email.
      if (err instanceof FirebaseError && (err.code === 'auth/user-not-found' || err.code === 'auth/invalid-email')) return;
      throw friendly(err);
    }
  },

  async logout() {
    await signOut(fb().auth);
  },

  onUserChanged(cb) {
    return onAuthStateChanged(fb().auth, async (u) => {
      if (signingUp) return;
      if (!u) return cb(null);
      const user = toUser(u, await loadProfile(u));
      if (!signingUp) cb(user);
    });
  },

  sendsRealResetEmail: true,
};
