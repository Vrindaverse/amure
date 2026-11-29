'use client'

import { memo } from 'react'
import Link from 'next/link'
import { ResinArt } from '@/components/visuals/ResinArt'
import { useCartStore } from '@/lib/store/cart'
import { useUIStore } from '@/lib/store/ui'
import { useWishlistStore, selectWishlistHas } from '@/lib/store/wishlist'
import { formatINR } from '@/lib/utils/format'
import type { Product } from '@/types'

interface ProductCardProps {
  product: Product
  index?: number
}

export const ProductCard = memo(function ProductCard({ product, index = 0 }: ProductCardProps) {
  const add = useCartStore((state) => state.add)
  const openCart = useUIStore((state) => state.openCart)
  const saved = useWishlistStore(selectWishlistHas(product.slug))
  const toggleSaved = useWishlistStore((state) => state.toggle)
  const colour = product.colourways[0] ?? 'cookie'

  return (
    <article className="group">
      <Link href={`/product/${product.slug}`} className="block">
        <div
          className={`relative overflow-hidden rounded-[1.75rem] bg-cookie/20 shadow-resin ${
            index % 5 === 0 ? 'aspect-[4/5]' : 'aspect-square'
          }`}
        >
          <ResinArt
            seed={product.seed}
            colour={colour}
            detailed
            className="h-full w-full transition-transform duration-700 group-hover:scale-[1.04]"
            label={`${product.name} surface`}
          />
          {product.badge ? (
            <span className="absolute left-4 top-4 rounded-full bg-paper/85 px-3 py-1 text-xs text-ink/75">
              {product.badge}
            </span>
          ) : null}
        </div>
      </Link>

      <div className="mt-4 flex items-start justify-between gap-4">
        <div className="min-w-0">
          <Link href={`/product/${product.slug}`} className="display block text-2xl leading-tight">
            {product.name}
          </Link>
          <p className="mt-1 text-sm text-ink/60">
            {product.categoryLabel} · {product.rating} from {product.reviewCount} reviews
          </p>
        </div>
        <p className="whitespace-nowrap text-sm">{formatINR(product.price)}</p>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => {
            add({
              slug: product.slug,
              name: product.name,
              price: product.price,
              size: product.sizes[0] ?? 'Standard',
              colour,
              seed: product.seed,
            })
            openCart()
          }}
          className="min-h-11 rounded-full bg-ink px-5 py-3 text-sm text-paper transition-colors hover:bg-brooklyn"
        >
          Add to bag
        </button>
        <button
          type="button"
          onClick={() => toggleSaved(product.slug)}
          aria-pressed={saved}
          className="min-h-11 rounded-full border border-ink/20 px-5 py-3 text-sm transition-colors hover:border-brooklyn"
        >
          {saved ? 'Saved' : 'Save'}
        </button>
      </div>
    </article>
  )
})
