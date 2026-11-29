import { categories, products as baseProducts } from '../../data/products'
import { useAdminStore } from '../store/admin'
import type { CategoryInfo, CategorySlug, Product } from '../../types'

function mergeProduct(base: Product, override?: Partial<Product>): Product {
  return override ? { ...base, ...override } : base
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
