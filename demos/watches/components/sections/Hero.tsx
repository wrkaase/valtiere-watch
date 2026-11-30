'use client'

import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { useRef } from 'react'
import { scrollToId } from '@/demos/watches/lib/scroll'
import { useUI } from '@/demos/watches/lib/store'

export default function Hero() {
  const root = useRef<HTMLElement>(null)
  const introDone = useUI((s) => s.introDone)
  const reduced = useUI((s) => s.reducedMotion)

  useGSAP(
    () => {
      if (!introDone) return
      if (reduced) {
        gsap.set('[data-hero]', { opacity: 1, y: 0 })
        return
      }
      gsap.fromTo(
        '[data-hero]',
        { opacity: 0, y: 36 },
        { opacity: 1, y: 0, duration: 1.4, ease: 'power3.out', stagger: 0.12, delay: 0.35 },
      )
      gsap.fromTo('[data-hero-line]', { scaleX: 0 }, { scaleX: 1, duration: 1.6, ease: 'power3.inOut', delay: 0.6 })
    },
    { dependencies: [introDone, reduced], scope: root },
  )

  return (
    <section id="top" ref={root} data-scene="hero" className="pointer-events-none relative h-svh min-h-[640px]">
      <div className="scrim-left absolute inset-y-0 left-0 hidden w-[60%] md:block" />
      <div className="scrim-bottom absolute inset-x-0 bottom-0 h-[55%] md:hidden" />
      <div className="relative flex h-full flex-col justify-end px-6 pb-16 sm:px-10 md:justify-center md:pb-0 lg:px-20">
        <div className="max-w-xl">
          <p data-hero className="eyebrow opacity-0">
            Orbis · Calibre VT-01
          </p>
          <h1 data-hero className="font-display mt-6 text-[3.4rem] leading-[0.95] font-light tracking-tight opacity-0 sm:text-7xl lg:text-[6.5rem]">
            Engineered
            <br />
            <em className="text-gold-soft">for Time.</em>
          </h1>
          <div data-hero-line className="hairline mt-8 w-40 origin-left" />
          <p data-hero className="mt-8 max-w-md text-sm leading-relaxed text-silver/80 opacity-0 sm:text-base">
            Two hundred and twelve components, finished by hand and assembled by one watchmaker from first screw to final
            regulation.
          </p>
          <div data-hero className="mt-10 flex flex-wrap gap-4 opacity-0">
            <a href="#collection" onClick={(e) => scrollToId(e, 'collection')} className="btn btn-primary">
              Explore the Collection
            </a>
            <a href="#movement" onClick={(e) => scrollToId(e, 'movement')} className="btn btn-ghost">
              Discover the Movement
            </a>
          </div>
        </div>
      </div>
      <div className="absolute bottom-8 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-3 md:flex" aria-hidden="true">
        <span className="text-[0.6rem] tracking-[0.4em] text-steel uppercase">Scroll</span>
        <span className="block h-12 w-px animate-pulse bg-gradient-to-b from-gold-soft to-transparent" />
      </div>
    </section>
  )
}
