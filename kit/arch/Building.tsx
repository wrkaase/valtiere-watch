'use client'

import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'

/* A small, data-driven architecture kit shared by the property, architecture and
   home-builder demos. Each demo supplies its own building and its own look. */

export type Finish = 'stone' | 'plaster' | 'wood' | 'glass' | 'dark' | 'concrete' | 'water' | 'deck' | 'roof' | 'glow' | 'feature'

export type Volume = {
  id?: string // room or element id (for highlighting)
  level?: number // floor index (for exploded floors)
  finish: Finish
  pos: [number, number, number]
  size: [number, number, number]
  rotY?: number
}

export type Palette = Record<Finish, { color: string; rough: number; metal?: number; opacity?: number; emissive?: string; emissiveIntensity?: number }>

export const REAL_PALETTE: Palette = {
  stone: { color: '#c9bca6', rough: 0.85 },
  plaster: { color: '#f1ede5', rough: 0.9 },
  wood: { color: '#a77b55', rough: 0.7 },
  glass: { color: '#9fb4bf', rough: 0.05, metal: 0.4, opacity: 0.38 },
  dark: { color: '#2a2b2d', rough: 0.6, metal: 0.4 },
  concrete: { color: '#a7a49f', rough: 0.95 },
  water: { color: '#3d8fa6', rough: 0.05, metal: 0.2, opacity: 0.85 },
  deck: { color: '#cbbfa9', rough: 0.85 },
  roof: { color: '#3a3b3d', rough: 0.8 },
  glow: { color: '#ffd9a0', rough: 1, emissive: '#ffbf73', emissiveIntensity: 1.4 },
  feature: { color: '#8a5f3e', rough: 0.6 },
}

/** "White model" look: every surface in card and balsa, like a physical architect's model. */
export const MODEL_PALETTE: Palette = {
  stone: { color: '#f2efe9', rough: 0.95 },
  plaster: { color: '#f7f5f0', rough: 0.95 },
  wood: { color: '#d9b98f', rough: 0.85 },
  glass: { color: '#cfdde3', rough: 0.1, opacity: 0.35 },
  dark: { color: '#c9c4ba', rough: 0.9 },
  concrete: { color: '#e9e5dd', rough: 0.95 },
  water: { color: '#b9cfd6', rough: 0.3, opacity: 0.9 },
  deck: { color: '#dcc29c', rough: 0.85 },
  roof: { color: '#e4e0d8', rough: 0.95 },
  glow: { color: '#fff4e2', rough: 1, emissive: '#ffe7c4', emissiveIntensity: 0.35 },
  feature: { color: '#d9b98f', rough: 0.8 },
}

const HIGHLIGHT = new THREE.Color('#f0b35a')
const paletteKey = (p: Palette) => JSON.stringify({ ...p, feature: null })

export default function Building({
  volumes,
  palette,
  highlight,
  explode = 0,
  edges = false,
  reveal = 1,
}: {
  volumes: Volume[]
  palette: Palette
  highlight?: string | null
  explode?: number // lifts each level apart by `explode` units
  edges?: boolean // draw crisp outlines (model look)
  reveal?: number // 0..1 grows the building from the ground up (construction sequence)
}) {
  const geo = useMemo(() => new THREE.BoxGeometry(1, 1, 1), [])
  const edgeGeo = useMemo(() => new THREE.EdgesGeometry(geo), [geo])
  const edgeMat = useMemo(() => new THREE.LineBasicMaterial({ color: '#7d776c', transparent: true, opacity: 0.55 }), [])

  // One material per volume, so highlights stay local.
  const mats = useMemo(
    () =>
      volumes.map((v) => {
        const p = palette[v.finish]
        const m = new THREE.MeshStandardMaterial({
          color: p.color,
          roughness: p.rough,
          metalness: p.metal ?? 0,
          transparent: p.opacity !== undefined,
          opacity: p.opacity ?? 1,
          emissive: p.emissive ?? '#000000',
          emissiveIntensity: p.emissiveIntensity ?? 1,
          depthWrite: p.opacity === undefined,
        })
        m.userData.baseEmissive = new THREE.Color(p.emissive ?? '#000000')
        m.userData.baseIntensity = p.emissiveIntensity ?? 1
        return m
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [volumes, paletteKey(palette)],
  )
  useEffect(() => () => mats.forEach((m) => m.dispose()), [mats])

  const groups = useRef<(THREE.Group | null)[]>([])
  const tmp = useMemo(() => new THREE.Color(), [])
  const live = useRef({ explode: 0, reveal: 1 })

  useFrame((_, dt) => {
    const k = 1 - Math.exp(-dt * 4)
    live.current.explode += (explode - live.current.explode) * k
    live.current.reveal += (reveal - live.current.reveal) * k
    const maxY = Math.max(...volumes.map((v) => v.pos[1] + v.size[1] / 2)) || 1
    volumes.forEach((v, i) => {
      const g = groups.current[i]
      if (!g) return
      g.position.y = v.pos[1] + (v.level ?? 0) * live.current.explode
      // construction reveal: volumes whose base is above the reveal line scale up from the ground
      const base = (v.pos[1] - v.size[1] / 2) / maxY
      const t = THREE.MathUtils.clamp((live.current.reveal * 1.15 - base) * 4, 0, 1)
      g.scale.set(1, Math.max(0.0001, t), 1)
      g.visible = t > 0.001
      const m = mats[i]
      if (v.finish === 'feature') {
        const f = palette.feature
        m.color.lerp(tmp.set(f.color), k)
        m.roughness += (f.rough - m.roughness) * k
        m.metalness += ((f.metal ?? 0) - m.metalness) * k
      }
      const on = !!highlight && v.id === highlight
      m.emissive.lerp(on ? HIGHLIGHT : m.userData.baseEmissive, k * 2)
      m.emissiveIntensity += ((on ? 0.45 : m.userData.baseIntensity) - m.emissiveIntensity) * k * 2
    })
  })

  return (
    <group>
      {volumes.map((v, i) => (
        <group
          key={i}
          ref={(el) => {
            groups.current[i] = el
          }}
          position={v.pos}
          rotation={[0, v.rotY ?? 0, 0]}
        >
          <mesh geometry={geo} material={mats[i]} scale={v.size} castShadow={v.finish !== 'glass' && v.finish !== 'water'} receiveShadow />
          {edges && v.finish !== 'glow' && <lineSegments geometry={edgeGeo} material={edgeMat} scale={v.size} />}
        </group>
      ))}
    </group>
  )
}

/** Simple stylised trees (cone or sphere crowns) placed from a list. */
export function Trees({ at, color = '#5d6b4a', trunk = '#6b4f3a', kind = 'round' }: { at: [number, number, number][]; color?: string; trunk?: string; kind?: 'round' | 'cone' }) {
  const crown = useMemo(() => (kind === 'round' ? new THREE.IcosahedronGeometry(1, 1) : new THREE.ConeGeometry(0.9, 2.6, 8)), [kind])
  const trunkGeo = useMemo(() => new THREE.CylinderGeometry(0.08, 0.12, 1.2, 6), [])
  const cm = useMemo(() => new THREE.MeshStandardMaterial({ color, roughness: 0.9, flatShading: true }), [color])
  const tm = useMemo(() => new THREE.MeshStandardMaterial({ color: trunk, roughness: 0.9 }), [trunk])
  return (
    <group>
      {at.map(([x, z, s], i) => (
        <group key={i} position={[x, 0, z]} scale={s}>
          <mesh geometry={trunkGeo} material={tm} position={[0, 0.6, 0]} castShadow />
          <mesh geometry={crown} material={cm} position={[0, kind === 'round' ? 1.9 : 2.2, 0]} castShadow />
        </group>
      ))}
    </group>
  )
}
