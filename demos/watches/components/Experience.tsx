'use client'

import dynamic from 'next/dynamic'
import { useEffect, useState } from 'react'
import { setUI } from '@/demos/watches/lib/store'
import Loader from './ui/Loader'
import Tooltip from './ui/Tooltip'
import ScrollOrchestrator from './ui/ScrollOrchestrator'

const Scene = dynamic(() => import('./three/Scene'), { ssr: false })

function hasWebGL() {
  try {
    const c = document.createElement('canvas')
    return !!(c.getContext('webgl2') || c.getContext('webgl'))
  } catch {
    return false
  }
}

/** Client-only layer: the fixed 3D canvas, loader, tooltip and scroll effects. */
export default function Experience() {
  const [webgl, setWebgl] = useState<boolean | null>(null)

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const apply = () => setUI({ reducedMotion: mq.matches })
    apply()
    mq.addEventListener('change', apply)
    const ok = hasWebGL()
    setWebgl(ok)
    if (!ok) setUI({ ready: true })
    return () => mq.removeEventListener('change', apply)
  }, [])

  return (
    <>
      {webgl && <Scene />}
      {webgl === false && (
        <div
          aria-hidden="true"
          className="fixed inset-0 z-0"
          style={{ background: 'radial-gradient(ellipse at 70% 45%, #2a2d33 0%, #111317 40%, #07080a 75%)' }}
        />
      )}
      <div className="grain" aria-hidden="true" />
      <Tooltip />
      <ScrollOrchestrator />
      <Loader />
    </>
  )
}
