import { create } from 'zustand';

export interface Flight {
  id: number;
  src: string;
  from: { x: number; y: number; width: number; height: number };
  openDrawer: boolean;
}

interface FlyState {
  flights: Flight[];
  launch: (src: string, rect: DOMRect, openDrawer: boolean) => void;
  land: (id: number) => void;
}

let nextId = 1;

/** Product images currently flying towards the cart icon. */
export const useFlyStore = create<FlyState>()((set) => ({
  flights: [],
  launch: (src, rect, openDrawer) =>
    set((s) => ({
      flights: [...s.flights, { id: nextId++, src, openDrawer, from: { x: rect.left, y: rect.top, width: rect.width, height: rect.height } }],
    })),
  land: (id) => set((s) => ({ flights: s.flights.filter((f) => f.id !== id) })),
}));
