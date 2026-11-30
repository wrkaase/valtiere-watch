'use client'

import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { Canvas, useFrame } from '@react-three/fiber'

/* A sheet of silk drifting in a breeze: animated vertex waves + sheen. */
function Sheet({ color, reduced }: { color: string; reduced: boolean }) {
  const mesh = useRef<THREE.Mesh>(null)
  const geo = useMemo(() => new THREE.PlaneGeometry(9, 6, 90, 60), [])
  const base = useMemo(() => Float32Array.from(geo.attributes.position.array as Float32Array), [geo])
  const mat = useMemo(() => new THREE.MeshPhysicalMaterial({ color, roughness: 0.42, sheen: 1, sheenRoughness: 0.3, sheenColor: new THREE.Color('#ffffff'), side: THREE.DoubleSide }), [color])
  const t = useRef(0)
  useFrame((_, dt) => {
    if (!reduced) t.current += dt
    const p = geo.attributes.position as THREE.BufferAttribute
    for (let i = 0; i < p.count; i++) {
      const x = base[i * 3]
      const y = base[i * 3 + 1]
      const z = Math.sin(x * 0.9 + t.current * 0.9) * 0.35 + Math.sin(y * 1.3 + x * 0.4 + t.current * 1.3) * 0.22 + Math.sin(x * 2.1 - t.current * 0.7) * 0.06
      p.setZ(i, z)
    }
    p.needsUpdate = true
    geo.computeVertexNormals()
  })
  return <mesh ref={mesh} geometry={geo} material={mat} rotation={[-0.5, 0.2, 0.15]} />
}

export default function Silk({ color, reduced, active }: { color: string; reduced: boolean; active: boolean }) {
  return (
    <Canvas dpr={[1, 1.5]} frameloop={active ? (reduced ? 'demand' : 'always') : 'never'} camera={{ position: [0, 0, 6], fov: 40 }} gl={{ alpha: true }}>
      <ambientLight intensity={0.35} />
      <directionalLight position={[3, 4, 5]} intensity={2.2} />
      <directionalLight position={[-4, -1, 2]} intensity={0.8} color="#ffe6cc" />
      <Sheet color={color} reduced={reduced} />
    </Canvas>
  )
}
