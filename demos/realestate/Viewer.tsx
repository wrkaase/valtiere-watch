'use client'

import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { AdaptiveDpr, ContactShadows, PerformanceMonitor, Sky } from '@react-three/drei'
import Building, { REAL_PALETTE, Trees } from '@/kit/arch/Building'
import { HOUSE, SHOTS } from './data'
import { getEstate, useEstate } from './store'

function Rig({ reduced }: { reduced: boolean }) {
  const { camera } = useThree()
  const look = useRef(new THREE.Vector3(0, 2, 0))
  const t = useRef(0)
  useFrame((_, raw) => {
    const dt = Math.min(raw, 1 / 20)
    const shot = SHOTS[getEstate().shot]
    const k = reduced ? 1 : 1 - Math.exp(-dt * 1.6)
    t.current += dt
    // a slow drift keeps still views alive, like a camera on a slider
    const drift = reduced ? 0 : Math.sin(t.current * 0.15) * 1.2
    camera.position.x += (shot.pos[0] + drift - camera.position.x) * k
    camera.position.y += (shot.pos[1] - camera.position.y) * k
    camera.position.z += (shot.pos[2] - camera.position.z) * k
    look.current.lerp(new THREE.Vector3(...shot.look), k)
    camera.lookAt(look.current)
  })
  return null
}

function Land() {
  // A gently falling hillside built from a displaced plane.
  const geo = useMemo(() => {
    const g = new THREE.PlaneGeometry(220, 220, 80, 80)
    const p = g.attributes.position as THREE.BufferAttribute
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i)
      const y = p.getY(i) // becomes −z after rotation
      const fall = y < -14 ? (y + 14) * 0.22 : 0 // terrain drops away toward the view (west)
      const noise = Math.sin(x * 0.11) * Math.cos(y * 0.09) * 0.9 + Math.sin(x * 0.03 + y * 0.05) * 1.6
      const flat = Math.abs(x) < 18 && y > -14 && y < 10 ? 0 : 1 // building pad
      p.setZ(i, fall + noise * flat * 0.6)
    }
    g.computeVertexNormals()
    return g
  }, [])
  return (
    <mesh geometry={geo} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <meshStandardMaterial color="#8c8a64" roughness={1} />
    </mesh>
  )
}

export default function Viewer({ reduced, mobile }: { reduced: boolean; mobile: boolean }) {
  const room = useEstate((s) => s.room)
  const level = useEstate((s) => s.level)
  // Showing the ground-floor plan lifts the upper floor out of the way.
  const explode = level === 0 ? 14 : 0
  return (
    <Canvas
      shadows={!mobile}
      dpr={[1, mobile ? 1.5 : 1.75]}
      camera={{ position: [30, 20, 32], fov: 32, near: 0.5, far: 400 }}
      gl={{ antialias: true }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping
        gl.toneMappingExposure = 0.95
      }}
    >
      <PerformanceMonitor />
      <AdaptiveDpr pixelated={false} />
      <Sky sunPosition={[-40, 6, 60]} turbidity={6} rayleigh={2.2} mieCoefficient={0.006} mieDirectionalG={0.85} />
      <fog attach="fog" args={['#d9c3a5', 60, 200]} />
      <hemisphereLight args={['#ffe9cc', '#5a5440', 0.55]} />
      <directionalLight position={[-30, 18, 40]} intensity={2.2} color="#ffc98f" castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-30} shadow-camera-right={30} shadow-camera-top={30} shadow-camera-bottom={-30} />
      <Land />
      <Building volumes={HOUSE} palette={REAL_PALETTE} highlight={room} explode={explode} />
      <Trees
        at={[
          [-22, -8, 1.3],
          [-19, -14, 1],
          [16, -10, 1.2],
          [20, 4, 0.9],
          [14, 14, 1.1],
          [-26, 6, 1.1],
          [6, -16, 1.4],
          [-8, -15, 1.2],
        ]}
        color="#56603f"
      />
      <ContactShadows position={[0, 0.02, 0]} opacity={0.4} scale={60} blur={2.5} far={8} />
      <Rig reduced={reduced} />
    </Canvas>
  )
}
