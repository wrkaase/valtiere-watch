const STATS = [
  { value: '72', unit: 'h', label: 'Power reserve' },
  { value: '4', unit: 'Hz', label: 'Beat rate' },
  { value: '212', unit: '', label: 'Components' },
  { value: '±2', unit: 's', label: 'Daily rate' },
]

export default function Movement() {
  return (
    <section id="movement" data-scene="movement" aria-labelledby="movement-title" className="pointer-events-none relative">
      {/* 1 — intro, assembled */}
      <div className="relative flex h-svh min-h-[620px] items-start justify-center pt-28 text-center sm:pt-32">
        <div className="px-6">
          <p data-reveal className="eyebrow">
            The Movement
          </p>
          <h2 id="movement-title" data-reveal data-delay="0.05" className="font-display mt-5 text-5xl font-light sm:text-7xl">
            Calibre <em className="text-gold-soft">VT-01</em>
          </h2>
          <p data-reveal data-delay="0.1" className="mx-auto mt-5 max-w-md text-sm text-silver/70">
            Keep scrolling to take the watch apart.
          </p>
        </div>
      </div>

      {/* 2 — exploded */}
      <div className="relative flex h-svh min-h-[620px] items-end pb-12 sm:pb-16">
        <div className="scrim-bottom absolute inset-x-0 bottom-0 h-[38%]" />
        <div className="relative w-full px-6 sm:px-10 lg:px-20">
          <div className="max-w-sm">
            <p data-reveal className="eyebrow">
              Exploded view
            </p>
            <p data-reveal data-delay="0.05" className="font-display mt-4 text-3xl leading-tight font-light sm:text-4xl">
              Every layer, from sapphire to caseback.
            </p>
            <p data-reveal data-delay="0.1" className="mt-4 hidden text-xs leading-relaxed text-steel sm:block">
              Hover a component to learn what it does.
            </p>
          </div>
        </div>
      </div>

      {/* 3 — the numbers */}
      <div className="relative flex h-svh min-h-[620px] items-end pb-12 sm:pb-16">
        <div className="scrim-bottom absolute inset-x-0 bottom-0 h-[42%]" />
        <dl className="relative grid w-full grid-cols-2 gap-x-6 gap-y-8 px-6 sm:px-10 md:grid-cols-4 lg:px-20">
          {STATS.map((s, i) => (
            <div key={s.label} data-reveal data-delay={String(i * 0.06)} className="border-t border-white/10 pt-5">
              <dt className="text-[0.62rem] tracking-[0.32em] text-steel uppercase">{s.label}</dt>
              <dd className="font-display mt-2 text-5xl font-light sm:text-6xl">
                {s.value}
                <span className="ml-1 text-2xl text-gold-soft">{s.unit}</span>
              </dd>
            </div>
          ))}
        </dl>
      </div>

      {/* 4 — reassembled */}
      <div className="relative flex h-svh min-h-[620px] items-start justify-center pt-28 text-center sm:pt-32">
        <p data-reveal className="font-display px-6 text-3xl font-light text-ivory/90 sm:text-5xl">
          Reassembled. <em className="text-gold-soft">Regulated in six positions.</em>
        </p>
      </div>
    </section>
  )
}
