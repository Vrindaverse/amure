'use client'

import { useEffect, useMemo, useState } from 'react'
import { PageIntro } from './PageIntro'
import { ProductCard } from './ProductCard'
import { getCategories, getProducts } from '@/lib/api/products'
import type { CategoryInfo, CategorySlug, Product } from '@/types'

type Sort = 'featured' | 'price-asc' | 'price-desc' | 'rating'

export function ShopView() {
  const [products, setProducts] = useState<Product[]>([])
  const [categories, setCategories] = useState<CategoryInfo[]>([])
  const [category, setCategory] = useState<CategorySlug | 'all'>('all')
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState<Sort>('featured')

  useEffect(() => {
    let active = true
    void Promise.all([getProducts(), getCategories()]).then(([nextProducts, nextCategories]) => {
      if (!active) return
      setProducts(nextProducts)
      setCategories(nextCategories)
    })
    return () => {
      active = false
    }
  }, [])

  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase()
    const filtered = products.filter((product) => {
      const matchesCategory = category === 'all' || product.category === category
      const matchesQuery =
        needle.length === 0 ||
        `${product.name} ${product.description} ${product.categoryLabel}`.toLowerCase().includes(needle)
      return matchesCategory && matchesQuery
    })

    return [...filtered].sort((left, right) => {
      if (sort === 'price-asc') return left.price - right.price
      if (sort === 'price-desc') return right.price - left.price
      if (sort === 'rating') return right.rating - left.rating
      return Number(right.featured) - Number(left.featured) || right.rating - left.rating
    })
  }, [category, products, query, sort])

  return (
    <>
      <PageIntro
        title="The collection"
        lede="Small-batch resin pieces for tables, shelves, desks and the people who use them every day."
        note={`${products.length} pieces in the catalogue · every surface poured by hand`}
      />

      <section className="edge pb-28 pt-10 md:pt-14">
        <div className="mx-auto w-full max-w-[1400px]">
          <div className="flex flex-col gap-5 border-b border-ink/15 pb-7 lg:flex-row lg:items-end lg:justify-between">
            <div className="hide-scrollbar flex gap-2 overflow-x-auto pb-1">
              <button
                type="button"
                onClick={() => setCategory('all')}
                aria-pressed={category === 'all'}
                className={`min-h-11 whitespace-nowrap rounded-full border px-4 py-2 text-sm transition-colors ${
                  category === 'all' ? 'border-ink bg-ink text-paper' : 'border-ink/20 hover:border-brooklyn'
                }`}
              >
                All pieces
              </button>
              {categories.map((entry) => (
                <button
                  key={entry.slug}
                  type="button"
                  onClick={() => setCategory(entry.slug)}
                  aria-pressed={category === entry.slug}
                  className={`min-h-11 whitespace-nowrap rounded-full border px-4 py-2 text-sm transition-colors ${
                    category === entry.slug ? 'border-ink bg-ink text-paper' : 'border-ink/20 hover:border-brooklyn'
                  }`}
                >
                  {entry.label}
                </button>
              ))}
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search the collection"
                aria-label="Search the collection"
                className="min-h-11 w-full rounded-full border border-ink/20 bg-transparent px-5 py-2 text-sm outline-none placeholder:text-ink/45 focus:border-brooklyn sm:w-64"
              />
              <select
                value={sort}
                onChange={(event) => setSort(event.target.value as Sort)}
                aria-label="Sort products"
                className="min-h-11 rounded-full border border-ink/20 bg-transparent px-5 py-2 text-sm outline-none focus:border-brooklyn"
              >
                <option value="featured">Featured first</option>
                <option value="price-asc">Price, low to high</option>
                <option value="price-desc">Price, high to low</option>
                <option value="rating">Highest rated</option>
              </select>
            </div>
          </div>

          {visible.length === 0 ? (
            <div className="py-24 text-center">
              <p className="display text-4xl">Nothing in this pour.</p>
              <p className="mx-auto mt-3 max-w-sm text-sm text-ink/60">
                Try another colour, category or search term. The whole collection is still here.
              </p>
              <button
                type="button"
                onClick={() => {
                  setCategory('all')
                  setQuery('')
                }}
                className="mt-6 rounded-full bg-ink px-6 py-3 text-sm text-paper"
              >
                Show everything
              </button>
            </div>
          ) : (
            <div className="mt-12 grid gap-x-7 gap-y-14 sm:grid-cols-2 xl:grid-cols-3">
              {visible.map((product, index) => (
                <ProductCard key={product.id} product={product} index={index} />
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  )
}
