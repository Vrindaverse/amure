import { categories, products as baseProducts } from '../../data/products'
import { reviews } from '../../data/reviews'
import { useAdminStore } from '../store/admin'
import { useOrdersStore } from '../store/orders'
import type { CategoryInfo, CategorySlug, Order, OrderStatus, Product, Review } from '../../types'

function mergeProduct(base: Product, override?: Partial<Product>): Product {
  return override ? { ...base, ...override } : base
}

function withAdminStatus(order: Order, statuses: Record<string, OrderStatus>): Order {
  const status = statuses[order.id]
  return status ? { ...order, status } : order
}

export async function getProducts(): Promise<Product[]> {
  const { productOverrides, customProducts, deletedSlugs } = useAdminStore.getState()
  const deleted = new Set(deletedSlugs)

  const mergedBase = baseProducts
    .filter((product) => !deleted.has(product.slug))
    .map((product) => mergeProduct(product, productOverrides[product.slug]))

  return [...customProducts.filter((product) => !deleted.has(product.slug)), ...mergedBase]
}

export async function getProduct(slug: string): Promise<Product | undefined> {
  const { productOverrides, customProducts, deletedSlugs } = useAdminStore.getState()
  if (deletedSlugs.includes(slug)) return undefined

  const custom = customProducts.find((product) => product.slug === slug)
  if (custom) return custom

  const base = baseProducts.find((product) => product.slug === slug)
  return base ? mergeProduct(base, productOverrides[slug]) : undefined
}

export async function getFeaturedProducts(): Promise<Product[]> {
  const products = await getProducts()
  return products.filter((product) => product.featured)
}

export async function getProductsByCategory(category: CategorySlug): Promise<Product[]> {
  const products = await getProducts()
  return products.filter((product) => product.category === category)
}

export async function getCategories(): Promise<CategoryInfo[]> {
  return [...categories]
}

export async function getReviews(productSlug?: string): Promise<Review[]> {
  return productSlug ? reviews.filter((review) => review.productSlug === productSlug) : [...reviews]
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

export async function saveProduct(product: Product): Promise<void> {
  useAdminStore.getState().upsertProduct(product)
}

export async function removeProduct(slug: string): Promise<void> {
  useAdminStore.getState().deleteProduct(slug)
}

export async function restoreProduct(slug: string): Promise<void> {
  useAdminStore.getState().restoreProduct(slug)
}

export async function resetAdminEdits(): Promise<void> {
  useAdminStore.getState().resetEdits()
}
