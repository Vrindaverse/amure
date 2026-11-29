'use client'

import { useEffect, useState } from 'react'
import { PageIntro } from './PageIntro'
import { getProducts, removeProduct, resetAdminEdits, restoreProduct, saveProduct } from '@/lib/api/products'
import { getOrders, setOrderStatus } from '@/lib/api/orders'
import { useAdminStore } from '@/lib/store/admin'
import { formatINR } from '@/lib/utils/format'
import type { Order, OrderStatus, Product } from '@/types'

interface Draft {
  name: string
  price: string
  badge: string
}

const statuses: OrderStatus[] = ['placed', 'paid', 'in production', 'shipped', 'delivered']

export function AdminView() {
  const [products, setProducts] = useState<Product[]>([])
  const [orders, setOrders] = useState<Order[]>([])
  const [drafts, setDrafts] = useState<Record<string, Draft>>({})
  const [message, setMessage] = useState('')
  const deletedSlugs = useAdminStore((state) => state.deletedSlugs)

  const refresh = async () => {
    const [nextProducts, nextOrders] = await Promise.all([getProducts(), getOrders()])
    setProducts(nextProducts)
    setOrders(nextOrders)
    setDrafts(
      Object.fromEntries(
        nextProducts.map((product) => [
          product.slug,
          { name: product.name, price: String(product.price), badge: product.badge ?? '' },
        ]),
      ),
    )
  }

  useEffect(() => {
    void Promise.resolve().then(refresh)
  }, [])

  const updateDraft = (slug: string, field: keyof Draft, value: string) => {
    setDrafts((current) => ({
      ...current,
      [slug]: { ...(current[slug] ?? { name: '', price: '0', badge: '' }), [field]: value },
    }))
  }

  const commit = async (product: Product) => {
    const draft = drafts[product.slug]
    if (!draft) return
    const price = Number.parseInt(draft.price, 10)
    if (!Number.isFinite(price) || price <= 0) {
      setMessage('Enter a price above zero.')
      return
    }
    await saveProduct({ ...product, name: draft.name.trim() || product.name, price, badge: draft.badge.trim() || undefined })
    setMessage(`${product.name} saved.`)
    await refresh()
  }

  const revenue = orders.reduce((sum, order) => sum + order.total, 0)

  return (
    <>
      <PageIntro
        title="Studio desk"
        lede="Mock catalogue and order controls. Edits stay in this browser session."
        note={`${products.length} products · ${orders.length} orders · ${formatINR(revenue)} in mock revenue`}
      />

      <section className="edge pb-28 pt-12">
        <div className="mx-auto w-full max-w-[1400px] space-y-16">
          <div className="flex flex-wrap items-center justify-between gap-4 border-y border-ink/15 py-5">
            <p className="text-sm text-ink/60" aria-live="polite">
              {message || 'Change a price or name, then save the product.'}
            </p>
            <button
              type="button"
              onClick={async () => {
                await resetAdminEdits()
                setMessage('Mock edits reset.')
                await refresh()
              }}
              className="min-h-11 rounded-full border border-ink/20 px-5 py-2 text-sm"
            >
              Reset edits
            </button>
          </div>

          <div>
            <h2 className="display text-4xl">Orders</h2>
            <div className="mt-7 overflow-x-auto border-y border-ink/15">
              <table className="w-full min-w-[760px] text-left text-sm">
                <thead>
                  <tr className="border-b border-ink/15 text-ink/55">
                    <th className="py-3 pr-4 font-normal">Order</th>
                    <th className="py-3 pr-4 font-normal">Customer</th>
                    <th className="py-3 pr-4 font-normal">Total</th>
                    <th className="py-3 pr-4 font-normal">Status</th>
                    <th className="py-3 font-normal">Placed</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map((order) => (
                    <tr key={order.id} className="border-b border-ink/10 last:border-0">
                      <td className="py-4 pr-4">{order.id}</td>
                      <td className="py-4 pr-4">{order.customer}</td>
                      <td className="py-4 pr-4 tabular-nums">{formatINR(order.total)}</td>
                      <td className="py-4 pr-4">
                        <select
                          value={order.status}
                          onChange={(event) => {
                            void setOrderStatus(order.id, event.target.value as OrderStatus).then(refresh)
                          }}
                          aria-label={`Status for ${order.id}`}
                          className="min-h-10 rounded-full border border-ink/20 bg-transparent px-3 text-sm capitalize"
                        >
                          {statuses.map((status) => (
                            <option key={status} value={status}>
                              {status}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="py-4 text-ink/60">
                        {new Date(order.placedAt).toLocaleDateString('en-IN', { dateStyle: 'medium' })}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div>
            <h2 className="display text-4xl">Products</h2>
            <div className="mt-7 overflow-x-auto border-y border-ink/15">
              <table className="w-full min-w-[820px] text-left text-sm">
                <thead>
                  <tr className="border-b border-ink/15 text-ink/55">
                    <th className="py-3 pr-4 font-normal">Piece</th>
                    <th className="py-3 pr-4 font-normal">Price</th>
                    <th className="py-3 pr-4 font-normal">Badge</th>
                    <th className="py-3 font-normal">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {products.map((product) => {
                    const draft = drafts[product.slug] ?? { name: product.name, price: String(product.price), badge: '' }
                    return (
                      <tr key={product.id} className="border-b border-ink/10 last:border-0">
                        <td className="py-3 pr-4">
                          <input
                            value={draft.name}
                            onChange={(event) => updateDraft(product.slug, 'name', event.target.value)}
                            aria-label={`Name for ${product.name}`}
                            className="min-h-10 w-full min-w-[220px] rounded-xl border border-transparent px-2 outline-none focus:border-brooklyn"
                          />
                        </td>
                        <td className="py-3 pr-4">
                          <input
                            inputMode="numeric"
                            value={draft.price}
                            onChange={(event) => updateDraft(product.slug, 'price', event.target.value)}
                            aria-label={`Price for ${product.name}`}
                            className="min-h-10 w-24 rounded-xl border border-transparent px-2 outline-none focus:border-brooklyn"
                          />
                        </td>
                        <td className="py-3 pr-4">
                          <input
                            value={draft.badge}
                            onChange={(event) => updateDraft(product.slug, 'badge', event.target.value)}
                            aria-label={`Badge for ${product.name}`}
                            className="min-h-10 w-32 rounded-xl border border-transparent px-2 outline-none focus:border-brooklyn"
                          />
                        </td>
                        <td className="py-3">
                          <div className="flex flex-wrap gap-2">
                            <button
                              type="button"
                              onClick={() => void commit(product)}
                              className="min-h-10 rounded-full bg-ink px-4 text-sm text-paper"
                            >
                              Save
                            </button>
                            <button
                              type="button"
                              onClick={async () => {
                                await removeProduct(product.slug)
                                setMessage(`${product.name} hidden from the shop.`)
                                await refresh()
                              }}
                              className="min-h-10 rounded-full border border-ink/20 px-4 text-sm"
                            >
                              Hide
                            </button>
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                  {deletedSlugs.map((slug) => (
                    <tr key={slug} className="border-b border-ink/10 last:border-0 text-ink/55">
                      <td className="py-4 pr-4" colSpan={3}>
                        {slug} · hidden
                      </td>
                      <td className="py-4">
                        <button
                          type="button"
                          onClick={async () => {
                            await restoreProduct(slug)
                            setMessage(`${slug} restored.`)
                            await refresh()
                          }}
                          className="min-h-10 rounded-full border border-ink/20 px-4 text-sm"
                        >
                          Restore
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
