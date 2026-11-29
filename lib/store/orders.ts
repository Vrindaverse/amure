import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import { orders as seedOrders } from '../../data/orders'
import type { Order, OrderStatus } from '../../types'

interface OrderStore {
  orders: Order[]
  addOrder(order: Order): void
  updateStatus(id: string, status: OrderStatus): void
  getById(id: string): Order | undefined
  nextId(): string
}

function resolveNextId(orders: Order[]): string {
  const highest = orders.reduce((max, order) => {
    const valueText = /^AM-(\d+)$/.exec(order.id)?.[1]
    if (!valueText) return max
    const value = Number.parseInt(valueText, 10)
    return Number.isFinite(value) && value > max ? value : max
  }, 2615)
  return `AM-${String(highest + 1).padStart(4, '0')}`
}

export const useOrdersStore = create<OrderStore>()(
  persist(
    (set, get) => ({
      orders: [...seedOrders],
      addOrder: (order) =>
        set((state) => ({
          orders: state.orders.some((entry) => entry.id === order.id)
            ? state.orders.map((entry) => (entry.id === order.id ? order : entry))
            : [...state.orders, order],
        })),
      updateStatus: (id, status) =>
        set((state) => ({
          orders: state.orders.map((order) => (order.id === id ? { ...order, status } : order)),
        })),
      getById: (id) => get().orders.find((order) => order.id === id),
      nextId: () => resolveNextId(get().orders),
    }),
    {
      name: 'amure-orders',
      storage: createJSONStorage(() => localStorage),
    },
  ),
)
