import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface ThemeState {
  dark: boolean;
  toggle: () => void;
}

function apply(dark: boolean) {
  document.documentElement.classList.toggle('dark', dark);
}

export const useThemeStore = create<ThemeState>()(
  persist(
    (set, get) => ({
      dark: false,
      toggle: () => {
        const dark = !get().dark;
        apply(dark);
        set({ dark });
      },
    }),
    {
      name: 'crumbs.theme',
      onRehydrateStorage: () => (state) => apply(!!state?.dark),
    },
  ),
);

// Apply immediately on load (localStorage hydration is synchronous).
apply(useThemeStore.getState().dark);
