'use client'

import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { Canvas, useFrame } from '@react-three/fiber'
import { AdaptiveDpr, ContactShadows, OrbitControls, PerformanceMonitor } from '@react-three/drei'
import { Trees } from '@/kit/arch/Building'

export type Feature = 'patio' | 'beds' | 'trees' | 'path' | 'lights' | 'water'

/* A small isometric backyard. Each feature grows in/out when toggled. */
function Grow({ on, children }: { on: boolean; children: React.ReactNode }) {
  const g = useRef<THREE.Group>(null)
  useFrame((_, dt) => {
    if (!g.current) return
    const s = g.current.scale.y + ((on ? 1 : 0.0001) - g.current.scale.y) * (1 - Math.exp(-dt * 6))
    g.current.scale.set(1, s, 1)
    g.current.visible = s > 0.01
  })
  return (
    <group ref={g} scale={[1, on ? 1 : 0.0001, 1]}>
      {children}
    </group>
  )
}

export default function Yard({ features, reduced }: { features: Record<Feature, boolean>; reduced: boolean }) {
  const pavers = useMemo(() => {
    const out: [number, number][] = []
    for (let x = 0; x < 5; x++) for (let z = 0; z < 4; z++) out.push([x * 0.82 - 1.6, z * 0.82 - 1.2])
    return out
  }, [])
  return (
    <Canvas shadows dpr={[1, 1.75]} camera={{ position: [9, 8, 9], fov: 35 }} gl={{ antialias: true }}>
      <PerformanceMonitor />
      <AdaptiveDpr pixelated={false} />
      <color attach="background" args={['#eef0e6']} />
      <hemisphereLight args={['#ffffff', '#9aa685', 0.9]} />
      <directionalLight position={[6, 10, 4]} intensity={2} castShadow shadow-mapSize={[1024, 1024]} />
      {/* lawn + fence + house wall */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[12, 10]} />
        <meshStandardMaterial color="#7fa05a" roughness={1} />
      </mesh>
      <mesh position={[0, 1.2, -5]} receiveShadow castShadow>
        <boxGeometry args={[12, 2.4, 0.2]} />
        <meshStandardMaterial color="#e9e2d4" />
      </mesh>
      {[-6, 6].map((x) => (
        <mesh key={x} position={[x, 0.6, 0]} castShadow>
          <boxGeometry args={[0.1, 1.2, 10]} />
          <meshStandardMaterial color="#8a6a4a" />
        </mesh>
      ))}
      <Grow on={features.patio}>
        {pavers.map(([x, z], i) => (
          <mesh key={i} position={[x - 2.6, 0.04, z - 2.6]} receiveShadow castShadow>
            <boxGeometry args={[0.76, 0.08, 0.76]} />
            <meshStandardMaterial color={i % 3 ? '#cfc6b4' : '#bfb5a1'} />
          </mesh>
        ))}
        <mesh position={[-2.6, 0.35, -2.4]} castShadow>
          <boxGeometry args={[1.4, 0.06, 0.8]} />
          <meshStandardMaterial color="#6b4a32" />
        </mesh>
      </Grow>
      <Grow on={features.path}>
        {[0, 1, 2, 3, 4].map((i) => (
          <mesh key={i} position={[0.4 + i * 0.5, 0.03, -1 + i * 1.1]} rotation={[0, i * 0.4, 0]} receiveShadow>
            <cylinderGeometry args={[0.32, 0.32, 0.06, 7]} />
            <meshStandardMaterial color="#c4bba8" />
          </mesh>
        ))}
      </Grow>
      <Grow on={features.beds}>
        {[
          [3.6, -3.4, 4, 1.4],
          [-4.4, 2.6, 2.4, 3],
        ].map(([x, z, w, d], i) => (
          <group key={i} position={[x, 0, z]}>
            <mesh position={[0, 0.15, 0]} receiveShadow castShadow>
              <boxGeometry args={[w, 0.3, d]} />
              <meshStandardMaterial color="#5a3e2b" />
            </mesh>
            {Array.from({ length: 7 }).map((_, j) => (
              <mesh key={j} position={[((j % 4) - 1.5) * (w / 4.5), 0.5, (Math.floor(j / 4) - 0.5) * (d / 2.5)]} castShadow>
                <icosahedronGeometry args={[0.28, 0]} />
                <meshStandardMaterial color={['#4f7a3a', '#c98bb0', '#e6c35a', '#6b8f4a'][j % 4]} flatShading />
              </mesh>
            ))}
          </group>
        ))}
      </Grow>
      <Grow on={features.trees}>
        <Trees at={[[4.2, 2.8, 1.1], [-4.6, -3.6, 0.9], [4.8, -1, 0.7]]} color="#4d7340" />
      </Grow>
      <Grow on={features.water}>
        <mesh position={[2.4, 0.06, 2.2]} receiveShadow>
          <cylinderGeometry args={[1.1, 1.1, 0.1, 32]} />
          <meshStandardMaterial color="#5b8fa0" roughness={0.1} metalness={0.2} />
        </mesh>
      </Grow>
      <Grow on={features.lights}>
        {[
          [-1, -0.2],
          [1.8, 1.2],
          [-3.4, 0.8],
          [3.4, -1.8],
        ].map(([x, z], i) => (
          <group key={i} position={[x, 0, z]}>
            <mesh position={[0, 0.3, 0]}>
              <cylinderGeometry args={[0.04, 0.04, 0.6, 8]} />
              <meshStandardMaterial color="#2a2a2a" />
            </mesh>
            <mesh position={[0, 0.62, 0]}>
              <sphereGeometry args={[0.09, 12, 8]} />
              <meshStandardMaterial color="#fff1c4" emissive="#ffd27a" emissiveIntensity={2} />
            </mesh>
          </group>
        ))}
      </Grow>
      <ContactShadows position={[0, 0.01, 0]} opacity={0.3} scale={14} blur={2} far={3} />
      <OrbitControls enablePan={false} minDistance={8} maxDistance={20} maxPolarAngle={1.2} autoRotate={!reduced} autoRotateSpeed={0.3} />
    </Canvas>
  )
}
