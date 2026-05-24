import { create } from 'zustand'
import { Cart } from '@/types'

interface CartStore {
  cart: Cart | null
  isOpen: boolean
  setCart: (cart: Cart | null) => void
  openCart: () => void
  closeCart: () => void
  toggleCart: () => void
  totalItems: number
}

export const useCartStore = create<CartStore>((set, get) => ({
  cart: null,
  isOpen: false,

  setCart: (cart) => set({ cart }),
  openCart: () => set({ isOpen: true }),
  closeCart: () => set({ isOpen: false }),
  toggleCart: () => set((state) => ({ isOpen: !state.isOpen })),

  get totalItems() {
    return get().cart?.total_items ?? 0
  },
}))
