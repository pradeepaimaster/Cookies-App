import { createClient, type SupabaseClient } from '@supabase/supabase-js';

/**
 * Supabase setup. Only `src/services/*` imports this.
 *
 * With VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY set (in .env.local) the
 * services use Supabase; without them they keep using the localStorage mock.
 */
const url = import.meta.env.VITE_SUPABASE_URL;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabaseEnabled = Boolean(url && anonKey);

/**
 * "Remember me": the Supabase session goes to localStorage (survives closing
 * the browser) or sessionStorage (ends with the tab). Reads check both, and a
 * token refresh is written back to wherever the session already lives.
 */
let rememberNextSession = true;
export function setRememberSession(remember: boolean) {
  rememberNextSession = remember;
}

const rememberAwareStorage = {
  getItem: (key: string) => sessionStorage.getItem(key) ?? localStorage.getItem(key),
  setItem: (key: string, value: string) => {
    const inSession = sessionStorage.getItem(key) !== null;
    const useSession = inSession || !rememberNextSession;
    (useSession ? sessionStorage : localStorage).setItem(key, value);
    (useSession ? localStorage : sessionStorage).removeItem(key);
  },
  removeItem: (key: string) => {
    localStorage.removeItem(key);
    sessionStorage.removeItem(key);
  },
};

let client: SupabaseClient | null = null;

/** The Supabase client. Throws if Supabase isn't configured. */
export function sb(): SupabaseClient {
  if (client) return client;
  if (!supabaseEnabled) throw new Error('Supabase is not configured (see .env.example).');
  client = createClient(url!, anonKey!, {
    auth: { storage: rememberAwareStorage, persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
  });
  return client;
}
