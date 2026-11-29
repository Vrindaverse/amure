export type CategorySlug = 'coasters' | 'trays' | 'clocks' | 'jewellery' | 'keepsakes' | 'decor'

export type Colour = 'sage' | 'cookie' | 'hickory' | 'brooklyn'

export type OrderStatus = 'placed' | 'paid' | 'in production' | 'shipped' | 'delivered'

export interface Product {
  id: string
  slug: string
  name: string
  category: CategorySlug
  categoryLabel: string
  price: number
  colourways: Colour[]
  sizes: string[]
  description: string
  story: string
  rating: number
  reviewCount: number
  badge?: string
  featured: boolean
  seed: string
  dimensions: string
  care: string
}

export interface CategoryInfo {
  slug: CategorySlug
  label: string
  blurb: string
}

export interface Review {
  id: string
  productSlug: string
  author: string
  rating: number
  title: string
  body: string
  date: string
  sample: true
}

export interface CartLine {
  key: string
  slug: string
  name: string
  price: number
  quantity: number
  size: string
  colour: Colour
  seed: string
}

export interface OrderItem {
  slug: string
  name: string
  quantity: number
  price: number
  size: string
  colour: Colour
  seed: string
}

export interface Order {
  id: string
  customer: string
  email: string
  items: OrderItem[]
  subtotal: number
  discount: number
  total: number
  status: OrderStatus
  placedAt: string
  address: string
  city: string
  pincode: string
  delivery: string
  coupon?: string
}

export interface StudioOrderInput {
  shape: string
  size: string
  colours: Colour[]
  inclusions: string[]
  engraving: string
  price: number
  quantity: number
}
