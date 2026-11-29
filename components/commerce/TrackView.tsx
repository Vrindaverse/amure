'use client'

import { useEffect, useState } from 'react'
import { PageIntro } from './PageIntro'
import { getOrder, getOrders } from '@/lib/api/orders'
import { formatINR } from '@/lib/utils/format'
import type { Order, OrderStatus } from '@/types'

const steps: OrderStatus[] = ['placed', 'paid', 'in production', 'shipped', 'delivered']

export function TrackView({ initialOrderId = '' }: { initialOrderId?: string }) {
  const [orderId, setOrderId] = useState(initialOrderId)
  const [order, setOrder] = useState<Order | null>(null)
  const [samples, setSamples] = useState<Order[]>([])
  const [searched, setSearched] = useState(false)

  useEffect(() => {
    let active = true
    void getOrders().then((nextOrders) => {
      if (active) setSamples(nextOrders.slice(0, 4))
    })
    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    if (!initialOrderId) return
    void Promise.resolve().then(() => setOrderId(initialOrderId))
    let active = true
    void getOrder(initialOrderId).then((found) => {
      if (!active) return
      setOrder(found ?? null)
      setSearched(true)
    })
    return () => {
      active = false
    }
  }, [initialOrderId])

  const findOrder = (event: React.FormEvent) => {
    event.preventDefault()
    const id = orderId.trim().toUpperCase()
    void getOrder(id).then((found) => {
      setOrder(found ?? null)
      setSearched(true)
    })
  }

  const activeStep = order ? steps.indexOf(order.status) : -1

  return (
    <>
      <PageIntro
        title="Track an order"
        lede="Enter a mock order number to see where it sits in the studio."
        note="Sample orders are preloaded: AM-2601 through AM-2605"
      />

      <section className="edge pb-28 pt-12">
        <div className="mx-auto max-w-[1400px]">
          <form onSubmit={findOrder} className="flex flex-col gap-3 border-y border-ink/15 py-8 sm:flex-row">
            <label htmlFor="order-id" className="sr-only">
              Order number
            </label>
            <input
              id="order-id"
              value={orderId}
              onChange={(event) => setOrderId(event.target.value)}
              placeholder="AM-2601"
              className="min-h-12 w-full rounded-full border border-ink/20 bg-transparent px-5 text-sm outline-none focus:border-brooklyn sm:max-w-sm"
            />
            <button type="submit" className="min-h-12 rounded-full bg-ink px-7 text-sm text-paper">
              Find order
            </button>
          </form>

          {!searched ? (
            <div className="mt-10 flex flex-wrap gap-2">
              {samples.map((entry) => (
                <button
                  key={entry.id}
                  type="button"
                  onClick={() => {
                    setOrderId(entry.id)
                    setOrder(entry)
                    setSearched(true)
                  }}
                  className="rounded-full border border-ink/20 px-4 py-2 text-sm hover:border-brooklyn"
                >
                  {entry.id}
                </button>
              ))}
            </div>
          ) : null}

          {searched && !order ? (
            <div className="mt-12 border-y border-ink/15 py-16 text-center">
              <p className="display text-4xl">No order found.</p>
              <p className="mt-3 text-sm text-ink/60">Check the number and try again. Sample orders start with AM-26.</p>
            </div>
          ) : null}

          {order ? (
            <div className="mt-12 grid gap-12 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-20">
              <div>
                <div className="flex flex-wrap items-end justify-between gap-4">
                  <div>
                    <p className="text-sm text-ink/55">Order {order.id}</p>
                    <h2 className="display mt-2 text-4xl md:text-5xl">{order.customer}</h2>
                  </div>
                  <p className="text-sm">{formatINR(order.total)}</p>
                </div>
                <p className="mt-3 text-sm text-ink/60">
                  Placed {new Date(order.placedAt).toLocaleDateString('en-IN', { dateStyle: 'long' })} ·{' '}
                  {order.delivery}
                </p>

                <ol className="mt-12 space-y-0 border-l border-ink/20">
                  {steps.map((step, index) => (
                    <li key={step} className="relative py-4 pl-7">
                      <span
                        className={`absolute -left-[5px] top-6 h-[9px] w-[9px] rounded-full ${
                          index <= activeStep ? 'bg-brooklyn' : 'bg-ink/20'
                        }`}
                        aria-hidden="true"
                      />
                      <p className={index <= activeStep ? 'text-ink' : 'text-ink/45'}>{step}</p>
                    </li>
                  ))}
                </ol>
              </div>

              <aside className="lg:sticky lg:top-28 lg:self-start">
                <h3 className="display text-3xl">In this order</h3>
                <ul className="mt-6 space-y-3 border-y border-ink/15 py-6 text-sm">
                  {order.items.map((item) => (
                    <li key={`${item.slug}-${item.size}-${item.colour}`} className="flex justify-between gap-4">
                      <span className="text-ink/65">
                        {item.quantity} × {item.name}
                      </span>
                      <span className="whitespace-nowrap tabular-nums">{formatINR(item.price * item.quantity)}</span>
                    </li>
                  ))}
                </ul>
                <p className="mt-5 text-sm leading-relaxed text-ink/60">
                  {order.address}, {order.city} {order.pincode}
                </p>
              </aside>
            </div>
          ) : null}
        </div>
      </section>
    </>
  )
}
