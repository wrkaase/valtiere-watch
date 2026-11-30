'use client'

import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { RoundedBox } from '@react-three/drei'
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { INTERIORS, PAINTS } from './data'
import { useCar } from './store'

/* Procedural coupe. Lengths in metres-ish; the car faces −X. */

/** Extrusions are non-indexed, which shades flat. Weld vertices so the paint reflects smoothly. */
function smooth(g: THREE.BufferGeometry, tumble: number, from: number, to: number) {
  g.deleteAttribute('normal')
  g.deleteAttribute('uv')
  const m = mergeVertices(g, 1e-4)
  // Sculpt: taper the plan toward nose and tail, and pull the sides in as they rise (tumblehome).
  const p = m.attributes.position as THREE.BufferAttribute
  const ss = THREE.MathUtils.smoothstep
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i)
    const y = p.getY(i)
    const plan = 1 - 0.16 * ss(Math.abs(x), 1.5, 2.5) - (x < 0 ? 0.05 * ss(-x, 1.8, 2.5) : 0)
    const tumbleK = 1 - tumble * ss(y, from, to)
    p.setZ(i, p.getZ(i) * plan * tumbleK)
  }
  m.computeVertexNormals()
  return m
}

function bodyGeometry() {
  const s = new THREE.Shape()
  s.moveTo(2.28, 0.3)
  s.lineTo(1.92, 0.3)
  s.absarc(1.45, 0.3, 0.47, 0, Math.PI, false) // rear arch
  s.lineTo(-0.98, 0.3)
  s.absarc(-1.45, 0.3, 0.47, 0, Math.PI, false) // front arch
  s.lineTo(-2.22, 0.3)
  s.bezierCurveTo(-2.4, 0.32, -2.42, 0.52, -2.36, 0.62) // nose
  s.bezierCurveTo(-2.2, 0.74, -1.6, 0.8, -0.9, 0.86) // hood
  s.lineTo(1.6, 0.9) // beltline
  s.bezierCurveTo(2.1, 0.92, 2.3, 0.9, 2.36, 0.82) // ducktail
  s.bezierCurveTo(2.42, 0.64, 2.38, 0.4, 2.28, 0.3)
  const g = new THREE.ExtrudeGeometry(s, { depth: 1.66, bevelEnabled: true, bevelSize: 0.12, bevelThickness: 0.14, bevelSegments: 10, curveSegments: 64 })
  g.translate(0, 0, -0.83)
  return smooth(g, 0.1, 0.55, 0.95)
}

function cabinGeometry() {
  const s = new THREE.Shape()
  s.moveTo(-0.95, 0.84)
  s.bezierCurveTo(-0.55, 1.08, -0.2, 1.26, 0.25, 1.28) // windshield → roof
  s.bezierCurveTo(0.8, 1.29, 1.2, 1.18, 1.95, 0.9) // fastback
  s.lineTo(-0.95, 0.84)
  const g = new THREE.ExtrudeGeometry(s, { depth: 1.06, bevelEnabled: true, bevelSize: 0.1, bevelThickness: 0.16, bevelSegments: 8, curveSegments: 48 })
  g.translate(0, 0, -0.53)
  return smooth(g, 0.32, 0.85, 1.3)
}

function Wheel({ x, z, forged, tireMat, rimMat, capMat, caliperMat }: { x: number; z: number; forged: boolean; tireMat: THREE.Material; rimMat: THREE.Material; capMat: THREE.Material; caliperMat: THREE.Material }) {
  const spin = useRef<THREE.Group>(null)
  const side = Math.sign(z)
  useFrame((_, dt) => {
    if (spin.current) spin.current.rotation.z -= dt * 0.6 // rolling slowly on the turntable
  })
  return (
    <group position={[x, 0.3, z]}>
      <mesh material={caliperMat} position={[-0.16, 0.12, -side * 0.05]} rotation={[Math.PI / 2, 0, 0]}>
        <boxGeometry args={[0.22, 0.08, 0.14]} />
      </mesh>
      <group ref={spin}>
        <mesh material={tireMat} castShadow>
          <torusGeometry args={[0.36, 0.09, 20, 64]} />
        </mesh>
        <mesh material={rimMat} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.3, 0.3, 0.2, 48, 1, true]} />
        </mesh>
        <group position={[0, 0, side * 0.09]}>
          {forged ? (
            <>
              {[0, 1, 2, 3, 4].map((i) => (
                <mesh key={i} material={rimMat} rotation={[0, 0, (i / 5) * Math.PI * 2]} position={[0, 0, 0]}>
                  <boxGeometry args={[0.07, 0.58, 0.04]} />
                </mesh>
              ))}
              <mesh material={capMat} rotation={[Math.PI / 2, 0, 0]}>
                <cylinderGeometry args={[0.06, 0.06, 0.06, 24]} />
              </mesh>
            </>
          ) : (
            <>
              <mesh material={capMat} rotation={[Math.PI / 2, 0, 0]}>
                <cylinderGeometry args={[0.29, 0.29, 0.03, 48]} />
              </mesh>
              {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
                <mesh key={i} material={rimMat} rotation={[0, 0, (i / 8) * Math.PI * 2]} position={[0, 0, side * 0.02]}>
                  <boxGeometry args={[0.012, 0.5, 0.01]} />
                </mesh>
              ))}
            </>
          )}
        </group>
      </group>
    </group>
  )
}

function Interior({ seat, trim, screen }: { seat: THREE.Material; trim: THREE.Material; screen: THREE.Material }) {
  return (
    <group>
      {[0.34, -0.34].map((z) => (
        <group key={z} position={[0.25, 0.42, z]}>
          <RoundedBox args={[0.5, 0.14, 0.48]} radius={0.06} material={seat} />
          <RoundedBox args={[0.14, 0.62, 0.46]} radius={0.06} material={seat} position={[0.3, 0.3, 0]} rotation={[0, 0, -0.22]} />
        </group>
      ))}
      {/* dashboard */}
      <RoundedBox args={[0.42, 0.16, 1.5]} radius={0.05} material={trim} position={[-0.68, 0.78, 0]} />
      <mesh material={screen} position={[-0.47, 0.88, 0.05]} rotation={[0, -Math.PI / 2, 0.08]}>
        <planeGeometry args={[0.9, 0.16]} />
      </mesh>
      {/* steering wheel */}
      <group position={[-0.42, 0.78, 0.34]} rotation={[0, Math.PI / 2, 0.28]}>
        <mesh material={trim} rotation={[0, 0, 0]}>
          <torusGeometry args={[0.16, 0.02, 12, 40]} />
        </mesh>
        <mesh material={trim}>
          <boxGeometry args={[0.3, 0.03, 0.02]} />
        </mesh>
      </group>
      {/* centre console */}
      <RoundedBox args={[0.9, 0.18, 0.16]} radius={0.04} material={trim} position={[-0.1, 0.42, 0]} />
    </group>
  )
}

export default function Car({ cabinVisible }: { cabinVisible: boolean }) {
  const paintId = useCar((s) => s.paint)
  const wheel = useCar((s) => s.wheel)
  const interiorId = useCar((s) => s.interior)

  const geo = useMemo(() => ({ body: bodyGeometry(), cabin: cabinGeometry() }), [])
  const mats = useMemo(
    () => ({
      paint: new THREE.MeshPhysicalMaterial({ color: '#3b3d42', metalness: 0.55, roughness: 0.38, clearcoat: 1, clearcoatRoughness: 0.06, envMapIntensity: 1.3 }),
      glass: new THREE.MeshPhysicalMaterial({ color: '#0c0f12', metalness: 0.2, roughness: 0.05, clearcoat: 1, transparent: true, opacity: 0.82, envMapIntensity: 1.6 }),
      trimDark: new THREE.MeshStandardMaterial({ color: '#101113', metalness: 0.3, roughness: 0.6 }),
      tire: new THREE.MeshStandardMaterial({ color: '#141414', roughness: 0.85 }),
      rim: new THREE.MeshPhysicalMaterial({ color: '#b9bcc0', metalness: 1, roughness: 0.22, envMapIntensity: 1.3 }),
      cap: new THREE.MeshPhysicalMaterial({ color: '#3a3d42', metalness: 0.9, roughness: 0.25, envMapIntensity: 1.4 }),
      caliper: new THREE.MeshStandardMaterial({ color: '#e2531d', roughness: 0.4 }),
      ledFront: new THREE.MeshStandardMaterial({ color: '#ffffff', emissive: '#f4f7ff', emissiveIntensity: 2.5 }),
      ledRear: new THREE.MeshStandardMaterial({ color: '#ff3a2a', emissive: '#ff2a1a', emissiveIntensity: 2.2 }),
      seat: new THREE.MeshStandardMaterial({ color: '#bdb6aa', roughness: 0.7 }),
      trim: new THREE.MeshStandardMaterial({ color: '#5a3f2a', roughness: 0.5 }),
      screen: new THREE.MeshStandardMaterial({ color: '#0b1a26', emissive: '#4aa3ff', emissiveIntensity: 0.6 }),
    }),
    [],
  )
  useEffect(() => () => Object.values(mats).forEach((m) => m.dispose()), [mats])

  const target = useRef({ color: new THREE.Color('#3b3d42'), metal: 0.55, rough: 0.38 })
  useEffect(() => {
    const p = PAINTS.find((x) => x.id === paintId) ?? PAINTS[0]
    target.current = { color: new THREE.Color(p.hex), metal: p.metal, rough: p.rough }
  }, [paintId])
  useEffect(() => {
    const i = INTERIORS.find((x) => x.id === interiorId) ?? INTERIORS[0]
    mats.seat.color.set(i.seat)
    mats.trim.color.set(i.trim)
  }, [interiorId, mats])

  useFrame((_, dt) => {
    const k = 1 - Math.exp(-dt * 4)
    const t = target.current
    mats.paint.color.lerp(t.color, k)
    mats.paint.metalness += (t.metal - mats.paint.metalness) * k
    mats.paint.roughness += (t.rough - mats.paint.roughness) * k
  })

  return (
    <group position={[0, 0.06, 0]}>
      <mesh geometry={geo.body} material={mats.paint} castShadow receiveShadow />
      <mesh geometry={geo.cabin} material={mats.glass} visible={cabinVisible} />
      {/* underbody + sills */}
      <mesh material={mats.trimDark} position={[0, 0.26, 0]}>
        <boxGeometry args={[4.3, 0.1, 1.86]} />
      </mesh>
      {/* the single shoulder line, both sides */}
      {[0.99, -0.99].map((z) => (
        <mesh key={z} material={mats.rim} position={[0.05, 0.8, z]}>
          <boxGeometry args={[3.9, 0.012, 0.012]} />
        </mesh>
      ))}
      {/* light bars */}
      <mesh material={mats.ledFront} position={[-2.41, 0.6, 0]}>
        <boxGeometry args={[0.02, 0.025, 1.6]} />
      </mesh>
      <mesh material={mats.ledRear} position={[2.43, 0.74, 0]}>
        <boxGeometry args={[0.02, 0.03, 1.72]} />
      </mesh>
      <Interior seat={mats.seat} trim={mats.trim} screen={mats.screen} />
      {[
        [-1.45, 0.86],
        [-1.45, -0.86],
        [1.45, 0.86],
        [1.45, -0.86],
      ].map(([x, z]) => (
        <Wheel key={`${x}${z}`} x={x} z={z} forged={wheel === 'forged'} tireMat={mats.tire} rimMat={mats.rim} capMat={mats.cap} caliperMat={mats.caliper} />
      ))}
    </group>
  )
}
