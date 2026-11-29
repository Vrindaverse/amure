'use client'

import Link from 'next/link'
import { categories } from '@/data/products'
import type { CategorySlug } from '@/types'

const shapes: Record<CategorySlug, string> = {
  coasters: 'M96 12 C140 6 184 34 188 82 C192 130 158 184 106 188 C54 192 10 160 12 106 C14 52 52 18 96 12 Z',
  trays: 'M100 18 C150 10 186 44 190 92 C194 140 168 174 118 184 C68 194 24 172 16 126 C8 80 40 26 100 18 Z',
  clocks: 'M100 8 C142 8 188 42 192 96 C196 150 156 190 100 192 C44 194 8 156 8 100 C8 44 58 8 100 8 Z',
  jewellery: 'M102 10 C146 2 186 36 190 84 C194 132 166 170 118 188 C70 206 22 176 12 128 C2 80 58 18 102 10 Z',
  keepsakes: 'M96 16 C138 4 180 30 190 76 C200 122 174 170 128 186 C82 202 30 180 16 134 C2 88 54 28 96 16 Z',
  decor: 'M104 8 C154 12 190 48 186 98 C182 148 158 182 108 190 C58 198 16 166 12 116 C8 66 54 4 104 8 Z',
}

const fills: Record<CategorySlug, string> = {
  coasters: '#E7CE9D',
  trays: '#CCA56B',
  clocks: '#94A26D',
  jewellery: '#A9735C',
  keepsakes: '#E7CE9D',
  decor: '#94A26D',
}

export function CoreCollections({ inFlow = false }: { inFlow?: boolean }) {
  return (
    <div className={inFlow ? 'relative w-full' : 'absolute inset-0 flex items-center justify-center px-5'}>
      <div className="w-full max-w-6xl">
        <p className="mb-6 text-center text-xs uppercase tracking-[0.3em] text-ink/60">Choose a world</p>
        <div className="grid grid-cols-2 gap-x-4 gap-y-7 md:grid-cols-3 md:gap-x-10">
          {categories.map((category, index) => (
            <Link
              key={category.slug}
              href={`/shop?category=${category.slug}`}
              className="core-shape group flex flex-col items-center text-center"
              aria-label={`Open ${category.label} collection`}
            >
              <span className="relative block h-20 w-20 transition-transform duration-500 group-hover:scale-110 md:h-32 md:w-32">
                <span
                  className="absolute inset-0 rounded-full opacity-0 blur-2xl transition-opacity duration-500 group-hover:opacity-80"
                  style={{ backgroundColor: fills[category.slug] }}
                />
                <svg viewBox="0 0 200 200" className="relative h-full w-full drop-shadow-[0_10px_18px_rgba(31,26,20,0.18)] transition-all duration-500 group-hover:drop-shadow-[0_14px_28px_rgba(31,26,20,0.32)]">
                  <defs>
                    <radialGradient id={`core-${category.slug}`} cx="34%" cy="26%" r="80%">
                      <stop offset="0%" stopColor="#FFF6DF" />
                      <stop offset="55%" stopColor={fills[category.slug]} />
                      <stop offset="100%" stopColor="#A9735C" stopOpacity="0.62" />
                    </radialGradient>
                  </defs>
                  <path d={shapes[category.slug]} fill={`url(#core-${category.slug})`} />
                  <path d={shapes[category.slug]} fill="none" stroke="#FFF7E6" strokeOpacity="0.6" strokeWidth="2" />
                  <ellipse cx="70" cy="52" rx="38" ry="14" fill="#FFFFFF" opacity="0.24" transform="rotate(-24 70 52)" />
                  <circle cx={120 + index * 3} cy={140 - index * 2} r="4" fill="#FFF7E6" opacity="0.7" />
                </svg>
              </span>
              <span className="mt-3 text-xs font-medium uppercase tracking-[0.16em] md:text-sm">{category.label}</span>
              <span className="mt-1 hidden max-w-[22ch] text-xs text-ink/60 md:block">{category.blurb}</span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  )
}
