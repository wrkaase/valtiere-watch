'use client'

import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { AdaptiveDpr, Html, PerformanceMonitor, Stars } from '@react-three/drei'
import { COLORS, HOTSPOTS, TIMES } from './data'
import { getGear, setGear, useGear } from './store'

/* Low-poly ridge landscape: layered value noise on a plane, flat-shaded. */
function noise(x: number, y: number) {
  return Math.sin(x * 0.09) * Math.cos(y * 0.07) * 4 + Math.sin(x * 0.031 + y * 0.022) * 9 + Math.sin(x * 0.2 + 1.3) * Math.sin(y * 0.18) * 1.2
}

function Mountains() {
  const geo = useMemo(() => {
    const g = new THREE.PlaneGeometry(400, 400, 90, 90)
    const p = g.attributes.position as THREE.BufferAttribute
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i)
      const y = p.getY(i)
      const d = Math.hypot(x, y)
      const ridge = Math.max(0, d - 18) * 0.28 // terrain rises away from the camp
      const h = noise(x, y) + ridge * (1 + Math.sin(Math.atan2(y, x) * 3) * 0.4)
      p.setZ(i, d < 10 ? noise(x, y) * 0.04 : h)
    }
    const ng = g.toNonIndexed()
    ng.computeVertexNormals()
    // colour by height: meadow → rock → snow
    const q = ng.attributes.position as THREE.BufferAttribute
    const cols = new Float32Array(q.count * 3)
    const meadow = new THREE.Color('#6f7d55'), rock = new THREE.Color('#8b8a82'), snow = new THREE.Color('#f2f2ee'), c = new THREE.Color()
    for (let i = 0; i < q.count; i++) {
      const h = q.getZ(i)
      if (h < 6) c.copy(meadow).lerp(rock, Math.max(0, h) / 6)
      else c.copy(rock).lerp(snow, Math.min(1, (h - 6) / 6))
      cols.set([c.r, c.g, c.b], i * 3)
    }
    ng.setAttribute('color', new THREE.BufferAttribute(cols, 3))
    return ng
  }, [])
  return (
    <mesh geometry={geo} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <meshStandardMaterial vertexColors roughness={1} flatShading />
    </mesh>
  )
}

/* Two-pole dome tent: inner tent + fly, both from scaled spheres; poles as tubes. */
function Tent() {
  const colorId = useGear((s) => s.color)
  const fly = useGear((s) => s.fly)
  const hotspot = useGear((s) => s.hotspot)
  const view = useGear((s) => s.view)
  const flyColor = COLORS.find((c) => c.id === colorId)!.fly

  const geo = useMemo(() => {
    const dome = new THREE.SphereGeometry(1, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2)
    const pole = (a: number) => {
      const pts: THREE.Vector3[] = []
      for (let i = 0; i <= 24; i++) {
        const t = (i / 24) * Math.PI
        pts.push(new THREE.Vector3(Math.cos(t) * 1.45 * Math.cos(a), Math.sin(t) * 1.3, Math.cos(t) * 1.45 * Math.sin(a)))
      }
      return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 48, 0.018, 6)
    }
    return { dome, p1: pole(Math.PI / 4), p2: pole(-Math.PI / 4) }
  }, [])

  const flyMat = useRef<THREE.MeshStandardMaterial>(null)
  useFrame((_, dt) => {
    if (flyMat.current) flyMat.current.color.lerp(new THREE.Color(flyColor), 1 - Math.exp(-dt * 4))
  })

  return (
    <group>
      <group scale={1.4}>
      <mesh geometry={geo.dome} scale={[1.3, 1.15, 1.0]} castShadow>
        <meshStandardMaterial color="#e9e6dc" roughness={0.9} flatShading side={THREE.DoubleSide} />
      </mesh>
      <mesh geometry={geo.dome} scale={[1.55, 1.3, 1.25]} visible={fly} castShadow>
        <meshStandardMaterial ref={flyMat} color={flyColor} roughness={0.55} flatShading side={THREE.DoubleSide} transparent opacity={0.96} />
      </mesh>
      <mesh geometry={geo.p1}>
        <meshStandardMaterial color="#b8bcc0" metalness={0.8} roughness={0.3} />
      </mesh>
      <mesh geometry={geo.p2}>
        <meshStandardMaterial color="#b8bcc0" metalness={0.8} roughness={0.3} />
      </mesh>
      {view === 'product' &&
        HOTSPOTS.map((h) => (
          <Html key={h.id} position={h.pos} center zIndexRange={[20, 10]}>
            <button
              type="button"
              onClick={() => setGear({ hotspot: hotspot === h.id ? null : h.id })}
              aria-label={h.name}
              aria-pressed={hotspot === h.id}
              className={`grid h-7 w-7 place-items-center rounded-full border-2 text-xs font-bold transition-transform ${hotspot === h.id ? 'scale-110 border-ink bg-signal text-ink' : 'border-white bg-ink/70 text-white hover:scale-110'}`}
            >
              +
            </button>
          </Html>
        ))}
      </group>
    </group>
  )
}

function Atmosphere() {
  const { scene } = useThree()
  const sun = useRef<THREE.DirectionalLight>(null)
  const hemi = useRef<THREE.HemisphereLight>(null)
  const fog = useMemo(() => new THREE.Fog('#e8b9a4', 30, 220), [])
  scene.fog = fog
  const bg = useMemo(() => new THREE.Color('#f3b99a'), [])
  scene.background = bg
  useFrame((_, dt) => {
    const t = TIMES[getGear().time]
    const k = 1 - Math.exp(-dt * 1.5)
    bg.lerp(new THREE.Color(t.sky), k)
    fog.color.lerp(new THREE.Color(t.fog), k)
    if (sun.current) {
      sun.current.position.lerp(new THREE.Vector3(...t.sun), k)
      sun.current.color.lerp(new THREE.Color(t.light), k)
      sun.current.intensity += (t.intensity - sun.current.intensity) * k
    }
    if (hemi.current) hemi.current.intensity += (t.ambient - hemi.current.intensity) * k
  })
  return (
    <>
      <hemisphereLight ref={hemi} args={['#ffffff', '#3a4232', 0.5]} />
      <directionalLight ref={sun} position={[-20, 4, -10]} intensity={1.6} castShadow shadow-mapSize={[1024, 1024]} shadow-camera-left={-8} shadow-camera-right={8} shadow-camera-top={8} shadow-camera-bottom={-8} />
    </>
  )
}

function NightSky() {
  const time = useGear((s) => s.time)
  return time === 'night' ? <Stars radius={150} depth={40} count={2500} factor={5} fade speed={0.5} /> : null
}

function Rig({ reduced }: { reduced: boolean }) {
  const { camera } = useThree()
  const look = useRef(new THREE.Vector3(0, 0.8, 0))
  const a = useRef(0)
  useFrame((_, raw) => {
    const dt = Math.min(raw, 1 / 20)
    const { view, time } = getGear()
    const k = reduced ? 1 : 1 - Math.exp(-dt * 1.6)
    if (!reduced && view === 'hero') a.current += dt * 0.04
    const wide = view === 'hero'
    const r = wide ? (time === 'climb' ? 22 : 12) : 5.2
    const y = wide ? (time === 'climb' ? 7 : 3.2) : 1.9
    const ang = wide ? a.current + 0.6 : 0.75
    camera.position.lerp(new THREE.Vector3(Math.sin(ang) * r, y, Math.cos(ang) * r), k)
    look.current.lerp(new THREE.Vector3(0, wide ? 1.6 : 0.7, 0), k)
    camera.lookAt(look.current)
  })
  return null
}

export default function OutdoorScene({ reduced, mobile }: { reduced: boolean; mobile: boolean }) {
  return (
    <Canvas shadows={!mobile} dpr={[1, mobile ? 1.5 : 1.75]} camera={{ position: [8, 3.2, 9], fov: 40, near: 0.1, far: 600 }} gl={{ antialias: true }}>
      <PerformanceMonitor />
      <AdaptiveDpr pixelated={false} />
      <Atmosphere />
      <NightSky />
      <Mountains />
      <Tent />
      <Rig reduced={reduced} />
    </Canvas>
  )
}
