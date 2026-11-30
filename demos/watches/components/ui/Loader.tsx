'use client'

import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import Monogram from './Monogram'
import { getUI, setUI, useUI } from '@/demos/watches/lib/store'

const MIN_MS = 1600
const MAX_MS = 7000 // never trap the visitor if WebGL is slow or unavailable

export default function Loader() {
  const root = useRef<HTMLDivElement>(null)
  const ready = useUI((s) => s.ready)
  const [minElapsed, setMinElapsed] = useState(false)
  const [gone, setGone] = useState(false)
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    const reduced = getUI().reducedMotion
    const a = setTimeout(() => setMinElapsed(true), reduced ? 300 : MIN_MS)
    const b = setTimeout(() => setUI({ ready: true }), MAX_MS)
    return () => {
      clearTimeout(a)
      clearTimeout(b)
    }
  }, [])

  // Progress creeps toward 90% while the scene loads, then completes. Time-based so a slow GPU can't stall it.
  useEffect(() => {
    let raf = 0
    let last = performance.now()
    const tick = (now: number) => {
      const dt = Math.min(0.25, (now - last) / 1000)
      last = now
      setProgress((p) => (ready ? Math.min(1, p + dt * 2.5) : Math.min(0.9, p + (0.9 - p) * dt * 1.2)))
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [ready])

  useGSAP(
    () => {
      const reduced = getUI().reducedMotion
      gsap.set('[data-draw]', { strokeDasharray: 1, strokeDashoffset: reduced ? 0 : 1 })
      if (!reduced) {
        gsap.to('[data-draw]', { strokeDashoffset: 0, duration: 1.6, ease: 'power2.inOut', stagger: 0.12 })
        gsap.from('[data-loader-word]', { opacity: 0, letterSpacing: '0.9em', duration: 1.6, ease: 'power3.out', delay: 0.4 })
      }
    },
    { scope: root },
  )

  const done = ready && minElapsed && progress >= 0.999
  useGSAP(
    () => {
      if (!done) return
      const reduced = getUI().reducedMotion
      gsap.to(root.current, {
        opacity: 0,
        duration: reduced ? 0.01 : 1.1,
        ease: 'power2.inOut',
        delay: reduced ? 0 : 0.15,
        onStart: () => setUI({ introDone: true }),
        onComplete: () => setGone(true),
      })
    },
    { dependencies: [done], scope: root },
  )

  if (gone) return null
  return (
    <div
      ref={root}
      role="status"
      aria-live="polite"
      aria-label="Loading"
      className="fixed inset-0 z-[60] flex flex-col items-center justify-center bg-ink"
    >
      <Monogram className="h-24 w-24 text-gold-soft sm:h-28 sm:w-28" />
      <p data-loader-word className="font-display mt-8 text-sm tracking-[0.6em] text-ivory uppercase">
        Valtière
      </p>
      <div className="mt-10 h-px w-40 overflow-hidden bg-white/10">
        <div className="h-full origin-left bg-gold-soft" style={{ transform: `scaleX(${progress})` }} />
      </div>
    </div>
  )
}
