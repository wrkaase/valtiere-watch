'use client'

import { useEffect, useRef, type ReactNode } from 'react'
import * as THREE from 'three'
import { useFrame, useThree } from '@react-three/fiber'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { measureAnchors, stateAt, freshState, type Anchor, type SceneState } from '@/demos/watches/lib/choreography'
import { getUI, rt } from '@/demos/watches/lib/store'

const KEYS = Object.keys(freshState()) as (keyof SceneState)[]
const MOBILE_QUERY = '(max-width: 767px)'

/** Moves the watch and camera along the scroll choreography, with cursor parallax, idle spin and drag. */
export default function Rig({ children }: { children: ReactNode }) {
  const root = useRef<THREE.Group>(null)
  const inner = useRef<THREE.Group>(null)
  const anchors = useRef<Anchor[]>([])
  const target = useRef<SceneState>(freshState())
  const idle = useRef(0)
  const intro = useRef(0)
  const lookAt = useRef(new THREE.Vector3())
  const { camera } = useThree()

  useEffect(() => {
    const measure = () => {
      anchors.current = measureAnchors(window.matchMedia(MOBILE_QUERY).matches)
    }
    measure()
    // first frame: jump straight to the right pose instead of flying in from origin
    stateAt(anchors.current, window.scrollY, target.current)
    Object.assign(rt.live, target.current)

    const ro = new ResizeObserver(measure)
    ro.observe(document.body)
    window.addEventListener('resize', measure)
    ScrollTrigger.addEventListener('refresh', measure)
    return () => {
      ro.disconnect()
      window.removeEventListener('resize', measure)
      ScrollTrigger.removeEventListener('refresh', measure)
    }
  }, [])

  useFrame((state, rawDt) => {
    const dt = Math.min(rawDt, 1 / 20)
    const { reducedMotion, introDone } = getUI()
    const live = rt.live

    stateAt(anchors.current, window.scrollY, target.current)
    const lambda = reducedMotion ? 30 : 3.2
    for (const k of KEYS) live[k] = THREE.MathUtils.damp(live[k], target.current[k], lambda, dt)
    rt.canDrag = live.drag > 0.5

    // Idle auto-rotation accumulates; drag adds on top and drifts with inertia.
    if (!reducedMotion) idle.current += dt * 0.16 * live.spin
    if (!rt.drag.active) {
      rt.drag.y += rt.drag.vx * dt
      rt.drag.vx *= Math.exp(-dt * 3)
      if (!rt.canDrag) {
        // ease the drag offset back when leaving a drag section
        rt.drag.y = THREE.MathUtils.damp(rt.drag.y, Math.round(rt.drag.y / (Math.PI * 2)) * Math.PI * 2, 1.5, dt)
        rt.drag.x = THREE.MathUtils.damp(rt.drag.x, 0, 2, dt)
      }
    }

    intro.current = THREE.MathUtils.damp(intro.current, introDone ? 1 : 0, reducedMotion ? 30 : 2.2, dt)

    const g = root.current
    if (g) {
      const bob = reducedMotion ? 0 : Math.sin(state.clock.elapsedTime * 0.8) * 0.035
      g.position.set(live.x, live.y + bob - (1 - intro.current) * 0.4, live.z)
      const s = live.scale * (0.82 + 0.18 * intro.current)
      g.scale.setScalar(s)
      const px = reducedMotion ? 0 : rt.pointer.x * live.parallax
      const py = reducedMotion ? 0 : rt.pointer.y * live.parallax
      g.rotation.set(live.rx - py * 0.22 + rt.drag.x, live.ry + px * 0.35 + idle.current + rt.drag.y, live.rz)
    }
    if (inner.current) inner.current.rotation.y = rt.swap.spin

    camera.position.x = THREE.MathUtils.damp(camera.position.x, reducedMotion ? 0 : rt.pointer.x * 0.12, 2, dt)
    camera.position.y = live.camY + (reducedMotion ? 0 : rt.pointer.y * 0.08)
    camera.position.z = live.camZ
    camera.lookAt(lookAt.current)
  })

  return (
    <group ref={root}>
      <group ref={inner}>{children}</group>
    </group>
  )
}
