'use client'

import { useEffect } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

/** Animates every [data-reveal] element in when it scrolls into view. No-op for reduced motion. */
export function useReveal(deps: unknown[] = []) {
  useEffect(() => {
    const els = gsap.utils.toArray<HTMLElement>('[data-reveal]')
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      gsap.set(els, { opacity: 1, y: 0 })
      return
    }
    const ctx = gsap.context(() => {
      els.forEach((el) =>
        gsap.fromTo(
          el,
          { opacity: 0, y: 28 },
          { opacity: 1, y: 0, duration: 1.1, delay: Number(el.dataset.delay ?? 0), ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 90%', once: true } },
        ),
      )
    })
    return () => ctx.revert()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)
}
