'use client'

import { useRef } from 'react'
import * as THREE from 'three'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { AdaptiveDpr, ContactShadows, Environment, Lightformer, PerformanceMonitor } from '@react-three/drei'
import Car from './Car'
import { getCar, pointer, useCar } from './store'
import type { ViewId } from './data'

type Shot = { pos: [number, number, number]; look: [number, number, number]; turn: number; spin: number; fov: number }

// Camera "shots" for each view. `turn` is the car's yaw; `spin` is idle turntable speed.
const SHOTS: Record<ViewId, Shot> = {
  hero: { pos: [6.2, 1.7, 6.6], look: [0, 0.75, 0], turn: -0.35, spin: 0.05, fov: 32 },
  design: { pos: [-1.2, 0.9, 11.5], look: [-1.2, 0.55, 0], turn: 0, spin: 0, fov: 28 },
  front: { pos: [-7.4, 1.2, 2.8], look: [0, 0.8, 0], turn: 0, spin: 0, fov: 30 },
  rear: { pos: [7.2, 1.7, -3.4], look: [0, 0.7, 1.2], turn: 0, spin: 0, fov: 30 },
  config: { pos: [6.8, 2.6, 7.2], look: [-1.3, 0.4, 1.3], turn: -0.6, spin: 0.08, fov: 30 },
  interior: { pos: [0.62, 1.02, 0.34], look: [-1.6, 0.8, 0.22], turn: 0, spin: 0, fov: 58 },
}
const MOBILE_PULL = 1.35

function Rig({ reduced, mobile }: { reduced: boolean; mobile: boolean }) {
  const car = useRef<THREE.Group>(null)
  const { camera } = useThree()
  const look = useRef(new THREE.Vector3(0, 0.55, 0))
  const yaw = useRef(-0.35)
  const idle = useRef(0)
  const view = useCar((s) => s.view)

  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 1 / 20)
    const shot = SHOTS[getCar().view]
    const k = reduced ? 1 : 1 - Math.exp(-dt * 2.2)
    const pull = mobile && shot !== SHOTS.interior ? MOBILE_PULL : 1
    const px = reduced ? 0 : pointer.x * 0.35
    const py = reduced ? 0 : pointer.y * 0.15
    camera.position.x += (shot.pos[0] * pull + px - camera.position.x) * k
    camera.position.y += (shot.pos[1] * (pull > 1 ? 1.15 : 1) + py - camera.position.y) * k
    camera.position.z += (shot.pos[2] * pull - camera.position.z) * k
    look.current.lerp(new THREE.Vector3(...shot.look), k)
    camera.lookAt(look.current)
    const pc = camera as THREE.PerspectiveCamera
    pc.fov += (shot.fov - pc.fov) * k
    pc.updateProjectionMatrix()

    if (!reduced) idle.current += dt * shot.spin
    if (!pointer.dragging) pointer.drag *= Math.exp(-dt * 0.6)
    yaw.current += (shot.turn + idle.current + pointer.drag - yaw.current) * k
    if (shot.spin === 0) idle.current += (0 - idle.current) * k
    if (car.current) car.current.rotation.y = yaw.current
  })

  return (
    <group ref={car}>
      <Car cabinVisible={view !== 'interior'} />
    </group>
  )
}

export default function Stage({ reduced, mobile }: { reduced: boolean; mobile: boolean }) {
  return (
    <Canvas
      shadows={!mobile}
      dpr={[1, mobile ? 1.5 : 1.75]}
      camera={{ position: [5.2, 1.5, 5.6], fov: 32, near: 0.05, far: 80 }}
      gl={{ antialias: true, powerPreference: 'high-performance' }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping
        gl.toneMappingExposure = 1
        gl.setClearColor('#e9e7e2')
      }}
    >
      <PerformanceMonitor />
      <AdaptiveDpr pixelated={false} />
      <fog attach="fog" args={['#e9e7e2', 12, 30]} />
      <hemisphereLight args={['#ffffff', '#cfcac0', 0.6]} />
      <directionalLight position={[4, 8, 5]} intensity={1.6} castShadow shadow-mapSize={[1024, 1024]} />
      <Environment resolution={256} frames={1}>
        <color attach="background" args={['#d9d6cf']} />
        <Lightformer form="rect" intensity={3} position={[0, 6, 0]} rotation-x={Math.PI / 2} scale={[12, 4, 1]} />
        <Lightformer form="rect" intensity={1.6} position={[-6, 1.5, 0]} rotation-y={Math.PI / 2} scale={[10, 1.2, 1]} />
        <Lightformer form="rect" intensity={1.6} position={[6, 1.5, 0]} rotation-y={-Math.PI / 2} scale={[10, 1.2, 1]} />
        <Lightformer form="rect" intensity={0.8} color="#ffe8d0" position={[0, 1, 6]} scale={[10, 1, 1]} />
      </Environment>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.07, 0]} receiveShadow>
        <circleGeometry args={[40, 64]} />
        <meshStandardMaterial color="#e3e0da" roughness={0.9} />
      </mesh>
      <ContactShadows position={[0, -0.06, 0]} opacity={0.55} scale={10} blur={2.2} far={2} />
      <Rig reduced={reduced} mobile={mobile} />
    </Canvas>
  )
}
