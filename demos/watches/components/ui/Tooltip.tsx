'use client'

import { useEffect, useRef } from 'react'
import { PARTS } from '@/demos/watches/lib/parts'
import { rt, useUI } from '@/demos/watches/lib/store'

/** Follows the pointer and names the watch part under it. */
export default function Tooltip() {
  const ref = useRef<HTMLDivElement>(null)
  const hovered = useUI((s) => s.hovered)
  const info = hovered ? PARTS[hovered] : null

  useEffect(() => {
    let raf = 0
    let x = rt.tip.x
    let y = rt.tip.y
    const loop = () => {
      x += (rt.tip.x - x) * 0.25
      y += (rt.tip.y - y) * 0.25
      const el = ref.current
      if (el) {
        const flip = x > window.innerWidth - 300
        el.style.transform = `translate3d(${flip ? x - 18 : x + 18}px, ${y + 18}px, 0) translateX(${flip ? '-100%' : '0'})`
      }
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [])

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none fixed top-0 left-0 z-40 max-w-[260px] border border-white/10 bg-ink/80 px-4 py-3 backdrop-blur-md transition-opacity duration-300"
      style={{ opacity: info ? 1 : 0 }}
    >
      {info && (
        <>
          <p className="eyebrow !text-[0.6rem] !tracking-[0.3em]">Component</p>
          <p className="font-display mt-1 text-lg text-ivory">{info.name}</p>
          <p className="mt-1 text-xs leading-relaxed text-steel">{info.detail}</p>
        </>
      )}
    </div>
  )
}
