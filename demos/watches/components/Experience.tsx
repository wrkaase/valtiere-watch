'use client'

import dynamic from 'next/dynamic'
import { useEffect, useState } from 'react'
import { setUI } from '@/demos/watches/lib/store'
import Loader from './ui/Loader'
import Tooltip from './ui/Tooltip'
import ScrollOrchestrator from './ui/ScrollOrchestrator'
import { canRun3D } from '@/kit/gl'

const Scene = dynamic(() => import('./three/Scene'), { ssr: false })

/** Client-only layer: the fixed 3D canvas, loader, tooltip and scroll effects. */
export default function Experience() {
  const [webgl, setWebgl] = useState<boolean | null>(null)

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const apply = () => setUI({ reducedMotion: mq.matches })
    apply()
    mq.addEventListener('change', apply)
    const ok = canRun3D()
    setWebgl(ok)
    if (!ok) setUI({ ready: true })
    return () => mq.removeEventListener('change', apply)
  }, [])

  return (
    <>
      {webgl && <Scene />}
      {webgl === false && (
        <div aria-hidden="true" className="fixed inset-0 z-0 bg-ink">
          {/* Still image of the watch for devices without hardware 3D */}
          <img src="/watches/fallback.webp" alt="" className="absolute top-1/2 right-0 h-[90vh] max-w-none -translate-y-1/2 opacity-90 md:right-[4vw]" />
        </div>
      )}
      <div className="grain" aria-hidden="true" />
      <Tooltip />
      <ScrollOrchestrator />
      <Loader />
    </>
  )
}
