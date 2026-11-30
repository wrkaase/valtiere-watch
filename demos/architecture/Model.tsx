'use client'

import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { AdaptiveDpr, ContactShadows, PerformanceMonitor } from '@react-three/drei'
import Building, { MODEL_PALETTE, Trees } from '@/kit/arch/Building'
import { HOUSE, MATERIALS, SHOTS } from './data'
import { getArch, useArch } from './store'

function Rig({ reduced }: { reduced: boolean }) {
  const { camera } = useThree()
  const look = useRef(new THREE.Vector3())
  useFrame((_, raw) => {
    const dt = Math.min(raw, 1 / 20)
    const shot = SHOTS[getArch().shot] ?? SHOTS.overview
    const k = reduced ? 1 : 1 - Math.exp(-dt * 1.4)
    camera.position.lerp(new THREE.Vector3(...shot.pos), k)
    look.current.lerp(new THREE.Vector3(...shot.look), k)
    camera.lookAt(look.current)
  })
  return null
}

export default function Model({ reduced, mobile }: { reduced: boolean; mobile: boolean }) {
  const matId = useArch((s) => s.material)
  const palette = useMemo(() => {
    const m = MATERIALS.find((x) => x.id === matId) ?? MATERIALS[0]
    return { ...MODEL_PALETTE, feature: { color: m.color, rough: m.rough, metal: m.metal } }
  }, [matId])
  return (
    <Canvas
      shadows={!mobile}
      dpr={[1, mobile ? 1.5 : 1.75]}
      camera={{ position: [26, 24, 26], fov: 30, near: 0.3, far: 300 }}
      gl={{ antialias: true }}
      onCreated={({ gl }) => {
        gl.setClearColor('#f5f4f0')
        gl.toneMapping = THREE.ACESFilmicToneMapping
        gl.toneMappingExposure = 1.1
      }}
    >
      <PerformanceMonitor />
      <AdaptiveDpr pixelated={false} />
      <fog attach="fog" args={['#f5f4f0', 50, 120]} />
      <hemisphereLight args={['#ffffff', '#d8d3c8', 0.9]} />
      <directionalLight position={[18, 26, 12]} intensity={1.9} castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-22} shadow-camera-right={22} shadow-camera-top={22} shadow-camera-bottom={-22} shadow-bias={-0.0005} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.32, 0]} receiveShadow>
        <planeGeometry args={[200, 200]} />
        <meshStandardMaterial color="#efede7" roughness={1} />
      </mesh>
      <Building volumes={HOUSE} palette={palette} edges />
      <Trees at={[[-14, -6, 1.1], [-12, -11, 0.9], [14, -9, 1.2], [12, 6, 0.8], [-16, 4, 1]]} color="#e8e4dc" trunk="#cfc8bb" />
      <ContactShadows position={[0, -0.3, 0]} opacity={0.3} scale={50} blur={2} far={6} />
      <Rig reduced={reduced} />
    </Canvas>
  )
}
