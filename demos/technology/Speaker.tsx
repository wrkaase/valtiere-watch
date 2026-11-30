'use client'

import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { Canvas, useFrame } from '@react-three/fiber'
import { AdaptiveDpr, ContactShadows, Environment, Lightformer, PerformanceMonitor } from '@react-three/drei'
import { FINISHES, PARTS, type PartId } from './data'
import { getTech, scrollState, setTech, useTech } from './store'

const HL = new THREE.Color('#3b5bfd')

/* Knit texture for the grille, drawn once on a canvas. */
function knitTexture() {
  const c = document.createElement('canvas')
  c.width = c.height = 256
  const g = c.getContext('2d')!
  g.fillStyle = '#808080'
  g.fillRect(0, 0, 256, 256)
  for (let y = 0; y < 256; y += 4) {
    for (let x = 0; x < 256; x += 4) {
      g.fillStyle = (x + y) % 8 ? '#9a9a9a' : '#6a6a6a'
      g.fillRect(x, y, 3, 3)
    }
  }
  const t = new THREE.CanvasTexture(c)
  t.wrapS = t.wrapT = THREE.RepeatWrapping
  t.repeat.set(10, 6)
  return t
}

function Part({ id, children }: { id: PartId; children: React.ReactNode }) {
  const ref = useRef<THREE.Group>(null)
  const info = PARTS.find((p) => p.id === id)!
  useFrame(() => {
    if (ref.current) ref.current.position.y = info.lift * scrollState.explode * 0.55
  })
  return (
    <group
      ref={ref}
      onPointerOver={(e) => {
        e.stopPropagation()
        if (scrollState.explode > 0.5) setTech({ part: id })
      }}
      onClick={(e) => {
        e.stopPropagation()
        setTech({ part: id })
      }}
    >
      {children}
    </group>
  )
}

function Speaker({ reduced }: { reduced: boolean }) {
  const root = useRef<THREE.Group>(null)
  const finishId = useTech((s) => s.finish)
  const part = useTech((s) => s.part)
  const finish = FINISHES.find((f) => f.id === finishId)!
  const knit = useMemo(() => knitTexture(), [])

  const mats = useMemo(
    () => ({
      knit: new THREE.MeshStandardMaterial({ color: '#e7e5df', roughness: 0.95, bumpMap: knit, bumpScale: 2 }),
      metal: new THREE.MeshPhysicalMaterial({ color: '#c9ccd1', metalness: 0.9, roughness: 0.4, clearcoat: 0.4, envMapIntensity: 2 }),
      dark: new THREE.MeshStandardMaterial({ color: '#1b1d21', roughness: 0.5, metalness: 0.4 }),
      cone: new THREE.MeshStandardMaterial({ color: '#2b2e33', roughness: 0.7 }),
      silk: new THREE.MeshPhysicalMaterial({ color: '#d9d4c8', roughness: 0.4, sheen: 1 }),
      pcb: new THREE.MeshStandardMaterial({ color: '#13402e', roughness: 0.6 }),
      chip: new THREE.MeshStandardMaterial({ color: '#111', roughness: 0.3, metalness: 0.6 }),
      gold: new THREE.MeshStandardMaterial({ color: '#c8a45a', metalness: 1, roughness: 0.3 }),
      cell: new THREE.MeshStandardMaterial({ color: '#3b5bfd', roughness: 0.4, metalness: 0.3 }),
    }),
    [knit],
  )
  const geo = useMemo(
    () => ({
      grille: new THREE.CylinderGeometry(1, 1, 2.8, 96, 1, true),
      cap: new THREE.CylinderGeometry(1, 1, 0.08, 96),
      ring: new THREE.TorusGeometry(0.98, 0.04, 16, 96),
      tweeter: new THREE.SphereGeometry(0.22, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2),
      waveguide: new THREE.CylinderGeometry(0.55, 0.3, 0.22, 64, 1, true),
      cone: new THREE.CylinderGeometry(0.85, 0.25, 0.45, 64, 1, true),
      magnet: new THREE.CylinderGeometry(0.38, 0.38, 0.3, 48),
      board: new THREE.CylinderGeometry(0.9, 0.9, 0.05, 64),
      cell: new THREE.CylinderGeometry(0.16, 0.16, 0.7, 32),
      base: new THREE.CylinderGeometry(1.02, 0.95, 0.28, 96),
    }),
    [],
  )

  const t = useRef(0)
  useFrame((state, raw) => {
    const dt = Math.min(raw, 1 / 20)
    const k = 1 - Math.exp(-dt * 4)
    mats.knit.color.lerp(new THREE.Color(finish.knit), k)
    mats.metal.color.lerp(new THREE.Color(finish.metal), k)
    // hover highlight of the selected part
    for (const [m, ids] of [
      [mats.knit, ['grille']],
      [mats.silk, ['tweeter']],
      [mats.cone, ['woofer']],
      [mats.pcb, ['board']],
      [mats.cell, ['battery']],
      [mats.metal, ['base']],
    ] as [THREE.MeshStandardMaterial, string[]][]) {
      const on = part !== null && ids.includes(part) && scrollState.explode > 0.4
      m.emissive.lerp(on ? HL : new THREE.Color('#000'), k)
      m.emissiveIntensity = 0.35
    }
    if (!reduced) t.current += dt
    if (root.current) {
      root.current.rotation.y = t.current * 0.15 + scrollState.spin
      root.current.rotation.x = 0.18 + scrollState.explode * 0.12
      root.current.position.y = reduced ? 0 : Math.sin(state.clock.elapsedTime * 0.8) * 0.04
    }
  })

  return (
    <group ref={root}>
      <Part id="grille">
        <mesh geometry={geo.grille} material={mats.knit} position={[0, 0.1, 0]} />
        <mesh geometry={geo.ring} material={mats.metal} position={[0, 1.5, 0]} rotation={[Math.PI / 2, 0, 0]} />
        <mesh geometry={geo.cap} material={mats.metal} position={[0, 1.52, 0]} />
      </Part>
      <Part id="tweeter">
        <mesh geometry={geo.waveguide} material={mats.dark} position={[0, 1.1, 0]} />
        <mesh geometry={geo.tweeter} material={mats.silk} position={[0, 1.0, 0]} />
      </Part>
      <Part id="woofer">
        <mesh geometry={geo.cone} material={mats.cone} position={[0, 0.45, 0]} />
        <mesh geometry={geo.magnet} material={mats.dark} position={[0, 0.05, 0]} />
      </Part>
      <Part id="board">
        <mesh geometry={geo.board} material={mats.pcb} position={[0, -0.25, 0]} />
        {[
          [0.3, 0.1],
          [-0.35, -0.2],
          [0.05, -0.45],
        ].map(([x, z], i) => (
          <mesh key={i} material={i ? mats.chip : mats.gold} position={[x, -0.2, z]}>
            <boxGeometry args={[0.22, 0.05, 0.22]} />
          </mesh>
        ))}
      </Part>
      <Part id="battery">
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <mesh key={i} geometry={geo.cell} material={mats.cell} position={[Math.cos((i / 6) * Math.PI * 2) * 0.48, -0.65, Math.sin((i / 6) * Math.PI * 2) * 0.48]} />
        ))}
      </Part>
      <Part id="base">
        <mesh geometry={geo.base} material={mats.metal} position={[0, -1.2, 0]} />
      </Part>
    </group>
  )
}

function Rig() {
  useFrame(({ camera }, raw) => {
    const dt = Math.min(raw, 1 / 20)
    const e = scrollState.explode
    const k = 1 - Math.exp(-dt * 3)
    const side = window.innerWidth > 900 ? -1.7 : 0
    camera.position.lerp(new THREE.Vector3(side * (1 - e * 0.6), 0.4 + e * 0.6, 10 + e * 3), k)
    camera.lookAt(side * (1 - e * 0.6), 0.1 + e * 0.3, 0)
  })
  return null
}

export default function SpeakerStage({ reduced, mobile }: { reduced: boolean; mobile: boolean }) {
  return (
    <Canvas dpr={[1, mobile ? 1.5 : 1.75]} camera={{ position: [-1.7, 0.4, 10], fov: 32 }} gl={{ antialias: true, alpha: true }} onPointerMissed={() => getTech().part && setTech({ part: null })}>
      <PerformanceMonitor />
      <AdaptiveDpr pixelated={false} />
      <ambientLight intensity={0.4} />
      <directionalLight position={[4, 6, 5]} intensity={1.6} />
      <Environment resolution={128} frames={1}>
        <Lightformer form="rect" intensity={3} position={[3, 3, 4]} scale={[3, 5, 1]} />
        <Lightformer form="rect" intensity={1.5} position={[-4, 1, 2]} scale={[2, 5, 1]} />
        <Lightformer form="rect" intensity={1} color="#c9d4ff" position={[0, 5, -2]} scale={[6, 1, 1]} />
      </Environment>
      <Speaker reduced={reduced} />
      <ContactShadows position={[0, -1.4, 0]} opacity={0.35} scale={8} blur={2.4} far={3} />
      <Rig />
    </Canvas>
  )
}
