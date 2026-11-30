'use client'

import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { AdaptiveDpr, Environment, Lightformer, PerformanceMonitor, Sparkles } from '@react-three/drei'
import { SCENTS } from './data'
import { drag, getScent, useScent } from './store'

/* An octagonal crystal flacon: a lathe with eight segments gives the facets. */
function profile(scale = 1, inset = 0): THREE.Vector2[] {
  const pts: [number, number][] = [
    [0, 0],
    [0.78, 0],
    [0.86, 0.06],
    [0.9, 0.2],
    [0.9, 1.5],
    [0.84, 1.66],
    [0.55, 1.8],
    [0.26, 1.86],
    [0.24, 2.02],
    [0, 2.02],
  ]
  return pts.map(([r, y]) => new THREE.Vector2(Math.max(0, r * scale - inset), y))
}

const SHOTS = {
  hero: { pos: new THREE.Vector3(0, 1.5, 10), look: new THREE.Vector3(0, 1.3, 0) },
  close: { pos: new THREE.Vector3(2.6, 2.1, 6.4), look: new THREE.Vector3(-0.6, 1.4, 0) },
  side: { pos: new THREE.Vector3(-5, 1.2, 5.5), look: new THREE.Vector3(0.6, 1.1, 0) },
  top: { pos: new THREE.Vector3(0.6, 6, 5), look: new THREE.Vector3(-0.6, 1.4, 0) },
}

function Flacon({ reduced }: { reduced: boolean }) {
  const group = useRef<THREE.Group>(null)
  const scentId = useScent((s) => s.scent)
  const scent = SCENTS.find((x) => x.id === scentId)!

  const geo = useMemo(() => {
    const glass = new THREE.LatheGeometry(profile(), 8)
    // liquid: inside the glass walls, filled to ~70%
    const liquidPts = profile(1, 0.09)
      .filter((p) => p.y <= 1.25)
      .map((p) => new THREE.Vector2(p.x, Math.max(0.08, p.y)))
    liquidPts.push(new THREE.Vector2(0.81, 1.25), new THREE.Vector2(0, 1.25))
    const liquid = new THREE.LatheGeometry(liquidPts, 8)
    const cap = new THREE.CylinderGeometry(0.42, 0.42, 0.62, 8)
    const collar = new THREE.CylinderGeometry(0.3, 0.3, 0.12, 32)
    return { glass, liquid, cap, collar }
  }, [])

  const mats = useMemo(
    () => ({
      // Faceted crystal: reflective, mostly transparent. (Real transmission is costly and needs an opaque backdrop.)
      glass: new THREE.MeshPhysicalMaterial({
        color: '#f4f1ec',
        metalness: 0,
        roughness: 0.03,
        transparent: true,
        opacity: 0.22,
        clearcoat: 1,
        clearcoatRoughness: 0.02,
        envMapIntensity: 2.6,
        specularIntensity: 1,
        flatShading: true,
        depthWrite: false,
        side: THREE.DoubleSide,
      }),
      liquid: new THREE.MeshPhysicalMaterial({ color: '#c9822f', roughness: 0.15, clearcoat: 1, transparent: true, opacity: 0.88, emissive: new THREE.Color('#c9822f'), emissiveIntensity: 0.35, flatShading: true }),
      cap: new THREE.MeshPhysicalMaterial({ color: '#d6b26b', metalness: 0.85, roughness: 0.28, clearcoat: 0.6, flatShading: true, envMapIntensity: 2.2 }),
      collar: new THREE.MeshPhysicalMaterial({ color: '#2a2320', metalness: 0.6, roughness: 0.35 }),
    }),
    [],
  )
  useEffect(() => () => Object.values(mats).forEach((m) => m.dispose()), [mats])

  const target = useRef(new THREE.Color(scent.liquid))
  useEffect(() => {
    target.current.set(scent.liquid)
  }, [scent])

  const spin = useRef(0)
  useFrame((state, raw) => {
    const dt = Math.min(raw, 1 / 20)
    mats.liquid.color.lerp(target.current, 1 - Math.exp(-dt * 3))
    mats.liquid.emissive.copy(mats.liquid.color)
    if (!drag.active) {
      drag.x += drag.v * dt
      drag.v *= Math.exp(-dt * 2.5)
    }
    if (!reduced) spin.current += dt * 0.18
    if (group.current) {
      group.current.rotation.y = spin.current + drag.x
      group.current.position.y = reduced ? 0 : Math.sin(state.clock.elapsedTime * 0.7) * 0.05
    }
  })

  return (
    <group ref={group}>
      <mesh geometry={geo.liquid} material={mats.liquid} />
      <mesh geometry={geo.glass} material={mats.glass} />
      <mesh geometry={geo.collar} material={mats.collar} position={[0, 2.08, 0]} />
      <mesh geometry={geo.cap} material={mats.cap} position={[0, 2.45, 0]} rotation={[0, Math.PI / 8, 0]} />
    </group>
  )
}

function Rig({ reduced }: { reduced: boolean }) {
  const { camera, pointer } = useThree()
  const look = useRef(new THREE.Vector3(0, 1.05, 0))
  useFrame((_, raw) => {
    const dt = Math.min(raw, 1 / 20)
    const shot = SHOTS[getScent().shot]
    const k = reduced ? 1 : 1 - Math.exp(-dt * 1.8)
    const t = shot.pos.clone()
    if (!reduced) t.add(new THREE.Vector3(pointer.x * 0.25, pointer.y * 0.15, 0))
    camera.position.lerp(t, k)
    look.current.lerp(shot.look, k)
    camera.lookAt(look.current)
  })
  return null
}

function Notes() {
  // Drifting "ingredient" motes in the scent's glow colour; the active layer gets denser.
  const scentId = useScent((s) => s.scent)
  const layer = useScent((s) => s.layer)
  const scent = SCENTS.find((x) => x.id === scentId)!
  const y = layer === 'top' ? 2.6 : layer === 'base' ? 0.4 : 1.5
  return (
    <>
      <Sparkles key={`a${scentId}`} count={60} scale={[6, 4, 4]} position={[0, 1.4, 0]} size={2} speed={0.25} opacity={0.5} color={scent.glow} />
      {layer && <Sparkles key={`b${scentId}${layer}`} count={90} scale={[2.6, 0.8, 2.6]} position={[0, y, 0]} size={3.5} speed={0.5} opacity={0.9} color={scent.glow} />}
    </>
  )
}

export default function BottleStage({ reduced, mobile }: { reduced: boolean; mobile: boolean }) {
  const scentId = useScent((s) => s.scent)
  const scent = SCENTS.find((x) => x.id === scentId)!
  return (
    <Canvas
      dpr={[1, mobile ? 1.5 : 1.75]}
      camera={{ position: [0, 1.5, 10], fov: 32 }}
      gl={{ antialias: true, alpha: true }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping
        gl.toneMappingExposure = 1.1
      }}
    >
      <PerformanceMonitor />
      <AdaptiveDpr pixelated={false} />
      <ambientLight intensity={0.2} />
      <spotLight position={[3, 6, 4]} angle={0.4} penumbra={1} intensity={60} color="#fff1dc" />
      <pointLight position={[-2.5, 1.2, -1.5]} intensity={8} color={scent.glow} />
      <Environment resolution={256} frames={1}>
        <Lightformer form="rect" intensity={4} position={[3, 3, 3]} scale={[1.2, 6, 1]} rotation-y={-Math.PI / 4} />
        <Lightformer form="rect" intensity={2.5} position={[-3, 2, 2]} scale={[0.6, 6, 1]} rotation-y={Math.PI / 4} />
        <Lightformer form="rect" intensity={1.5} color="#ffd9a6" position={[0, 5, -3]} scale={[6, 1, 1]} />
      </Environment>
      <Flacon reduced={reduced} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]}>
        <circleGeometry args={[1.6, 48]} />
        <meshStandardMaterial color="#000" transparent opacity={0.35} />
      </mesh>
      {!reduced && <Notes />}
      <Rig reduced={reduced} />
    </Canvas>
  )
}
