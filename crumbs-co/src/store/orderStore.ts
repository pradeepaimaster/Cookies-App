import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Address } from '@/types';
import { uid } from '@/lib/utils';

export interface SavedAddress extends Address {
  id: string;
}

/**
 * Checkout draft + saved addresses. Placed orders themselves live behind
 * orderService (the mock backend). No payment details are ever stored here.
 */
interface OrderState {
  savedAddresses: SavedAddress[];
  selectedAddressId: string | null;
  deliveryDate: string | null;
  deliverySlot: string | null;

  addAddress: (a: Address) => string;
  removeAddress: (id: string) => void;
  selectAddress: (id: string) => void;
  setDelivery: (date: string | null, slot: string | null) => void;
  resetDraft: () => void;
}

export const useOrderStore = create<OrderState>()(
  persist(
    (set) => ({
      savedAddresses: [],
      selectedAddressId: null,
      deliveryDate: null,
      deliverySlot: null,

      addAddress: (a) => {
        const id = uid('addr');
        set((s) => ({ savedAddresses: [...s.savedAddresses, { ...a, id }], selectedAddressId: id }));
        return id;
      },
      removeAddress: (id) =>
        set((s) => ({
          savedAddresses: s.savedAddresses.filter((a) => a.id !== id),
          selectedAddressId: s.selectedAddressId === id ? null : s.selectedAddressId,
        })),
      selectAddress: (id) => set({ selectedAddressId: id }),
      setDelivery: (deliveryDate, deliverySlot) => set({ deliveryDate, deliverySlot }),
      resetDraft: () => set({ deliveryDate: null, deliverySlot: null }),
    }),
    { name: 'crumbs.checkout' },
  ),
);

export const selectSelectedAddress = (s: OrderState) =>
  s.savedAddresses.find((a) => a.id === s.selectedAddressId) ?? null;
