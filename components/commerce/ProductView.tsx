'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { PageIntro } from './PageIntro'
import { ResinArt } from '@/components/visuals/ResinArt'
import { getProduct } from '@/lib/api/products'
import { getReviews } from '@/lib/api/reviews'
import { useCartStore } from '@/lib/store/cart'
import { useUIStore } from '@/lib/store/ui'
import { useWishlistStore, selectWishlistHas } from '@/lib/store/wishlist'
import { formatINR } from '@/lib/utils/format'
import type { Colour, Product, Review } from '@/types'

export function ProductView({ slug }: { slug: string }) {
  const [product, setProduct] = useState<Product | null>(null)
  const [reviews, setReviews] = useState<Review[]>([])
  const [size, setSize] = useState('')
  const [colour, setColour] = useState<Colour>('cookie')
  const [quantity, setQuantity] = useState(1)
  const [message, setMessage] = useState('')
  const add = useCartStore((state) => state.add)
  const openCart = useUIStore((state) => state.openCart)
  const saved = useWishlistStore(selectWishlistHas(slug))
  const toggleSaved = useWishlistStore((state) => state.toggle)

  useEffect(() => {
    let active = true
    void Promise.all([getProduct(slug), getReviews(slug)]).then(([nextProduct, nextReviews]) => {
      if (!active) return
      setProduct(nextProduct ?? null)
      setReviews(nextReviews)
      if (nextProduct) {
        setSize(nextProduct.sizes[0] ?? 'Standard')
        setColour(nextProduct.colourways[0] ?? 'cookie')
      }
    })
    return () => {
      active = false
    }
  }, [slug])

  if (!product) {
    return (
      <section className="edge grid min-h-[70vh] place-items-center pt-28">
        <div className="text-center">
          <p className="display text-4xl">This piece is not in the catalogue.</p>
          <Link href="/shop" className="mt-6 inline-block rounded-full bg-ink px-6 py-3 text-sm text-paper">
            Back to the collection
          </Link>
        </div>
      </section>
    )
  }

  return (
    <>
      <PageIntro
        title={product.name}
        lede={product.description}
        note={`${product.categoryLabel} · ${product.rating} from ${product.reviewCount} reviews`}
      />

      <section className="edge pb-28 pt-12">
        <div className="mx-auto grid w-full max-w-[1400px] gap-12 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:gap-20">
          <div className="resin-surface overflow-hidden rounded-[2.5rem] shadow-resin">
            <ResinArt
              seed={product.seed}
              colour={colour}
              detailed
              className="aspect-square w-full"
              label={`${product.name} surface`}
            />
          </div>

          <div className="lg:pt-4">
            <div className="flex items-end justify-between gap-6">
              <p className="display text-4xl md:text-5xl">{formatINR(product.price)}</p>
              {product.badge ? <span className="text-sm text-ink/55">{product.badge}</span> : null}
            </div>

            <div className="mt-10 space-y-9">
              <div>
                <p className="text-sm text-ink/55">Size</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {product.sizes.map((option) => (
                    <button
                      key={option}
                      type="button"
                      onClick={() => setSize(option)}
                      aria-pressed={size === option}
                      className={`min-h-11 rounded-full border px-4 py-2 text-sm transition-colors ${
                        size === option ? 'border-ink bg-ink text-paper' : 'border-ink/20 hover:border-brooklyn'
                      }`}
                    >
                      {option}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-sm text-ink/55">Colourway</p>
                <div className="mt-3 flex flex-wrap gap-3">
                  {product.colourways.map((option) => (
                    <button
                      key={option}
                      type="button"
                      onClick={() => setColour(option)}
                      aria-pressed={colour === option}
                      className={`min-h-11 rounded-full border px-4 py-2 text-sm capitalize transition-colors ${
                        colour === option ? 'border-ink bg-ink text-paper' : 'border-ink/20 hover:border-brooklyn'
                      }`}
                    >
                      {option}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <div className="flex min-h-11 items-center rounded-full border border-ink/20">
                  <button
                    type="button"
                    onClick={() => setQuantity((value) => Math.max(1, value - 1))}
                    className="grid h-11 w-11 place-items-center"
                    aria-label="Decrease quantity"
                  >
                    −
                  </button>
                  <span className="w-8 text-center text-sm tabular-nums" aria-live="polite">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQuantity((value) => Math.min(9, value + 1))}
                    className="grid h-11 w-11 place-items-center"
                    aria-label="Increase quantity"
                  >
                    +
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    add({
                      slug: product.slug,
                      name: product.name,
                      price: product.price,
                      quantity,
                      size,
                      colour,
                      seed: product.seed,
                    })
                    setMessage('Added to your bag.')
                    openCart()
                  }}
                  className="min-h-11 rounded-full bg-ink px-7 py-3 text-sm text-paper transition-colors hover:bg-brooklyn"
                >
                  Add to bag
                </button>
                <button
                  type="button"
                  onClick={() => toggleSaved(product.slug)}
                  aria-pressed={saved}
                  className="min-h-11 rounded-full border border-ink/20 px-5 py-3 text-sm transition-colors hover:border-brooklyn"
                >
                  {saved ? 'Saved' : 'Save for later'}
                </button>
              </div>
              <p className="min-h-5 text-sm text-ink/55" aria-live="polite">
                {message}
              </p>
            </div>

            <div className="mt-12 space-y-5 border-t border-ink/15 pt-8 text-sm leading-relaxed text-ink/70">
              <p>{product.story}</p>
              <p>
                <span className="text-ink">Dimensions:</span> {product.dimensions}
              </p>
              <p>
                <span className="text-ink">Care:</span> {product.care}
              </p>
            </div>
          </div>
        </div>

        <div className="mx-auto mt-24 w-full max-w-[1400px] border-t border-ink/15 pt-10">
          <div className="flex items-baseline justify-between gap-6">
            <h2 className="display text-3xl md:text-4xl">Sample reviews</h2>
            <p className="text-sm text-ink/55">Illustrative data, not customer reviews</p>
          </div>
          {reviews.length === 0 ? (
            <p className="mt-8 text-sm text-ink/60">No sample reviews for this piece yet.</p>
          ) : (
            <div className="mt-10 grid gap-8 md:grid-cols-2">
              {reviews.map((review) => (
                <article key={review.id} className="border-l border-ink/20 pl-5">
                  <p className="display text-xl leading-tight">{review.title.replace('Sample review: ', '')}</p>
                  <p className="mt-2 text-xs text-ink/50">
                    {review.author} · {review.rating}/5 · {review.date}
                  </p>
                  <p className="mt-3 text-sm leading-relaxed text-ink/70">
                    {review.body.replace('Illustrative sample copy: ', '')}
                  </p>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  )
}
