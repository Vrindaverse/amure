'use client'

import { useEffect, useState } from 'react'
import dynamic from 'next/dynamic'
import Link from 'next/link'
import { AnimatePresence, motion } from 'framer-motion'
import { useCartStore, selectCartSubtotal } from '@/lib/store/cart'
import { useUIStore } from '@/lib/store/ui'
import { useHydrated } from '@/lib/hooks/useHydrated'
import { formatINR } from '@/lib/utils/format'
import { COUPON_CODE, discountFor, totalFor } from '@/lib/utils/pricing'

const ResinArt = dynamic(() => import('@/components/visuals/ResinArt').then((module) => module.ResinArt), {
  ssr: false,
  loading: () => <div className="h-24 w-24 shrink-0 rounded-lg bg-cookie/30" aria-hidden="true" />,
})

export function CartDrawer() {
  const hydrated = useHydrated()
  const cartOpen = useUIStore((state) => state.cartOpen)
  const closeCart = useUIStore((state) => state.closeCart)
  const items = useCartStore((state) => state.items)
  const coupon = useCartStore((state) => state.coupon)
  const subtotal = useCartStore(selectCartSubtotal)
  const setQuantity = useCartStore((state) => state.setQuantity)
  const remove = useCartStore((state) => state.remove)
  const setCoupon = useCartStore((state) => state.setCoupon)
  const [code, setCode] = useState('')
  const [message, setMessage] = useState('')

  useEffect(() => {
    if (!cartOpen) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') closeCart()
    }
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = previous
      window.removeEventListener('keydown', onKey)
    }
  }, [cartOpen, closeCart])

  const applyCoupon = (event: React.FormEvent) => {
    event.preventDefault()
    if (code.trim().toUpperCase() === COUPON_CODE) {
      setCoupon(COUPON_CODE)
      setMessage('10% off applied.')
    } else {
      setMessage('That code is not valid. Try AMURE10.')
    }
  }

  return (
    <AnimatePresence>
      {cartOpen && (
        <div className="fixed inset-0 z-[170]" role="dialog" aria-modal="true" aria-label="Shopping bag">
          <motion.button
            type="button"
            aria-label="Close cart"
            className="absolute inset-0 bg-ink/50 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeCart}
          />
          <motion.aside
            className="absolute inset-y-0 right-0 flex w-full max-w-md flex-col bg-paper shadow-2xl"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 300, damping: 34 }}
          >
            <div className="flex items-center justify-between border-b border-ink/10 px-6 py-5">
              <h2 className="display text-3xl">Your bag</h2>
              <button type="button" onClick={closeCart} className="pill hover:border-brooklyn" aria-label="Close bag">
                Close
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-5">
              {!hydrated || items.length === 0 ? (
                <div className="grid h-full place-items-center text-center">
                  <div>
                    <p className="display text-4xl">Nothing poured yet.</p>
                    <p className="mx-auto mt-3 max-w-xs text-sm text-ink/65">
                      Pieces you add will wait here. Browse the collection to find yours.
                    </p>
                    <Link href="/shop" onClick={closeCart} className="mt-6 inline-block rounded-full bg-ink px-6 py-3 text-sm text-paper">
                      Browse the shop
                    </Link>
                  </div>
                </div>
              ) : (
                <ul className="space-y-5">
                  {items.map((item) => (
                    <li key={item.key} className="flex gap-4 border-b border-ink/10 pb-5">
                      <ResinArt
                        seed={item.seed}
                        colour={item.colour}
                        className="h-24 w-24 shrink-0 rounded-lg object-cover"
                        label={`${item.name} preview`}
                      />
                      <div className="min-w-0 flex-1">
                        <p className="display text-xl leading-tight">{item.name}</p>
                        <p className="mt-1 text-xs uppercase tracking-wider text-ink/55">
                          {item.size} · {item.colour}
                        </p>
                        <div className="mt-3 flex items-center gap-3">
                          <button
                            type="button"
                            onClick={() => setQuantity(item.key, item.quantity - 1)}
                            className="grid h-8 w-8 place-items-center rounded-full border border-ink/20"
                            aria-label={`Decrease quantity of ${item.name}`}
                          >
                            −
                          </button>
                          <span className="w-6 text-center text-sm">{item.quantity}</span>
                          <button
                            type="button"
                            onClick={() => setQuantity(item.key, item.quantity + 1)}
                            className="grid h-8 w-8 place-items-center rounded-full border border-ink/20"
                            aria-label={`Increase quantity of ${item.name}`}
                          >
                            +
                          </button>
                          <button
                            type="button"
                            onClick={() => remove(item.key)}
                            className="ml-auto text-xs underline decoration-ink/30 underline-offset-4"
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                      <p className="text-sm font-medium">{formatINR(item.price * item.quantity)}</p>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {hydrated && items.length > 0 && (
              <div className="border-t border-ink/10 px-6 py-5">
                <form onSubmit={applyCoupon} className="flex gap-2">
                  <label htmlFor="drawer-coupon" className="sr-only">
                    Coupon code
                  </label>
                  <input
                    id="drawer-coupon"
                    value={code}
                    onChange={(event) => setCode(event.target.value)}
                    placeholder="Coupon code"
                    className="min-w-0 flex-1 rounded-full border border-ink/20 bg-transparent px-4 py-2 text-sm"
                  />
                  <button type="submit" className="rounded-full bg-sage px-5 py-2 text-sm on-accent">
                    Apply
                  </button>
                </form>
                {message && <p className="mt-2 text-xs text-brooklyn">{message}</p>}
                <dl className="mt-5 space-y-1 text-sm">
                  <div className="flex justify-between">
                    <dt className="text-ink/60">Subtotal</dt>
                    <dd>{formatINR(subtotal)}</dd>
                  </div>
                  {discountFor(subtotal, coupon) > 0 && (
                    <div className="flex justify-between text-brooklyn">
                      <dt>Discount</dt>
                      <dd>−{formatINR(discountFor(subtotal, coupon))}</dd>
                    </div>
                  )}
                  <div className="flex justify-between border-t border-ink/10 pt-2 text-base font-medium">
                    <dt>Total</dt>
                    <dd>{formatINR(totalFor(subtotal, coupon))}</dd>
                  </div>
                </dl>
                <Link
                  href="/checkout"
                  onClick={closeCart}
                  className="mt-5 block rounded-full bg-ink px-6 py-3 text-center text-sm text-paper transition-transform hover:scale-[1.02]"
                >
                  Continue to checkout
                </Link>
                <Link href="/cart" onClick={closeCart} className="mt-3 block text-center text-xs underline underline-offset-4">
                  View full bag
                </Link>
              </div>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  )
}
