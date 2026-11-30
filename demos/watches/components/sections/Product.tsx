'use client'

import { SPECS, variantById } from '@/demos/watches/lib/variants'
import { useUI } from '@/demos/watches/lib/store'

export default function Product() {
  const variant = useUI((s) => s.variant)
  const strap = useUI((s) => s.strap)
  const v = variantById(variant)
  const specs = SPECS[variant]

  return (
    <section id="specifications" data-scene="product" aria-labelledby="specs-title" className="pointer-events-none relative min-h-svh py-28 sm:py-36">
      <div className="scrim-right absolute inset-y-0 right-0 hidden w-[62%] md:block" />
      <div className="absolute inset-0 bg-ink/70 md:hidden" />
      <div className="relative flex px-6 sm:px-10 md:justify-end lg:px-20">
        <div className="w-full md:w-[46%]">
          <p data-reveal className="eyebrow">
            Specifications
          </p>
          <h2 id="specs-title" data-reveal data-delay="0.05" className="font-display mt-5 text-5xl font-light sm:text-6xl">
            {v.name}
          </h2>
          <p data-reveal data-delay="0.1" className="mt-3 text-xs tracking-[0.2em] text-steel uppercase">
            {v.subtitle} · {strap === 'bracelet' ? 'Bracelet' : 'Leather strap'}
          </p>
          <dl data-reveal data-delay="0.12" className="mt-12 divide-y divide-white/10 border-y border-white/10">
            {specs.map((s) => (
              <div key={s.label} className="grid grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)] gap-6 py-4">
                <dt className="text-[0.66rem] tracking-[0.28em] text-steel uppercase">{s.label}</dt>
                <dd className="text-sm text-ivory/90">{s.value}</dd>
              </div>
            ))}
          </dl>
          <p data-reveal className="mt-8 hidden text-[0.62rem] tracking-[0.3em] text-steel uppercase md:block">
            Drag the watch to inspect it
          </p>
        </div>
      </div>
    </section>
  )
}
