import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'

interface WishlistState {
  slugs: string[]
}

interface WishlistStore extends WishlistState {
  toggle(slug: string): void
  add(slug: string): void
  remove(slug: string): void
  has(slug: string): boolean
}

export const useWishlistStore = create<WishlistStore>()(
  persist(
    (set, get) => ({
      slugs: [],
      toggle: (slug) =>
        set((state) => ({
          slugs: state.slugs.includes(slug)
            ? state.slugs.filter((entry) => entry !== slug)
            : [...state.slugs, slug],
        })),
      add: (slug) => set((state) => (state.slugs.includes(slug) ? state : { slugs: [...state.slugs, slug] })),
      remove: (slug) => set((state) => ({ slugs: state.slugs.filter((entry) => entry !== slug) })),
      has: (slug) => get().slugs.includes(slug),
    }),
    {
      name: 'amure-wishlist',
      storage: createJSONStorage(() => localStorage),
    },
  ),
)

export function selectWishlistHas(slug: string): (state: WishlistState) => boolean {
  return (state) => state.slugs.includes(slug)
}
