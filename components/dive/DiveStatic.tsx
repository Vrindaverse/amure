'use client'

import Link from 'next/link'
import { ResinDisc } from '@/components/visuals/ResinDisc'
import { PigmentCanvas } from '@/components/visuals/PigmentCanvas'
import { SuspendedWorld } from './SuspendedWorld'
import { CoreCollections } from './CoreCollections'
import { MagneticLink } from '@/components/chrome/Magnetic'

export function DiveStatic() {
  return (
    <section className="grain relative overflow-hidden pt-[72px] md:pt-[84px]" aria-label="Dive into the resin, static version">
      <div className="edge relative z-10 grid items-center gap-10 py-16 md:grid-cols-[1.1fr_1fr] md:py-24">
        <div>
          <p className="text-xs uppercase tracking-[0.28em] text-ink/60">Small batch resin art</p>
          <h1 className="display mt-6 text-[clamp(5rem,18vw,13rem)] lowercase">amure</h1>
          <p className="display-italic mt-2 text-2xl md:text-3xl">Dive into the resin.</p>
          <p className="mt-7 max-w-md text-base text-ink/70">
            Every piece begins as liquid colour. We pour, wait, and let the surface decide where the gold and flowers settle.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <MagneticLink href="/shop" className="rounded-full bg-ink px-7 py-3 text-sm text-paper">
              Shop the collection
            </MagneticLink>
            <Link href="/studio" className="rounded-full border border-ink/20 px-7 py-3 text-sm">
              Pour your own
            </Link>
          </div>
        </div>
        <div className="relative mx-auto w-full max-w-md">
          <ResinDisc interactive lowPower className="w-full shadow-resin" />
        </div>
      </div>

      <div className="relative h-[55vh] min-h-[360px] overflow-hidden">
        <PigmentCanvas lowPower staticMode />
        <div className="absolute inset-0 grid place-items-center">
          <p className="bg-paper/75 px-6 py-4 display text-3xl text-center md:text-5xl">
            Four pigments, always in motion.
          </p>
        </div>
      </div>

      <SuspendedWorld lowPower inFlow />
      <div className="edge py-16">
        <CoreCollections inFlow />
      </div>

      <div className="edge pb-20 pt-10 text-center">
        <p className="display text-4xl md:text-6xl">The surface is only the beginning.</p>
        <MagneticLink href="/shop" className="mt-8 inline-block rounded-full bg-brooklyn px-7 py-3 text-sm on-accent">
          Enter the shop
        </MagneticLink>
      </div>
    </section>
  )
}
