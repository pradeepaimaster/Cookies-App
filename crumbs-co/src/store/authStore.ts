import { create } from 'zustand';
import { createJSONStorage, persist, type StateStorage } from 'zustand/middleware';
import type { User } from '@/types';

interface AuthState {
  user: User | null;
  /** Empty for now — holds the JWT once a backend exists. */
  token: string;
  remember: boolean;
  setSession: (user: User, token: string, remember?: boolean) => void;
  logout: () => void;
}

const KEY = 'crumbs.auth';

/**
 * "Remember me" on  → localStorage (survives closing the browser).
 * "Remember me" off → sessionStorage (survives refresh, cleared when the tab closes).
 */
const rememberAwareStorage: StateStorage = {
  getItem: (name) => localStorage.getItem(name) ?? sessionStorage.getItem(name),
  setItem: (name, value) => {
    let remember = true;
    try {
      remember = JSON.parse(value)?.state?.remember !== false;
    } catch {
      /* keep default */
    }
    if (remember) {
      localStorage.setItem(name, value);
      sessionStorage.removeItem(name);
    } else {
      sessionStorage.setItem(name, value);
      localStorage.removeItem(name);
    }
  },
  removeItem: (name) => {
    localStorage.removeItem(name);
    sessionStorage.removeItem(name);
  },
};

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      token: '',
      remember: true,
      setSession: (user, token, remember = true) => set({ user, token, remember }),
      logout: () => set({ user: null, token: '', remember: true }),
    }),
    {
      name: KEY,
      storage: createJSONStorage(() => rememberAwareStorage),
      partialize: (s) => ({ user: s.user, token: s.token, remember: s.remember }),
    },
  ),
);
