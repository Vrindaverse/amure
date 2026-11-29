import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import type { CartLine } from '../../types'

interface CartState {
  items: CartLine[]
  coupon: string | null
}

interface CartStore extends CartState {
  add(line: Omit<CartLine, 'key' | 'quantity'> & { quantity?: number }): void
  remove(key: string): void
  setQuantity(key: string, qty: number): void
  setCoupon(code: string | null): void
  clear(): void
}

function lineKey(line: Omit<CartLine, 'key' | 'quantity'>): string {
  return `${line.slug}|${line.size}|${line.colour}`
}

export const useCartStore = create<CartStore>()(
  persist(
    (set) => ({
      items: [],
      coupon: null,
      add: (line) => {
        const { quantity, ...rest } = line
        const requested = quantity ?? 1
        const amount = Number.isFinite(requested) && requested > 0 ? Math.max(1, Math.floor(requested)) : 1
        const key = lineKey(rest)

        set((state) => {
          const existing = state.items.find((item) => item.key === key)
          if (!existing) return { items: [...state.items, { ...rest, key, quantity: amount }] }
          return {
            items: state.items.map((item) =>
              item.key === key ? { ...item, ...rest, quantity: item.quantity + amount } : item,
            ),
          }
        })
      },
      remove: (key) => set((state) => ({ items: state.items.filter((item) => item.key !== key) })),
      setQuantity: (key, qty) => {
        const amount = Number.isFinite(qty) ? Math.floor(qty) : 0
        if (amount <= 0) {
          set((state) => ({ items: state.items.filter((item) => item.key !== key) }))
          return
        }
        set((state) => ({
          items: state.items.map((item) => (item.key === key ? { ...item, quantity: amount } : item)),
        }))
      },
      setCoupon: (code) => set({ coupon: code ? code.trim().toUpperCase() : null }),
      clear: () => set({ items: [], coupon: null }),
    }),
    {
      name: 'amure-cart',
      storage: createJSONStorage(() => localStorage),
    },
  ),
)

export function selectCartCount(state: CartState): number {
  return state.items.reduce((count, item) => count + item.quantity, 0)
}

export function selectCartSubtotal(state: CartState): number {
  return state.items.reduce((total, item) => total + item.price * item.quantity, 0)
}
