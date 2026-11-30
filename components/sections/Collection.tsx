'use client'

import { STRAPS, VARIANTS, variantById } from '@/lib/variants'
import { setUI, useUI } from '@/lib/store'

export default function Collection() {
  const variant = useUI((s) => s.variant)
  const strap = useUI((s) => s.strap)
  const v = variantById(variant)

  return (
    <section id="collection" data-scene="collection" aria-labelledby="collection-title" className="pointer-events-none relative h-svh min-h-[700px]">
      <div className="absolute inset-x-0 top-0 h-48 bg-gradient-to-b from-ink/80 to-transparent" />
      <div className="scrim-bottom absolute inset-x-0 bottom-0 h-[46%]" />

      <div className="relative px-6 pt-24 text-center sm:px-10 sm:pt-28">
        <p data-reveal className="eyebrow">
          The Collection
        </p>
        <h2 id="collection-title" data-reveal data-delay="0.05" className="font-display mt-4 text-4xl font-light sm:text-6xl">
          <span key={v.id} className="inline-block animate-[fade_0.9s_ease]">
            {v.name}
          </span>
        </h2>
        <p data-reveal data-delay="0.1" className="mt-3 text-xs tracking-[0.2em] text-steel uppercase" aria-live="polite">
          {v.subtitle}
        </p>
      </div>

      <div className="absolute inset-x-0 bottom-0 px-6 pb-10 sm:px-10 sm:pb-14">
        <div className="mx-auto flex max-w-4xl flex-col items-center gap-7 md:flex-row md:items-end md:justify-between">
          <fieldset data-reveal className="pointer-events-auto">
            <legend className="mb-3 text-center text-[0.62rem] tracking-[0.32em] text-steel uppercase md:text-left">Finish</legend>
            <div className="flex gap-3" role="radiogroup" aria-label="Finish">
              {VARIANTS.map((opt) => {
                const on = opt.id === variant
                return (
                  <button
                    key={opt.id}
                    type="button"
                    role="radio"
                    aria-checked={on}
                    aria-label={opt.name}
                    onClick={() => setUI({ variant: opt.id })}
                    className={`option group flex flex-col items-center gap-2 rounded-full p-1 ${on ? '' : 'opacity-70 hover:opacity-100'}`}
                  >
                    <span
                      className={`block h-11 w-11 rounded-full border ${on ? 'border-gold-soft' : 'border-white/15'}`}
                      style={{ background: opt.swatch, boxShadow: on ? '0 0 0 4px rgba(7,8,10,1), 0 0 0 5px rgba(220,195,148,0.6)' : undefined }}
                    />
                  </button>
                )
              })}
            </div>
          </fieldset>

          <p data-reveal className="hidden items-center gap-3 text-[0.62rem] tracking-[0.32em] text-steel uppercase md:flex" aria-hidden="true">
            <span className="block h-px w-8 bg-steel/50" />
            Drag the watch to rotate
            <span className="block h-px w-8 bg-steel/50" />
          </p>

          <fieldset data-reveal className="pointer-events-auto">
            <legend className="mb-3 text-center text-[0.62rem] tracking-[0.32em] text-steel uppercase md:text-right">Strap</legend>
            <div className="flex border border-white/15" role="radiogroup" aria-label="Strap">
              {STRAPS.map((opt) => {
                const on = opt.id === strap
                return (
                  <button
                    key={opt.id}
                    type="button"
                    role="radio"
                    aria-checked={on}
                    onClick={() => setUI({ strap: opt.id })}
                    className={`option px-4 py-3 text-[0.64rem] tracking-[0.24em] uppercase ${on ? 'bg-ivory text-ink' : 'text-ivory/70 hover:text-gold-soft'}`}
                  >
                    {opt.name}
                  </button>
                )
              })}
            </div>
          </fieldset>
        </div>
        <p className="mt-6 text-center text-[0.6rem] tracking-[0.3em] text-steel uppercase md:hidden" aria-hidden="true">
          Drag the watch to rotate
        </p>
      </div>
    </section>
  )
}
