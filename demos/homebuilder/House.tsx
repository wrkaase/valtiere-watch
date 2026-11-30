'use client'

import { useMemo } from 'react'
import { Canvas } from '@react-three/fiber'
import { AdaptiveDpr, ContactShadows, OrbitControls, PerformanceMonitor } from '@react-three/drei'
import Building, { REAL_PALETTE, MODEL_PALETTE, Trees } from '@/kit/arch/Building'
import { FINISHES, planVolumes, type FinishId, type PlanId } from './data'

export default function House({ plan, finish, reveal, model, reduced }: { plan: PlanId; finish: FinishId; reveal: number; model: boolean; reduced: boolean }) {
  const volumes = useMemo(() => planVolumes(plan), [plan])
  const f = FINISHES.find((x) => x.id === finish)!
  const showWhiteModel = model || reveal < 0.7
  const palette = useMemo(() => ({ ...(showWhiteModel ? MODEL_PALETTE : REAL_PALETTE), feature: showWhiteModel ? MODEL_PALETTE.feature : { color: f.color, rough: f.rough } }), [showWhiteModel, f])
  return (
    <Canvas shadows dpr={[1, 1.75]} camera={{ position: [16, 11, 18], fov: 32 }} gl={{ antialias: true }}>
      <PerformanceMonitor />
      <AdaptiveDpr pixelated={false} />
      <color attach="background" args={['#ece8df']} />
      <hemisphereLight args={['#ffffff', '#a8a28f', 0.9]} />
      <directionalLight position={[10, 16, 8]} intensity={2.2} castShadow shadow-mapSize={[1024, 1024]} shadow-camera-left={-14} shadow-camera-right={14} shadow-camera-top={14} shadow-camera-bottom={-14} />
      <group position={[0, -1.5, 0]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <circleGeometry args={[16, 64]} />
          <meshStandardMaterial color={showWhiteModel ? '#e6e1d6' : '#a9b089'} roughness={1} />
        </mesh>
        <Building volumes={volumes} palette={palette} reveal={reveal} edges={showWhiteModel} />
        {reveal > 0.95 && <Trees at={[[-8, -4, 1.2], [8, -5, 1], [-7, 6, 0.9], [9, 4, 1.1]]} color={showWhiteModel ? '#e9e4da' : '#5b7046'} />}
        <ContactShadows position={[0, 0.02, 0]} opacity={0.3} scale={30} blur={2} far={6} />
      </group>
      <OrbitControls enablePan={false} minDistance={14} maxDistance={40} maxPolarAngle={1.3} autoRotate={!reduced} autoRotateSpeed={0.35} />
    </Canvas>
  )
}
