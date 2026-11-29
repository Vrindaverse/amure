interface PageIntroProps {
  title: string
  lede: string
  note?: string
}

export function PageIntro({ title, lede, note }: PageIntroProps) {
  return (
    <section className="edge pt-28 md:pt-36">
      <div className="mx-auto w-full max-w-[1400px]">
        <div className="flex flex-col gap-6 border-b border-ink/15 pb-10 md:flex-row md:items-end md:justify-between">
          <h1 className="display max-w-4xl text-5xl md:text-8xl">{title}</h1>
          <p className="max-w-md text-base leading-relaxed text-ink/65 md:pb-2">{lede}</p>
        </div>
        {note ? <p className="mt-4 text-sm text-ink/50">{note}</p> : null}
      </div>
    </section>
  )
}
