import { useAdminStore } from '../store/admin'
import { useOrdersStore } from '../store/orders'
import type { Order, OrderStatus } from '../../types'

function withAdminStatus(order: Order, statuses: Record<string, OrderStatus>): Order {
  const status = statuses[order.id]
  return status ? { ...order, status } : order
}

export async function getOrders(): Promise<Order[]> {
  const storedOrders = useOrdersStore.getState().orders
  const statuses = useAdminStore.getState().orderStatuses
  return storedOrders.map((order) => withAdminStatus(order, statuses))
}

export async function getOrder(id: string): Promise<Order | undefined> {
  const order = useOrdersStore.getState().getById(id)
  if (!order) return undefined
  return withAdminStatus(order, useAdminStore.getState().orderStatuses)
}

export async function createOrder(input: Omit<Order, 'id' | 'placedAt'>): Promise<Order> {
  const store = useOrdersStore.getState()
  const order: Order = { ...input, id: store.nextId(), placedAt: new Date().toISOString() }
  store.addOrder(order)
  return order
}

export async function setOrderStatus(id: string, status: OrderStatus): Promise<void> {
  useAdminStore.getState().setOrderStatus(id, status)
  useOrdersStore.getState().updateStatus(id, status)
}
