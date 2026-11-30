'use client'

import { useMemo } from 'react'
import * as THREE from 'three'
import { Canvas } from '@react-three/fiber'
import { AdaptiveDpr, OrbitControls, PerformanceMonitor } from '@react-three/drei'
import Building, { REAL_PALETTE } from '@/kit/arch/Building'
import { ROOMS, roomVolumes, type RoomId } from './data'

/* A walk-around room: drag to look around, scroll/pinch to step closer. The sea glows beyond the glass. */
export default function Room({ room, reduced }: { room: RoomId; reduced: boolean }) {
  const r = ROOMS.find((x) => x.id === room)!
  const volumes = useMemo(() => roomVolumes(room), [room])
  const palette = useMemo(() => ({ ...REAL_PALETTE, plaster: { color: r.wall, rough: 0.95 }, feature: { color: r.accent, rough: 0.8 }, deck: { color: '#b89a76', rough: 0.8 } }), [r])
  return (
    <Canvas key={room} shadows dpr={[1, 1.75]} camera={{ position: [2.2, 1.7, 4.2], fov: 50 }} gl={{ antialias: true }} onCreated={({ gl }) => (gl.toneMapping = THREE.ACESFilmicToneMapping)}>
      <PerformanceMonitor />
      <AdaptiveDpr pixelated={false} />
      <color attach="background" args={['#cfe0e4']} />
      <hemisphereLight args={['#fff4e6', '#8a7a66', 0.9]} />
      <directionalLight position={[2, 5, 8]} intensity={2.2} color="#ffe7c8" castShadow shadow-mapSize={[1024, 1024]} />
      {/* sea and horizon outside the window */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.6, 30]}>
        <planeGeometry args={[200, 50]} />
        <meshStandardMaterial color="#2f6f80" roughness={0.2} metalness={0.3} />
      </mesh>
      <Building volumes={volumes} palette={palette} />
      <OrbitControls target={[0, 1, 0]} enablePan={false} minDistance={1.5} maxDistance={5.5} maxPolarAngle={Math.PI / 2 - 0.05} autoRotate={!reduced} autoRotateSpeed={0.4} />
    </Canvas>
  )
}
