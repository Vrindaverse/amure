'use client'

import { useState } from 'react'
import Link from 'next/link'
import { PageIntro } from './PageIntro'
import { createOrder } from '@/lib/api/orders'
import { useCartStore, selectCartSubtotal } from '@/lib/store/cart'
import { useHydrated } from '@/lib/hooks/useHydrated'
import { formatINR } from '@/lib/utils/format'
import { discountFor, totalFor } from '@/lib/utils/pricing'
import { validateCheckout } from '@/lib/utils/validation'
import type { Order } from '@/types'

const emptyForm = { name: '', email: '', address: '', city: '', pincode: '' }

export function CheckoutView() {
  const hydrated = useHydrated()
  const items = useCartStore((state) => state.items)
  const coupon = useCartStore((state) => state.coupon)
  const subtotal = useCartStore(selectCartSubtotal)
  const clear = useCartStore((state) => state.clear)
  const [form, setForm] = useState(emptyForm)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [placed, setPlaced] = useState<Order | null>(null)
  const [busy, setBusy] = useState(false)

  const update = (field: keyof typeof emptyForm, value: string) => {
    setForm((current) => ({ ...current, [field]: value }))
    setErrors((current) => ({ ...current, [field]: '' }))
  }

  const placeOrder = async (event: React.FormEvent) => {
    event.preventDefault()
    const found = validateCheckout(form)
    if (Object.keys(found).length > 0) {
      setErrors(found)
      return
    }
    if (items.length === 0) return

    setBusy(true)
    const order = await createOrder({
      customer: form.name.trim(),
      email: form.email.trim(),
      items: items.map((item) => ({
        slug: item.slug,
        name: item.name,
        quantity: item.quantity,
        price: item.price,
        size: item.size,
        colour: item.colour,
        seed: item.seed,
      })),
      subtotal,
      discount: discountFor(subtotal, coupon),
      total: totalFor(subtotal, coupon),
      status: 'placed',
      address: form.address.trim(),
      city: form.city.trim(),
      pincode: form.pincode.trim(),
      delivery: 'Standard · 5–7 days',
      coupon: coupon ?? undefined,
    })
    clear()
    setPlaced(order)
    setBusy(false)
  }

  if (placed) {
    return (
      <>
        <PageIntro title="Order placed" lede={`Order ${placed.id} is now in the studio queue.`} />
        <section className="edge pb-28 pt-12">
          <div className="mx-auto max-w-2xl border-y border-ink/15 py-16">
            <p className="display text-4xl">Thank you, {placed.customer.split(' ')[0]}.</p>
            <p className="mt-4 text-sm leading-relaxed text-ink/65">
              This is a mock order, so no payment was taken. You can open its timeline any time from the tracking page.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href={`/track?order=${placed.id}`} className="rounded-full bg-ink px-6 py-3 text-sm text-paper">
                Track this order
              </Link>
              <Link href="/shop" className="rounded-full border border-ink/20 px-6 py-3 text-sm">
                Back to the collection
              </Link>
            </div>
          </div>
        </section>
      </>
    )
  }

  if (!hydrated || items.length === 0) {
    return (
      <>
        <PageIntro title="Checkout" lede="Address, delivery and a mock payment, kept deliberately simple." />
        <section className="edge pb-28 pt-12">
          <div className="mx-auto max-w-2xl border-y border-ink/15 py-16 text-center">
            <p className="display text-4xl">Your bag is empty.</p>
            <p className="mt-3 text-sm text-ink/60">Add a piece before placing an order.</p>
            <Link href="/shop" className="mt-6 inline-block rounded-full bg-ink px-6 py-3 text-sm text-paper">
              Browse the collection
            </Link>
          </div>
        </section>
      </>
    )
  }

  const discount = discountFor(subtotal, coupon)

  return (
    <>
      <PageIntro title="Checkout" lede="Address, delivery and a mock payment, kept deliberately simple." />

      <section className="edge pb-28 pt-12">
        <div className="mx-auto grid w-full max-w-[1400px] gap-12 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-20">
          <form onSubmit={placeOrder} noValidate className="space-y-8">
            <fieldset className="grid gap-5 sm:grid-cols-2">
              <legend className="display mb-5 text-3xl">Where should it go?</legend>
              <label className="text-sm">
                Full name
                <input
                  value={form.name}
                  onChange={(event) => update('name', event.target.value)}
                  className="mt-2 min-h-12 w-full rounded-2xl border border-ink/20 bg-transparent px-4 py-3 outline-none focus:border-brooklyn"
                  autoComplete="name"
                />
                {errors.name ? <span className="mt-1 block text-xs text-brooklyn">{errors.name}</span> : null}
              </label>
              <label className="text-sm">
                Email
                <input
                  type="email"
                  value={form.email}
                  onChange={(event) => update('email', event.target.value)}
                  className="mt-2 min-h-12 w-full rounded-2xl border border-ink/20 bg-transparent px-4 py-3 outline-none focus:border-brooklyn"
                  autoComplete="email"
                />
                {errors.email ? <span className="mt-1 block text-xs text-brooklyn">{errors.email}</span> : null}
              </label>
              <label className="text-sm sm:col-span-2">
                Street address
                <input
                  value={form.address}
                  onChange={(event) => update('address', event.target.value)}
                  className="mt-2 min-h-12 w-full rounded-2xl border border-ink/20 bg-transparent px-4 py-3 outline-none focus:border-brooklyn"
                  autoComplete="street-address"
                />
                {errors.address ? <span className="mt-1 block text-xs text-brooklyn">{errors.address}</span> : null}
              </label>
              <label className="text-sm">
                City
                <input
                  value={form.city}
                  onChange={(event) => update('city', event.target.value)}
                  className="mt-2 min-h-12 w-full rounded-2xl border border-ink/20 bg-transparent px-4 py-3 outline-none focus:border-brooklyn"
                  autoComplete="address-level2"
                />
                {errors.city ? <span className="mt-1 block text-xs text-brooklyn">{errors.city}</span> : null}
              </label>
              <label className="text-sm">
                Pincode
                <input
                  inputMode="numeric"
                  value={form.pincode}
                  onChange={(event) => update('pincode', event.target.value)}
                  className="mt-2 min-h-12 w-full rounded-2xl border border-ink/20 bg-transparent px-4 py-3 outline-none focus:border-brooklyn"
                  autoComplete="postal-code"
                />
                {errors.pincode ? <span className="mt-1 block text-xs text-brooklyn">{errors.pincode}</span> : null}
              </label>
            </fieldset>

            <div className="rounded-2xl border border-ink/15 px-5 py-4 text-sm text-ink/65">
              Delivery is standard, 5–7 days. This demo does not collect payment or real address data.
            </div>

            <button
              type="submit"
              disabled={busy}
              className="min-h-12 rounded-full bg-ink px-7 py-3 text-sm text-paper transition-colors hover:bg-brooklyn disabled:opacity-60"
            >
              {busy ? 'Placing order…' : 'Place mock order'}
            </button>
          </form>

          <aside className="lg:sticky lg:top-28 lg:self-start">
            <h2 className="display text-3xl">Your order</h2>
            <ul className="mt-6 space-y-3 border-y border-ink/15 py-6 text-sm">
              {items.map((item) => (
                <li key={item.key} className="flex justify-between gap-4">
                  <span className="text-ink/65">
                    {item.quantity} × {item.name}
                  </span>
                  <span className="whitespace-nowrap tabular-nums">{formatINR(item.price * item.quantity)}</span>
                </li>
              ))}
            </ul>
            <div className="mt-5 space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-ink/60">Subtotal</span>
                <span className="tabular-nums">{formatINR(subtotal)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-ink/60">Discount</span>
                <span className="tabular-nums">{discount ? `−${formatINR(discount)}` : '—'}</span>
              </div>
              <div className="flex justify-between border-t border-ink/15 pt-3 text-base">
                <span>Total</span>
                <span className="tabular-nums">{formatINR(totalFor(subtotal, coupon))}</span>
              </div>
            </div>
          </aside>
        </div>
      </section>
    </>
  )
}
