import Link from 'next/link'
import { DiveScene } from '@/components/dive/DiveScene'
import { MagneticLink } from '@/components/chrome/Magnetic'

export default function Home() {
  return (
    <>
      <DiveScene />
      <section id="after-dive" className="grain edge scroll-mt-24 py-24 md:py-36">
        <div className="relative z-10 mx-auto grid max-w-[1400px] gap-12 md:grid-cols-[1.2fr_1fr] md:items-end">
          <div>
            <p className="text-xs uppercase tracking-[0.28em] text-ink/55">You made it out</p>
            <h2 className="display mt-6 max-w-3xl text-5xl md:text-8xl">
              Good things take time to set.
            </h2>
            <p className="mt-8 max-w-xl text-base text-ink/70 md:text-lg">
              Each amure piece is poured by hand, left to cure, then polished until the surface holds light. Browse what is ready, or make something entirely yours.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 md:justify-end">
            <MagneticLink href="/shop" className="rounded-full bg-ink px-7 py-3 text-sm text-paper">
              Browse all pieces
            </MagneticLink>
            <Link href="/studio" className="rounded-full border border-ink/20 px-7 py-3 text-sm">
              Open the studio
            </Link>
          </div>
        </div>
      </section>
    </>
  )
}
