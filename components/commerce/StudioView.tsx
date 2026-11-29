'use client'

import { useMemo, useState } from 'react'
import { PageIntro } from './PageIntro'
import { ResinArt } from '@/components/visuals/ResinArt'
import { useCartStore } from '@/lib/store/cart'
import { useUIStore } from '@/lib/store/ui'
import { formatINR, slugify } from '@/lib/utils/format'
import type { Colour } from '@/types'

const shapes = ['coaster set', 'tray', 'clock', 'jewellery', 'keepsake'] as const
const sizes = ['small', 'medium', 'large'] as const
const colourOptions: Colour[] = ['sage', 'cookie', 'hickory', 'brooklyn']
const inclusionOptions = ['gold leaf', 'pressed flower', 'glass shimmer', 'engraved initials']

const basePrices: Record<(typeof shapes)[number], number> = {
  'coaster set': 1200,
  tray: 2600,
  clock: 4200,
  jewellery: 900,
  keepsake: 1500,
}

const sizeMultipliers: Record<(typeof sizes)[number], number> = {
  small: 1,
  medium: 1.3,
  large: 1.7,
}

export function StudioView() {
  const [shape, setShape] = useState<(typeof shapes)[number]>('coaster set')
  const [size, setSize] = useState<(typeof sizes)[number]>('medium')
  const [colours, setColours] = useState<Colour[]>(['sage', 'cookie'])
  const [inclusions, setInclusions] = useState<string[]>([])
  const [engraving, setEngraving] = useState('')
  const [quantity, setQuantity] = useState(1)
  const add = useCartStore((state) => state.add)
  const openCart = useUIStore((state) => state.openCart)

  const price = useMemo(() => {
    const base = basePrices[shape] * sizeMultipliers[size]
    const extras = colours.length * 140 + inclusions.length * 260
    return Math.round((base + extras) * quantity)
  }, [colours.length, inclusions.length, quantity, shape, size])

  const seed = slugify(`${shape}-${size}-${colours.join('-')}-${inclusions.join('-')}-${engraving}`)

  const toggleColour = (option: Colour) => {
    setColours((current) => {
      if (current.includes(option)) return current.filter((entry) => entry !== option)
      if (current.length >= 3) return current
      return [...current, option]
    })
  }

  const toggleInclusion = (option: string) => {
    setInclusions((current) =>
      current.includes(option) ? current.filter((entry) => entry !== option) : [...current, option],
    )
  }

  return (
    <>
      <PageIntro
        title="Custom studio"
        lede="Choose a shape, a palette and the small details that make the piece yours. We will pour it as a mock order."
        note="Every request is illustrative — no payment or production slot is taken"
      />

      <section className="edge pb-28 pt-12">
        <div className="mx-auto grid w-full max-w-[1400px] gap-12 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-20">
          <div className="lg:sticky lg:top-28 lg:self-start">
            <div className="resin-surface overflow-hidden rounded-[2.5rem] shadow-resin">
              <ResinArt
                seed={seed}
                colour={colours[0] ?? 'cookie'}
                detailed
                className="aspect-square w-full"
                label="Preview of your custom resin piece"
              />
            </div>
            <p className="mt-5 text-sm leading-relaxed text-ink/60">
              The preview is generated from your choices. The final pour will carry its own marbling.
            </p>
          </div>

          <div className="space-y-10">
            <fieldset>
              <legend className="display text-3xl">Shape</legend>
              <div className="mt-5 flex flex-wrap gap-2">
                {shapes.map((option) => (
                  <button
                    key={option}
                    type="button"
                    onClick={() => setShape(option)}
                    aria-pressed={shape === option}
                    className={`min-h-11 rounded-full border px-5 py-2 text-sm capitalize transition-colors ${
                      shape === option ? 'border-ink bg-ink text-paper' : 'border-ink/20 hover:border-brooklyn'
                    }`}
                  >
                    {option}
                  </button>
                ))}
              </div>
            </fieldset>

            <fieldset>
              <legend className="display text-3xl">Size</legend>
              <div className="mt-5 flex flex-wrap gap-2">
                {sizes.map((option) => (
                  <button
                    key={option}
                    type="button"
                    onClick={() => setSize(option)}
                    aria-pressed={size === option}
                    className={`min-h-11 rounded-full border px-5 py-2 text-sm capitalize transition-colors ${
                      size === option ? 'border-ink bg-ink text-paper' : 'border-ink/20 hover:border-brooklyn'
                    }`}
                  >
                    {option}
                  </button>
                ))}
              </div>
            </fieldset>

            <fieldset>
              <legend className="display text-3xl">Colours</legend>
              <p className="mt-2 text-sm text-ink/55">Choose up to three.</p>
              <div className="mt-5 flex flex-wrap gap-2">
                {colourOptions.map((option) => (
                  <button
                    key={option}
                    type="button"
                    onClick={() => toggleColour(option)}
                    aria-pressed={colours.includes(option)}
                    className={`min-h-11 rounded-full border px-5 py-2 text-sm capitalize transition-colors ${
                      colours.includes(option) ? 'border-ink bg-ink text-paper' : 'border-ink/20 hover:border-brooklyn'
                    }`}
                  >
                    {option}
                  </button>
                ))}
              </div>
            </fieldset>

            <fieldset>
              <legend className="display text-3xl">Details</legend>
              <div className="mt-5 flex flex-wrap gap-2">
                {inclusionOptions.map((option) => (
                  <button
                    key={option}
                    type="button"
                    onClick={() => toggleInclusion(option)}
                    aria-pressed={inclusions.includes(option)}
                    className={`min-h-11 rounded-full border px-5 py-2 text-sm transition-colors ${
                      inclusions.includes(option) ? 'border-ink bg-ink text-paper' : 'border-ink/20 hover:border-brooklyn'
                    }`}
                  >
                    {option}
                  </button>
                ))}
              </div>
            </fieldset>

            <label className="block text-sm">
              Engraving
              <input
                value={engraving}
                onChange={(event) => setEngraving(event.target.value)}
                maxLength={24}
                placeholder="Optional, up to 24 characters"
                className="mt-2 min-h-12 w-full rounded-2xl border border-ink/20 bg-transparent px-4 py-3 outline-none focus:border-brooklyn"
              />
            </label>

            <div className="flex flex-wrap items-center gap-4 border-t border-ink/15 pt-8">
              <div className="flex min-h-11 items-center rounded-full border border-ink/20">
                <button
                  type="button"
                  onClick={() => setQuantity((value) => Math.max(1, value - 1))}
                  className="grid h-11 w-11 place-items-center"
                  aria-label="Decrease quantity"
                >
                  −
                </button>
                <span className="w-8 text-center text-sm tabular-nums">{quantity}</span>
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
                    slug: `custom-${seed}`,
                    name: `Custom ${shape}`,
                    price,
                    quantity,
                    size,
                    colour: colours[0] ?? 'cookie',
                    seed,
                  })
                  openCart()
                }}
                className="min-h-11 rounded-full bg-ink px-7 py-3 text-sm text-paper transition-colors hover:bg-brooklyn"
              >
                Add design to bag · {formatINR(price)}
              </button>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
