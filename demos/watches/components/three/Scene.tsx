'use client'

import { Suspense, useEffect, useState } from 'react'
import * as THREE from 'three'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { AdaptiveDpr, ContactShadows, Environment, Lightformer, PerformanceMonitor, Sparkles } from '@react-three/drei'
import Rig from './Rig'
import Watch from './Watch'
import { rt, setUI, useUI } from '@/demos/watches/lib/store'

/** Studio lighting built from light panels — no HDR download required. */
function Studio() {
  return (
    <Environment resolution={256} frames={1}>
      <color attach="background" args={['#050506']} />
      <Lightformer form="rect" intensity={3.2} color="#fff6ea" position={[0, 4.5, 3]} rotation-x={Math.PI / 2.4} scale={[8, 2.2, 1]} />
      <Lightformer form="rect" intensity={2.2} color="#ffffff" position={[-5, 1, 1]} rotation-y={Math.PI / 2} scale={[6, 1.2, 1]} />
      <Lightformer form="rect" intensity={1.6} color="#e9d2a8" position={[5, -0.5, 1.5]} rotation-y={-Math.PI / 2} scale={[6, 0.8, 1]} />
      <Lightformer form="ring" intensity={1.2} color="#ffffff" position={[2, 2, -4]} scale={2.5} />
      <Lightformer form="rect" intensity={0.6} color="#9aa3ad" position={[0, -4, 0]} rotation-x={-Math.PI / 2} scale={[10, 10, 1]} />
    </Environment>
  )
}

/** Signals "ready" once the first real frame has been drawn. */
function ReadySignal() {
  const [done, setDone] = useState(false)
  useFrame(() => {
    if (!done) {
      setDone(true)
      requestAnimationFrame(() => setUI({ ready: true }))
    }
  })
  return null
}

/** Pointer + drag handling on the window, so HTML sections above the canvas never block it. */
function Input() {
  const gl = useThree((s) => s.gl)
  useEffect(() => {
    const el = gl.domElement
    el.style.touchAction = 'pan-y'
    let lastX = 0
    let lastY = 0
    let lastT = 0
    let pointerId: number | null = null

    const move = (e: PointerEvent) => {
      rt.pointer.x = (e.clientX / window.innerWidth) * 2 - 1
      rt.pointer.y = -((e.clientY / window.innerHeight) * 2 - 1)
      rt.tip.x = e.clientX
      rt.tip.y = e.clientY
      if (rt.drag.active && e.pointerId === pointerId) {
        const dx = e.clientX - lastX
        const dy = e.clientY - lastY
        const now = performance.now()
        const dtMs = Math.max(1, now - lastT)
        rt.drag.y += dx * 0.008
        rt.drag.x = THREE.MathUtils.clamp(rt.drag.x + dy * 0.004, -0.6, 0.6)
        rt.drag.vx = ((dx * 0.008) / dtMs) * 1000 * 0.6
        lastX = e.clientX
        lastY = e.clientY
        lastT = now
      }
    }
    const tap = (e: PointerEvent) => {
      rt.tip.x = e.clientX
      rt.tip.y = e.clientY
    }
    const down = (e: PointerEvent) => {
      if (!rt.canDrag) return
      pointerId = e.pointerId
      rt.drag.active = true
      rt.drag.vx = 0
      lastX = e.clientX
      lastY = e.clientY
      lastT = performance.now()
      document.documentElement.classList.add('is-dragging')
    }
    const up = (e: PointerEvent) => {
      if (e.pointerId !== pointerId) return
      pointerId = null
      rt.drag.active = false
      document.documentElement.classList.remove('is-dragging')
    }
    window.addEventListener('pointermove', move, { passive: true })
    window.addEventListener('pointerdown', tap, { passive: true })
    el.addEventListener('pointerdown', down)
    window.addEventListener('pointerup', up)
    window.addEventListener('pointercancel', up)
    return () => {
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerdown', tap)
      el.removeEventListener('pointerdown', down)
      window.removeEventListener('pointerup', up)
      window.removeEventListener('pointercancel', up)
    }
  }, [gl])
  return null
}

function Particles() {
  const reduced = useUI((s) => s.reducedMotion)
  return (
    <>
      <Sparkles count={70} scale={[12, 8, 6]} size={1.6} speed={reduced ? 0 : 0.18} opacity={0.35} color="#dcc394" noise={0.6} />
      <Sparkles count={40} scale={[10, 6, 4]} size={1} speed={reduced ? 0 : 0.1} opacity={0.25} color="#ffffff" />
    </>
  )
}

export default function Scene() {
  const [dpr, setDpr] = useState(1.5)
  return (
    <div className="fixed inset-0 z-0" aria-hidden="true">
      <Canvas
        shadows
        dpr={[1, dpr]}
        camera={{ position: [0, 0, 6.2], fov: 35, near: 0.1, far: 60 }}
        gl={{ antialias: true, powerPreference: 'high-performance' }}
        onCreated={({ gl }) => {
          gl.toneMapping = THREE.ACESFilmicToneMapping
          gl.toneMappingExposure = 1.05
          gl.setClearColor('#07080a', 1)
        }}
      >
        <PerformanceMonitor onDecline={() => setDpr(1)} onIncline={() => setDpr(1.75)} />
        <AdaptiveDpr pixelated={false} />
        <fog attach="fog" args={['#07080a', 9, 22]} />
        <ambientLight intensity={0.15} />
        <directionalLight position={[3, 5, 6]} intensity={1.6} color="#fff4e4" castShadow shadow-mapSize={[1024, 1024]} shadow-bias={-0.0004} />
        <spotLight position={[-6, 2, -3]} angle={0.5} penumbra={1} intensity={30} color="#c8a46b" />
        <pointLight position={[0, -3, 4]} intensity={4} color="#8e949b" />
        <Suspense fallback={null}>
          <Studio />
          <Rig>
            <Watch />
          </Rig>
          <ContactShadows position={[0, -2.6, 0]} opacity={0.35} scale={12} blur={2.6} far={5} color="#000000" />
          <Particles />
          <ReadySignal />
        </Suspense>
        <Input />
      </Canvas>
    </div>
  )
}
