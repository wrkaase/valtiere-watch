'use client'

import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import { useUI } from '@/demos/watches/lib/store'

gsap.registerPlugin(ScrollTrigger, useGSAP)

/** Text reveals and the scroll progress hairline. The 3D choreography lives in the Rig. */
export default function ScrollOrchestrator() {
  const bar = useRef<HTMLDivElement>(null)
  const introDone = useUI((s) => s.introDone)
  const reduced = useUI((s) => s.reducedMotion)

  useGSAP(
    () => {
      if (!introDone) return
      const items = gsap.utils.toArray<HTMLElement>('[data-reveal]')
      if (reduced) {
        gsap.set(items, { opacity: 1, y: 0 })
        return
      }
      items.forEach((el) => {
        const delay = Number(el.dataset.delay ?? 0)
        gsap.to(el, {
          opacity: 1,
          y: 0,
          duration: 1.2,
          delay,
          ease: 'power3.out',
          scrollTrigger: { trigger: el, start: 'top 88%', toggleActions: 'play none none reverse' },
        })
      })
      gsap.to(bar.current, {
        scaleX: 1,
        ease: 'none',
        scrollTrigger: { trigger: document.body, start: 'top top', end: 'bottom bottom', scrub: 0.3 },
      })
      ScrollTrigger.refresh()
    },
    { dependencies: [introDone, reduced] },
  )

  // Fonts change text metrics → re-measure scroll positions once they are in.
  useEffect(() => {
    document.fonts?.ready.then(() => ScrollTrigger.refresh())
  }, [])

  return (
    <div className="pointer-events-none fixed top-0 right-0 left-0 z-50 h-px bg-white/5">
      <div ref={bar} className="h-full origin-left scale-x-0 bg-gold-soft/80" />
    </div>
  )
}
