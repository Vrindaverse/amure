'use client'

import Link from 'next/link'
import { ResinDisc } from '@/components/visuals/ResinDisc'
import { PigmentCanvas } from '@/components/visuals/PigmentCanvas'
import { SuspendedWorld } from './SuspendedWorld'
import { CoreCollections } from './CoreCollections'
import { MagneticLink } from '@/components/chrome/Magnetic'
import { useDeviceProfile } from '@/lib/hooks/useDeviceProfile'

export function DiveStatic() {
  const { isMobile } = useDeviceProfile()

  return (
    <section className="grain relative overflow-hidden pt-[84px]" aria-label="Dive into the resin">
      <div className="edge relative z-10 grid items-center gap-5 py-4 md:grid-cols-[1.1fr_1fr] md:gap-10 md:py-24">
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.2em] text-ink/80 md:tracking-[0.28em] md:text-ink/60">
            Small batch resin art
          </p>
          <h1 className="display mt-5 text-[clamp(2.25rem,9vw,3rem)] md:hidden">Dive into the resin.</h1>
          <h1 className="display mt-6 hidden text-6xl lowercase md:block md:text-[clamp(5rem,18vw,13rem)]">amure</h1>
          <p className="display-italic mt-2 hidden text-2xl md:block md:text-3xl">Dive into the resin.</p>
          <p className="mt-4 max-w-md text-sm text-ink/70 md:mt-7 md:text-base">
            Every piece begins as liquid colour. We pour, wait, and let the surface decide where the gold and flowers settle.
          </p>
          <div className="mt-6 flex flex-col gap-3 md:mt-8 sm:flex-row">
            <MagneticLink
              href="/shop"
              className="min-h-11 rounded-full bg-ink px-7 py-3 text-center text-sm text-paper transition-colors hover:bg-brooklyn hover:text-paper focus-visible:text-paper active:text-paper sm:w-auto"
            >
              Shop the collection
            </MagneticLink>
            <Link href="/studio" className="min-h-11 rounded-full border border-ink/20 px-7 py-3 text-center text-sm">
              Pour your own
            </Link>
          </div>
        </div>
        <div className="relative mx-auto w-full max-w-[13rem] md:max-w-md">
          <ResinDisc interactive lowPower crisp={isMobile} className="hidden w-full shadow-resin md:block" />
          <p className="mt-1 text-center text-[11px] uppercase tracking-[0.16em] text-ink/70 md:hidden">
            Scroll to dive in
          </p>
        </div>
      </div>

      <div className="relative h-[38vh] min-h-[260px] overflow-hidden md:h-[55vh] md:min-h-[360px]">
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
