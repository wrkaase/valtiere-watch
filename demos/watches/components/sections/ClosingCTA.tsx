'use client'

import { scrollToId } from '@/demos/watches/lib/scroll'

export default function ClosingCTA() {
  return (
    <section id="reserve" data-scene="cta" aria-labelledby="cta-title" className="pointer-events-none relative flex h-svh min-h-[640px] items-end">
      <div className="scrim-bottom absolute inset-x-0 bottom-0 h-[60%]" />
      <div className="relative w-full px-6 pb-20 text-center sm:px-10 sm:pb-24">
        <p data-reveal className="eyebrow">
          By appointment
        </p>
        <h2 id="cta-title" data-reveal data-delay="0.05" className="font-display mx-auto mt-5 max-w-3xl text-5xl leading-[1] font-light sm:text-7xl">
          Some things are worth <em className="text-gold-soft">waiting for.</em>
        </h2>
        <p data-reveal data-delay="0.1" className="mx-auto mt-6 max-w-md text-sm leading-relaxed text-silver/75">
          Each Orbis is made to order. Reserve a private viewing and meet the watchmaker who will build yours.
        </p>
        <div data-reveal data-delay="0.15" className="mt-10 flex flex-wrap justify-center gap-4">
          <a href="mailto:atelier@example.com?subject=Private%20viewing" className="btn btn-primary">
            Reserve a Viewing
          </a>
          <a href="#collection" onClick={(e) => scrollToId(e, 'collection')} className="btn btn-ghost">
            Configure Yours
          </a>
        </div>
      </div>
    </section>
  )
}
