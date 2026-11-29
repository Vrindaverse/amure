import { MagneticLink } from '@/components/chrome/Magnetic'

interface RoutePlaceholderProps {
  title: string
  description: string
  ctaHref?: string
  ctaLabel?: string
}

export function RoutePlaceholder({
  title,
  description,
  ctaHref = '/shop',
  ctaLabel = 'Browse the shop',
}: RoutePlaceholderProps) {
  return (
    <section className="edge flex min-h-[75vh] items-center pt-28 md:pt-36">
      <div className="mx-auto w-full max-w-4xl">
        <p className="text-xs uppercase tracking-[0.28em] text-ink/55">amure studio desk</p>
        <h1 className="display mt-6 text-5xl md:text-8xl">{title}</h1>
        <p className="mt-8 max-w-xl text-lg text-ink/70">{description}</p>
        <MagneticLink href={ctaHref} className="mt-10 inline-block rounded-full bg-ink px-7 py-3 text-sm text-paper">
          {ctaLabel}
        </MagneticLink>
      </div>
    </section>
  )
}
