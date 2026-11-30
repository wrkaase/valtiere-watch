const TIMELINE = [
  { year: '1897', text: 'A single bench beneath a window in the Vallée de Joux.' },
  { year: '1931', text: 'The first Valtière chronometer certified at the observatory trials.' },
  { year: '1968', text: 'The workshop refuses quartz. The order book shrinks, the craft does not.' },
  { year: 'Today', text: 'Fewer than nine hundred watches a year, each signed by its maker.' },
]

export default function Heritage() {
  return (
    <section id="heritage" data-scene="heritage" aria-labelledby="heritage-title" className="pointer-events-none relative min-h-svh py-28 sm:py-36">
      <div className="scrim-left absolute inset-y-0 left-0 w-full md:w-[70%]" />
      <div className="relative px-6 sm:px-10 lg:px-20">
        <div className="max-w-xl">
          <p data-reveal className="eyebrow">
            Heritage
          </p>
          <h2 id="heritage-title" data-reveal data-delay="0.05" className="font-display mt-5 text-5xl leading-[1.02] font-light sm:text-7xl">
            Patience is the <em className="text-gold-soft">only complication</em> we never simplified.
          </h2>
          <ol className="mt-14 space-y-8 border-l border-white/10 pl-8">
            {TIMELINE.map((t, i) => (
              <li key={t.year} data-reveal data-delay={String(i * 0.06)} className="relative">
                <span className="absolute top-2 -left-[2.3rem] block h-2 w-2 rotate-45 border border-gold-soft bg-ink" aria-hidden="true" />
                <p className="font-display text-2xl text-gold-soft">{t.year}</p>
                <p className="mt-1 max-w-sm text-sm leading-relaxed text-silver/75">{t.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  )
}
