'use client'

import { useState } from 'react'
import Link from 'next/link'
import { PageIntro } from './PageIntro'
import { ResinArt } from '@/components/visuals/ResinArt'
import { useCartStore, selectCartSubtotal } from '@/lib/store/cart'
import { useHydrated } from '@/lib/hooks/useHydrated'
import { formatINR } from '@/lib/utils/format'
import { COUPON_CODE, discountFor, totalFor } from '@/lib/utils/pricing'

export function BagView() {
  const hydrated = useHydrated()
  const items = useCartStore((state) => state.items)
  const coupon = useCartStore((state) => state.coupon)
  const subtotal = useCartStore(selectCartSubtotal)
  const setQuantity = useCartStore((state) => state.setQuantity)
  const remove = useCartStore((state) => state.remove)
  const setCoupon = useCartStore((state) => state.setCoupon)
  const [code, setCode] = useState('')
  const [message, setMessage] = useState('')

  if (!hydrated) {
    return (
      <>
        <PageIntro title="Your bag" lede="The pieces you have chosen, held here until you are ready." />
        <section className="edge pb-28 pt-12">
          <div className="mx-auto max-w-[1400px] text-sm text-ink/55">Opening your bag…</div>
        </section>
      </>
    )
  }

  if (items.length === 0) {
    return (
      <>
        <PageIntro title="Your bag" lede="The pieces you have chosen, held here until you are ready." />
        <section className="edge pb-28 pt-12">
          <div className="mx-auto max-w-[1400px] border-y border-ink/15 py-20 text-center">
            <p className="display text-4xl">Nothing poured yet.</p>
            <p className="mx-auto mt-3 max-w-sm text-sm text-ink/60">
              Browse the collection and add a piece when one feels right.
            </p>
            <Link href="/shop" className="mt-7 inline-block rounded-full bg-ink px-6 py-3 text-sm text-paper">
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
      <PageIntro title="Your bag" lede="The pieces you have chosen, held here until you are ready." />

      <section className="edge pb-28 pt-12">
        <div className="mx-auto grid w-full max-w-[1400px] gap-12 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-20">
          <ul className="divide-y divide-ink/15 border-y border-ink/15">
            {items.map((item) => (
              <li key={item.key} className="flex gap-5 py-6">
                <ResinArt
                  seed={item.seed}
                  colour={item.colour}
                  className="h-28 w-28 shrink-0 rounded-2xl"
                  label={`${item.name} preview`}
                />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="display text-2xl leading-tight">{item.name}</p>
                      <p className="mt-1 text-sm capitalize text-ink/55">
                        {item.size} · {item.colour}
                      </p>
                    </div>
                    <p className="text-sm">{formatINR(item.price * item.quantity)}</p>
                  </div>
                  <div className="mt-4 flex items-center gap-3">
                    <div className="flex min-h-10 items-center rounded-full border border-ink/20">
                      <button
                        type="button"
                        onClick={() => setQuantity(item.key, item.quantity - 1)}
                        className="grid h-10 w-10 place-items-center"
                        aria-label={`Decrease quantity of ${item.name}`}
                      >
                        −
                      </button>
                      <span className="w-7 text-center text-sm tabular-nums">{item.quantity}</span>
                      <button
                        type="button"
                        onClick={() => setQuantity(item.key, item.quantity + 1)}
                        className="grid h-10 w-10 place-items-center"
                        aria-label={`Increase quantity of ${item.name}`}
                      >
                        +
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => remove(item.key)}
                      className="text-sm text-ink/55 underline underline-offset-4 hover:text-brooklyn"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              </li>
            ))}
          </ul>

          <aside className="lg:sticky lg:top-28 lg:self-start">
            <h2 className="display text-3xl">Summary</h2>
            <div className="mt-7 space-y-3 border-y border-ink/15 py-6 text-sm">
              <div className="flex justify-between">
                <span className="text-ink/60">Subtotal</span>
                <span className="tabular-nums">{formatINR(subtotal)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-ink/60">Discount</span>
                <span className="tabular-nums">{discount ? `−${formatINR(discount)}` : '—'}</span>
              </div>
              <div className="flex justify-between border-t border-ink/15 pt-4 text-base">
                <span>Total</span>
                <span className="tabular-nums">{formatINR(totalFor(subtotal, coupon))}</span>
              </div>
            </div>

            <form
              className="mt-6"
              onSubmit={(event) => {
                event.preventDefault()
                if (code.trim().toUpperCase() === COUPON_CODE) {
                  setCoupon(COUPON_CODE)
                  setMessage(`${COUPON_CODE} applied.`)
                } else {
                  setMessage(`Try ${COUPON_CODE} for this mock order.`)
                }
              }}
            >
              <label htmlFor="bag-coupon" className="text-sm text-ink/60">
                Coupon
              </label>
              <div className="mt-2 flex gap-2">
                <input
                  id="bag-coupon"
                  value={code}
                  onChange={(event) => setCode(event.target.value)}
                  placeholder={COUPON_CODE}
                  className="min-h-11 min-w-0 flex-1 rounded-full border border-ink/20 bg-transparent px-4 text-sm outline-none focus:border-brooklyn"
                />
                <button type="submit" className="min-h-11 rounded-full border border-ink px-5 text-sm">
                  Apply
                </button>
              </div>
              <p className="mt-2 min-h-5 text-sm text-ink/55" aria-live="polite">
                {message}
              </p>
            </form>

            <Link
              href="/checkout"
              className="mt-4 block rounded-full bg-ink px-6 py-4 text-center text-sm text-paper transition-colors hover:bg-brooklyn"
            >
              Continue to checkout
            </Link>
          </aside>
        </div>
      </section>
    </>
  )
}
