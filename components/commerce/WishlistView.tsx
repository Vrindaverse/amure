'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { PageIntro } from './PageIntro'
import { ProductCard } from './ProductCard'
import { getProducts } from '@/lib/api/products'
import { useWishlistStore } from '@/lib/store/wishlist'
import { useHydrated } from '@/lib/hooks/useHydrated'
import type { Product } from '@/types'

export function WishlistView() {
  const hydrated = useHydrated()
  const slugs = useWishlistStore((state) => state.slugs)
  const [products, setProducts] = useState<Product[]>([])

  useEffect(() => {
    let active = true
    void getProducts().then((nextProducts) => {
      if (active) setProducts(nextProducts)
    })
    return () => {
      active = false
    }
  }, [])

  const saved = products.filter((product) => slugs.includes(product.slug))

  return (
    <>
      <PageIntro
        title="Saved pieces"
        lede="A quiet place for the pieces you want to come back to."
        note={hydrated ? `${saved.length} saved` : undefined}
      />

      <section className="edge pb-28 pt-12">
        <div className="mx-auto max-w-[1400px]">
          {!hydrated ? (
            <p className="text-sm text-ink/55">Opening your saved pieces…</p>
          ) : saved.length === 0 ? (
            <div className="border-y border-ink/15 py-20 text-center">
              <p className="display text-4xl">No saved pieces yet.</p>
              <p className="mx-auto mt-3 max-w-sm text-sm text-ink/60">
                Use Save on any piece in the collection and it will wait here.
              </p>
              <Link href="/shop" className="mt-7 inline-block rounded-full bg-ink px-6 py-3 text-sm text-paper">
                Browse the collection
              </Link>
            </div>
          ) : (
            <div className="grid gap-x-7 gap-y-14 sm:grid-cols-2 xl:grid-cols-3">
              {saved.map((product, index) => (
                <ProductCard key={product.id} product={product} index={index} />
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  )
}
