import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import { products as baseProducts } from '../../data/products'
import type { OrderStatus, Product } from '../../types'

interface AdminState {
  productOverrides: Record<string, Partial<Product>>
  deletedSlugs: string[]
  customProducts: Product[]
  orderStatuses: Record<string, OrderStatus>
}

interface AdminStore extends AdminState {
  upsertProduct(product: Product): void
  deleteProduct(slug: string): void
  restoreProduct(slug: string): void
  setOrderStatus(id: string, status: OrderStatus): void
  resetEdits(): void
}

const baseSlugs = new Set(baseProducts.map((product) => product.slug))

const initialState: AdminState = {
  productOverrides: {},
  deletedSlugs: [],
  customProducts: [],
  orderStatuses: {},
}

export const useAdminStore = create<AdminStore>()(
  persist(
    (set) => ({
      ...initialState,
      upsertProduct: (product) =>
        set((state) => {
          const deletedSlugs = state.deletedSlugs.filter((slug) => slug !== product.slug)
          if (baseSlugs.has(product.slug)) {
            return {
              productOverrides: { ...state.productOverrides, [product.slug]: product },
              deletedSlugs,
            }
          }
          return {
            customProducts: state.customProducts.some((entry) => entry.slug === product.slug)
              ? state.customProducts.map((entry) => (entry.slug === product.slug ? product : entry))
              : [...state.customProducts, product],
            deletedSlugs,
          }
        }),
      deleteProduct: (slug) =>
        set((state) => ({
          deletedSlugs: state.deletedSlugs.includes(slug) ? state.deletedSlugs : [...state.deletedSlugs, slug],
        })),
      restoreProduct: (slug) =>
        set((state) => ({ deletedSlugs: state.deletedSlugs.filter((entry) => entry !== slug) })),
      setOrderStatus: (id, status) =>
        set((state) => ({ orderStatuses: { ...state.orderStatuses, [id]: status } })),
      resetEdits: () => set({ ...initialState }),
    }),
    {
      name: 'amure-admin',
      storage: createJSONStorage(() => localStorage),
    },
  ),
)
