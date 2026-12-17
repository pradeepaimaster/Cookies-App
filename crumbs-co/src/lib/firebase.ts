import { initializeApp, type FirebaseApp } from 'firebase/app';
import { connectAuthEmulator, getAuth, type Auth } from 'firebase/auth';
import { connectFirestoreEmulator, getFirestore, type Firestore } from 'firebase/firestore';
import { connectFunctionsEmulator, getFunctions, type Functions } from 'firebase/functions';

/**
 * Firebase setup. Only `src/services/*` imports this.
 *
 * - VITE_USE_FIREBASE_EMULATORS=true → local emulators with the demo project
 *   `demo-crumbs` (no real project or keys needed).
 * - VITE_FIREBASE_API_KEY + VITE_FIREBASE_PROJECT_ID set → that real project.
 * - Neither → `firebaseEnabled` is false and the services keep using the
 *   localStorage mock backend.
 */
const env = import.meta.env;

export const usingEmulators = env.VITE_USE_FIREBASE_EMULATORS === 'true';
export const firebaseEnabled = usingEmulators || Boolean(env.VITE_FIREBASE_API_KEY && env.VITE_FIREBASE_PROJECT_ID);

/**
 * How orders are created:
 * - 'function' (default): the placeOrder Cloud Function prices and writes them (Blaze plan).
 * - 'client': the browser writes them directly; for the free Spark plan, which has no
 *   Cloud Functions. Prices aren't verified by a server in this mode: learning/testing only.
 */
export const ordersMode: 'function' | 'client' = env.VITE_ORDERS_MODE === 'client' ? 'client' : 'function';

/** Must match the region in functions/src/index.ts. Mumbai, close to Indian customers. */
export const FUNCTIONS_REGION = env.VITE_FIREBASE_FUNCTIONS_REGION || 'asia-south1';

interface FirebaseHandles {
  app: FirebaseApp;
  auth: Auth;
  db: Firestore;
  functions: Functions;
}

let handles: FirebaseHandles | null = null;

/** Lazily initialises Firebase. Throws if Firebase isn't configured. */
export function fb(): FirebaseHandles {
  if (handles) return handles;
  if (!firebaseEnabled) throw new Error('Firebase is not configured (see .env.example).');

  const app = initializeApp(
    // Emulators always use the demo project, even if .env.local has a real config.
    usingEmulators
      ? { apiKey: 'demo-key', projectId: 'demo-crumbs', authDomain: 'demo-crumbs.firebaseapp.com' }
      : {
          apiKey: env.VITE_FIREBASE_API_KEY,
          authDomain: env.VITE_FIREBASE_AUTH_DOMAIN,
          projectId: env.VITE_FIREBASE_PROJECT_ID,
          storageBucket: env.VITE_FIREBASE_STORAGE_BUCKET,
          messagingSenderId: env.VITE_FIREBASE_MESSAGING_SENDER_ID,
          appId: env.VITE_FIREBASE_APP_ID,
        },
  );
  const auth = getAuth(app);
  const db = getFirestore(app);
  const functions = getFunctions(app, FUNCTIONS_REGION);

  if (usingEmulators) {
    const host = location.hostname || '127.0.0.1';
    connectAuthEmulator(auth, `http://${host}:9099`, { disableWarnings: true });
    connectFirestoreEmulator(db, host, 8080);
    connectFunctionsEmulator(functions, host, 5001);
  }

  handles = { app, auth, db, functions };
  return handles;
}
