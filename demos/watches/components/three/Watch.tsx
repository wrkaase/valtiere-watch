'use client'

import { useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import * as THREE from 'three'
import { useFrame, type ThreeEvent } from '@react-three/fiber'
import { Html, RoundedBox } from '@react-three/drei'
import gsap from 'gsap'
import { PARTS, PART_ORDER, type PartId } from '@/demos/watches/lib/parts'
import { getUI, rt, setUI, useUI } from '@/demos/watches/lib/store'
import { variantById, type StrapId, type VariantId } from '@/demos/watches/lib/variants'
import {
  bridgeGeometry,
  brushedTexture,
  dialTexture,
  gearGeometry,
  handGeometry,
  latheZ,
  leatherTexture,
  sectorGeometry,
  strapCurve,
  strapGeometry,
  stripesTexture,
} from './geometry'
import { finishTargets, makeMaterial, type MatKind } from './materials'

/* ── Material factory: one material per (part, kind) so highlights stay per-part ── */

class MaterialBank {
  byPart = new Map<PartId, THREE.Material[]>()
  all: THREE.Material[] = []
  private cache = new Map<string, THREE.Material>()
  constructor(private maps: { brushed: THREE.Texture; stripes: THREE.Texture; leather: THREE.Texture }) {}
  get(part: PartId, kind: MatKind) {
    const key = `${part}:${kind}`
    let m = this.cache.get(key)
    if (!m) {
      m = makeMaterial(kind, this.maps)
      this.cache.set(key, m)
      this.all.push(m)
      const list = this.byPart.get(part) ?? []
      list.push(m)
      this.byPart.set(part, list)
    }
    return m
  }
  dispose() {
    this.all.forEach((m) => m.dispose())
  }
}

const HIGHLIGHT = new THREE.Color('#c8a46b')
const BLACK = new THREE.Color('#000000')

/* ── Part wrapper: explode offset, hover, exploded-view callout ── */

function Part({ id, order, children }: { id: PartId; order: number; children: ReactNode }) {
  const ref = useRef<THREE.Group>(null)
  const label = useRef<HTMLDivElement>(null)
  const info = PARTS[id]

  useFrame(() => {
    const g = ref.current
    if (!g) return
    // staggered explode: outer parts lead, inner parts follow
    const raw = THREE.MathUtils.clamp(rt.live.explode * 1.35 - order * 0.03, 0, 1)
    const e = raw * raw * (3 - 2 * raw)
    g.position.set(info.explode[0] * e, info.explode[1] * e, info.explode[2] * e)
    if (label.current) {
      const vis = THREE.MathUtils.clamp((rt.live.labels - 0.6) * 2.5, 0, 1) * THREE.MathUtils.clamp((e - 0.85) * 6.7, 0, 1)
      label.current.style.opacity = vis.toFixed(3)
      label.current.style.visibility = vis > 0.01 ? 'visible' : 'hidden'
    }
  })

  const over = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation()
    setUI({ hovered: id })
    document.body.style.cursor = 'pointer'
  }
  const out = () => {
    if (getUI().hovered === id) setUI({ hovered: null })
    document.body.style.cursor = ''
  }

  return (
    <group ref={ref} onPointerOver={over} onPointerOut={out}>
      {children}
      {info.side !== 'none' && (
        <Html position={info.labelAt} zIndexRange={[20, 10]} style={{ pointerEvents: 'none' }}>
          <div ref={label} aria-hidden="true" style={{ opacity: 0, visibility: 'hidden' }}>
            <Callout name={info.name} side={info.side} lift={info.lift} />
          </div>
        </Html>
      )}
    </group>
  )
}

function Callout({ name, side, lift }: { name: string; side: 'up' | 'down' | 'right'; lift: number }) {
  const text = (
    <span className="font-display block text-xs tracking-[0.14em] whitespace-nowrap text-[#f1ece2] uppercase sm:text-sm">{name}</span>
  )
  const dot = <span className="block h-1.5 w-1.5 shrink-0 rounded-full bg-[#dcc394] shadow-[0_0_10px_#dcc394]" />
  if (side === 'right') {
    return (
      <div className="flex -translate-y-1/2 items-center gap-2">
        {dot}
        <span className="block h-px w-8 bg-gradient-to-r from-[#dcc394] to-transparent" />
        {text}
      </div>
    )
  }
  const line = <span className="block w-px bg-gradient-to-b from-transparent to-[#dcc394]" style={{ height: lift }} />
  return side === 'up' ? (
    <div className="flex -translate-x-1/2 -translate-y-full flex-col items-center gap-1.5">
      {text}
      {line}
      {dot}
    </div>
  ) : (
    <div className="flex -translate-x-1/2 flex-col items-center gap-1.5">
      {dot}
      <span className="block w-px bg-gradient-to-t from-transparent to-[#dcc394]" style={{ height: lift }} />
      {text}
    </div>
  )
}

/* ── The watch ── */

export default function Watch() {
  const variantId = useUI((s) => s.variant)
  const strapId = useUI((s) => s.strap)
  const hovered = useUI((s) => s.hovered)
  const reduced = useUI((s) => s.reducedMotion)

  // The finish actually shown switches halfway through the swap spin.
  const [applied, setApplied] = useState<{ variant: VariantId; strap: StrapId }>({ variant: variantId, strap: strapId })
  const prev = useRef({ variant: variantId, strap: strapId })
  useEffect(() => {
    if (prev.current.variant === variantId && prev.current.strap === strapId) return
    prev.current = { variant: variantId, strap: strapId }
    if (reduced) {
      setApplied({ variant: variantId, strap: strapId })
      return
    }
    const tl = gsap.timeline()
    tl.to(rt.swap, { spin: `+=${Math.PI * 2}`, duration: 1.5, ease: 'power3.inOut' })
    tl.call(() => setApplied({ variant: variantId, strap: strapId }), [], 0.75) // halfway: the caseback faces the viewer, so the dial swap is hidden
    return () => {
      tl.kill()
    }
  }, [variantId, strapId, reduced])

  const maps = useMemo(
    () => ({ brushed: brushedTexture(), stripes: stripesTexture(), leather: leatherTexture() }),
    [],
  )
  const bank = useMemo(() => new MaterialBank(maps), [maps])
  useEffect(() => () => {
    bank.dispose()
    Object.values(maps).forEach((t) => t.dispose())
  }, [bank, maps])

  const variant = variantById(applied.variant)
  const dialMaps = useMemo(() => {
    const m = new Map<VariantId, THREE.Texture>()
    return m
  }, [])
  const dialMap = useMemo(() => {
    let t = dialMaps.get(variant.id)
    if (!t) {
      t = dialTexture(variant.dial)
      dialMaps.set(variant.id, t)
    }
    return t
  }, [variant, dialMaps])
  useEffect(() => () => dialMaps.forEach((t) => t.dispose()), [dialMaps])

  const dialMat = bank.get('dial', 'dial') as THREE.MeshPhysicalMaterial
  useLayoutEffect(() => {
    dialMat.map = dialMap
    dialMat.needsUpdate = true
  }, [dialMat, dialMap])

  // Smooth re-finishing + hover highlight
  const targets = useMemo(() => finishTargets(variant), [variant])
  useFrame((_, dt) => {
    const k = 1 - Math.exp(-dt * 5)
    for (const m of bank.all) {
      const kind = m.userData.kind as MatKind
      const t = targets[kind]
      const sm = m as THREE.MeshStandardMaterial
      if (t) {
        sm.color.lerp(t.color, k)
        sm.roughness += (t.roughness - sm.roughness) * k
      }
    }
    bank.byPart.forEach((mats, part) => {
      const on = hovered === part
      for (const m of mats) {
        const sm = m as THREE.MeshStandardMaterial
        sm.emissive.lerp(on ? HIGHLIGHT : BLACK, 1 - Math.exp(-dt * 8))
        sm.emissiveIntensity = 0.35
      }
    })
  })

  const M = (part: PartId, kind: MatKind) => bank.get(part, kind)
  const order = (id: PartId) => PART_ORDER.indexOf(id)

  return (
    <group>
      <Part id="strap" order={order('strap')}>
        <Straps leather={M('strap', 'leather')} metal={M('strap', 'metal')} dark={M('strap', 'dark')} bracelet={applied.strap === 'bracelet'} />
      </Part>
      <Part id="caseback" order={order('caseback')}>
        <Caseback metal={M('caseback', 'metal')} glass={M('caseback', 'glass')} />
      </Part>
      <Part id="rotor" order={order('rotor')}>
        <Rotor gilt={M('rotor', 'gilt')} rhodium={M('rotor', 'rhodium')} ruby={M('rotor', 'ruby')} reduced={reduced} />
      </Part>
      <Part id="balance" order={order('balance')}>
        <Balance gilt={M('balance', 'gilt')} rhodium={M('balance', 'rhodium')} ruby={M('balance', 'ruby')} reduced={reduced} />
      </Part>
      <Part id="gears" order={order('gears')}>
        <Gears gilt={M('gears', 'gilt')} rhodium={M('gears', 'rhodium')} reduced={reduced} />
      </Part>
      <Part id="mainplate" order={order('mainplate')}>
        <Mainplate rhodium={M('mainplate', 'rhodium')} ruby={M('mainplate', 'ruby')} dark={M('mainplate', 'dark')} />
      </Part>
      <Part id="case" order={order('case')}>
        <Case metal={M('case', 'metal')} polished={M('case', 'polished')} />
      </Part>
      <Part id="crown" order={order('crown')}>
        <Crown metal={M('crown', 'polished')} gold={M('crown', 'gold')} />
      </Part>
      <Part id="dial" order={order('dial')}>
        <Dial dial={dialMat} polished={M('dial', 'polished')} lume={M('dial', 'lume')} />
      </Part>
      <Part id="hands" order={order('hands')}>
        <Hands hands={M('hands', 'hands')} gold={M('hands', 'gold')} lume={M('hands', 'lume')} reduced={reduced} />
      </Part>
      <Part id="bezel" order={order('bezel')}>
        <Bezel polished={M('bezel', 'polished')} />
      </Part>
      <Part id="crystal" order={order('crystal')}>
        <Crystal glass={M('crystal', 'glass')} />
      </Part>
    </group>
  )
}

/* ── Components of the watch ─────────────────────────────────── */

function Case({ metal, polished }: { metal: THREE.Material; polished: THREE.Material }) {
  const body = useMemo(
    () =>
      latheZ([
        [0.905, -0.3],
        [0.97, -0.3],
        [1.0, -0.27],
        [1.025, -0.16],
        [1.03, 0.02],
        [1.015, 0.1],
        [0.99, 0.125],
        [0.905, 0.125],
        [0.905, -0.3],
      ]),
    [],
  )
  const edge = useMemo(() => new THREE.TorusGeometry(1.012, 0.012, 12, 160), [])
  const lugs: [number, number, number][] = [
    [0.6, 0.9, 1],
    [-0.6, 0.9, 1],
    [0.6, -0.9, -1],
    [-0.6, -0.9, -1],
  ]
  return (
    <group>
      <mesh geometry={body} material={metal} castShadow receiveShadow />
      <mesh geometry={edge} material={polished} position={[0, 0, 0.085]} />
      {lugs.map(([x, y, d], i) => (
        <RoundedBox
          key={i}
          args={[0.2, 0.5, 0.24]}
          radius={0.07}
          smoothness={4}
          position={[x, y + d * 0.12, -0.1]}
          rotation={[d * 0.35, 0, 0]}
          material={metal}
          castShadow
        />
      ))}
    </group>
  )
}

function Bezel({ polished }: { polished: THREE.Material }) {
  const ring = useMemo(
    () =>
      latheZ([
        [0.875, 0.12],
        [1.0, 0.12],
        [1.012, 0.145],
        [0.99, 0.19],
        [0.9, 0.205],
        [0.872, 0.195],
        [0.875, 0.12],
      ]),
    [],
  )
  const flute = useMemo(() => new THREE.BoxGeometry(0.012, 0.05, 0.03), [])
  const inst = useRef<THREE.InstancedMesh>(null)
  const count = 90
  useLayoutEffect(() => {
    const m = inst.current
    if (!m) return
    const o = new THREE.Object3D()
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2
      o.position.set(Math.cos(a) * 0.997, Math.sin(a) * 0.997, 0.162)
      o.rotation.set(0, 0, a + Math.PI / 2)
      o.rotateX(-0.55)
      o.updateMatrix()
      m.setMatrixAt(i, o.matrix)
    }
    m.instanceMatrix.needsUpdate = true
  }, [])
  return (
    <group>
      <mesh geometry={ring} material={polished} castShadow />
      <instancedMesh ref={inst} args={[flute, polished, count]} />
    </group>
  )
}

function Crystal({ glass }: { glass: THREE.Material }) {
  const dome = useMemo(() => {
    const pts: [number, number][] = []
    for (let i = 0; i <= 24; i++) {
      const r = 0.885 * (1 - i / 24)
      const h = 0.2 + 0.07 * Math.sqrt(1 - (r / 0.885) ** 2)
      pts.push([r, h])
    }
    return latheZ(pts, 96)
  }, [])
  return <mesh geometry={dome} material={glass} renderOrder={10} />
}

function Dial({ dial, polished, lume }: { dial: THREE.Material; polished: THREE.Material; lume: THREE.Material }) {
  const disc = useMemo(() => new THREE.CircleGeometry(0.885, 128), [])
  const rehaut = useMemo(
    () =>
      latheZ([
        [0.82, 0.04],
        [0.885, 0.11],
        [0.905, 0.11],
        [0.905, 0.035],
        [0.82, 0.04],
      ]),
    [],
  )
  const index = useMemo(() => new THREE.BoxGeometry(0.034, 0.13, 0.025), [])
  const lumeBar = useMemo(() => new THREE.BoxGeometry(0.014, 0.09, 0.01), [])
  const ticks = useMemo(() => {
    const list: { pos: [number, number, number]; rot: number; twin: boolean }[] = []
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2
      list.push({ pos: [Math.sin(a) * 0.66, Math.cos(a) * 0.66, 0.05], rot: -a, twin: i === 0 })
    }
    return list
  }, [])
  // Uniform light treatment of the rehaut (inner bezel ring)
  return (
    <group>
      <mesh geometry={disc} material={dial} position={[0, 0, 0.035]} receiveShadow />
      <mesh geometry={rehaut} material={polished} />
      {ticks.map((t, i) => (
        <group key={i} position={t.pos} rotation={[0, 0, t.rot]}>
          {(t.twin ? [-0.03, 0.03] : [0]).map((dx) => (
            <group key={dx} position={[dx, 0, 0]}>
              <mesh geometry={index} material={polished} castShadow />
              <mesh geometry={lumeBar} material={lume} position={[0, 0, 0.014]} />
            </group>
          ))}
        </group>
      ))}
    </group>
  )
}

function Hands({ hands, gold, lume, reduced }: { hands: THREE.Material; gold: THREE.Material; lume: THREE.Material; reduced: boolean }) {
  const hour = useRef<THREE.Group>(null)
  const minute = useRef<THREE.Group>(null)
  const second = useRef<THREE.Group>(null)
  const geo = useMemo(
    () => ({
      hour: handGeometry(0.46, 0.095, 0.1),
      minute: handGeometry(0.72, 0.075, 0.12),
      hourLume: handGeometry(0.3, 0.03, -0.12),
      minuteLume: handGeometry(0.52, 0.024, -0.16),
      second: new THREE.BoxGeometry(0.01, 0.92, 0.008),
      counter: new THREE.CircleGeometry(0.045, 32),
      cap: new THREE.CylinderGeometry(0.035, 0.035, 0.03, 32),
    }),
    [],
  )
  useFrame(() => {
    const now = new Date()
    const ms = now.getMilliseconds()
    const s = now.getSeconds() + (reduced ? 0 : Math.floor(ms / 125) / 8) // 8 beats per second
    const m = now.getMinutes() + s / 60
    const h = (now.getHours() % 12) + m / 60
    if (hour.current) hour.current.rotation.z = -(h / 12) * Math.PI * 2
    if (minute.current) minute.current.rotation.z = -(m / 60) * Math.PI * 2
    if (second.current) second.current.rotation.z = -(s / 60) * Math.PI * 2
  })
  return (
    <group position={[0, 0, 0.07]}>
      <group ref={hour}>
        <mesh geometry={geo.hour} material={hands} castShadow />
        <mesh geometry={geo.hourLume} material={lume} position={[0, 0.06, 0.02]} />
      </group>
      <group ref={minute} position={[0, 0, 0.022]}>
        <mesh geometry={geo.minute} material={hands} castShadow />
        <mesh geometry={geo.minuteLume} material={lume} position={[0, 0.08, 0.02]} />
      </group>
      <group ref={second} position={[0, 0, 0.05]}>
        <mesh geometry={geo.second} material={gold} position={[0, 0.3, 0]} castShadow />
        <mesh geometry={geo.counter} material={gold} position={[0, -0.12, 0.005]} />
      </group>
      <mesh geometry={geo.cap} material={gold} rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.065]} />
    </group>
  )
}

function Crown({ metal, gold }: { metal: THREE.Material; gold: THREE.Material }) {
  const knurl = useMemo(() => new THREE.BoxGeometry(0.15, 0.018, 0.022), [])
  const inst = useRef<THREE.InstancedMesh>(null)
  const count = 28
  useLayoutEffect(() => {
    const m = inst.current
    if (!m) return
    const o = new THREE.Object3D()
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2
      o.position.set(0, Math.cos(a) * 0.132, Math.sin(a) * 0.132)
      o.rotation.set(a, 0, 0)
      o.updateMatrix()
      m.setMatrixAt(i, o.matrix)
    }
    m.instanceMatrix.needsUpdate = true
  }, [])
  return (
    <group position={[1.12, 0, -0.06]}>
      <mesh material={metal} rotation={[0, 0, Math.PI / 2]} position={[-0.07, 0, 0]}>
        <cylinderGeometry args={[0.06, 0.06, 0.1, 32]} />
      </mesh>
      <mesh material={metal} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.13, 0.13, 0.15, 48]} />
      </mesh>
      <instancedMesh ref={inst} args={[knurl, metal, count]} />
      <mesh material={gold} rotation={[0, 0, -Math.PI / 2]} position={[0.077, 0, 0]}>
        <circleGeometry args={[0.07, 32]} />
      </mesh>
    </group>
  )
}

function Mainplate({ rhodium, ruby, dark }: { rhodium: THREE.Material; ruby: THREE.Material; dark: THREE.Material }) {
  const plate = useMemo(() => new THREE.CylinderGeometry(0.86, 0.86, 0.05, 128).rotateX(Math.PI / 2), [])
  const bridges = useMemo(
    () => [
      bridgeGeometry(-0.55, 0.45, 0.35, 0.3, 0.17, 0.04),
      bridgeGeometry(-0.1, -0.15, 0.55, 0.35, 0.13, 0.04),
      bridgeGeometry(-0.6, -0.2, 0.05, -0.62, 0.12, 0.04),
    ],
    [],
  )
  const jewel = useMemo(() => new THREE.SphereGeometry(0.026, 24, 16), [])
  const screw = useMemo(() => new THREE.CylinderGeometry(0.03, 0.03, 0.02, 20).rotateX(Math.PI / 2), [])
  const jewels: [number, number][] = [
    [-0.38, 0.3],
    [0.42, 0.18],
    [0.18, -0.42],
    [-0.12, -0.5],
    [0.0, 0.0],
    [-0.22, 0.42],
  ]
  const screws: [number, number][] = [
    [-0.62, 0.5],
    [0.42, 0.36],
    [-0.66, -0.15],
    [0.6, 0.3],
    [0.08, -0.66],
  ]
  return (
    <group position={[0, 0, -0.09]}>
      <mesh geometry={plate} material={rhodium} receiveShadow />
      {bridges.map((g, i) => (
        <mesh key={i} geometry={g} material={rhodium} position={[0, 0, -0.1]} castShadow />
      ))}
      {jewels.map(([x, y], i) => (
        <mesh key={i} geometry={jewel} material={ruby} position={[x, y, -0.125]} />
      ))}
      {screws.map(([x, y], i) => (
        <mesh key={i} geometry={screw} material={dark} position={[x, y, -0.125]} />
      ))}
    </group>
  )
}

function Gears({ gilt, rhodium, reduced }: { gilt: THREE.Material; rhodium: THREE.Material; reduced: boolean }) {
  const specs = useMemo(
    () => [
      { pos: [-0.38, 0.3] as [number, number], teeth: 72, r: 0.34, speed: 0.05, mat: 'gilt' as const },
      { pos: [0, 0] as [number, number], teeth: 60, r: 0.3, speed: -0.12, mat: 'gilt' as const },
      { pos: [0.42, 0.18] as [number, number], teeth: 48, r: 0.21, speed: 0.3, mat: 'gilt' as const },
      { pos: [0.18, -0.42] as [number, number], teeth: 44, r: 0.19, speed: -0.6, mat: 'gilt' as const },
      { pos: [-0.12, -0.5] as [number, number], teeth: 20, r: 0.12, speed: 1.6, mat: 'rhodium' as const },
    ],
    [],
  )
  const geos = useMemo(() => specs.map((s) => gearGeometry(s.teeth, s.r, 0.028, s.r > 0.25 ? 6 : 5)), [specs])
  const pinion = useMemo(() => gearGeometry(10, 0.065, 0.05, 0), [])
  const refs = useRef<(THREE.Group | null)[]>([])
  useFrame((_, dt) => {
    if (reduced) return
    refs.current.forEach((g, i) => {
      if (g) g.rotation.z += specs[i].speed * dt
    })
  })
  return (
    <group position={[0, 0, -0.15]}>
      {specs.map((s, i) => (
        <group key={i} position={[s.pos[0], s.pos[1], 0]} ref={(el) => {
            refs.current[i] = el
          }}>
          <mesh geometry={geos[i]} material={s.mat === 'gilt' ? gilt : rhodium} castShadow receiveShadow />
          <mesh geometry={pinion} material={rhodium} position={[0, 0, 0.03]} />
        </group>
      ))}
    </group>
  )
}

function Balance({ gilt, rhodium, ruby, reduced }: { gilt: THREE.Material; rhodium: THREE.Material; ruby: THREE.Material; reduced: boolean }) {
  const wheel = useRef<THREE.Group>(null)
  const geo = useMemo(() => {
    const pts: THREE.Vector3[] = []
    for (let i = 0; i <= 220; i++) {
      const t = i / 220
      const a = t * Math.PI * 2 * 9
      const r = 0.03 + t * 0.12
      pts.push(new THREE.Vector3(Math.cos(a) * r, Math.sin(a) * r, 0))
    }
    return {
      rim: new THREE.TorusGeometry(0.2, 0.018, 12, 96),
      spoke: new THREE.BoxGeometry(0.4, 0.018, 0.012),
      spring: new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 400, 0.0035, 6, false),
      cock: bridgeGeometry(-0.05, 0.02, 0.45, 0.32, 0.1, 0.035),
      jewel: new THREE.SphereGeometry(0.024, 20, 14),
    }
  }, [])
  useFrame(({ clock }) => {
    if (!wheel.current) return
    wheel.current.rotation.z = reduced ? 0.4 : Math.sin(clock.elapsedTime * Math.PI * 2 * 4) * 1.1
  })
  return (
    <group position={[0.34, -0.3, -0.2]}>
      <group ref={wheel}>
        <mesh geometry={geo.rim} material={gilt} castShadow />
        {[0, Math.PI / 3, (2 * Math.PI) / 3].map((r) => (
          <mesh key={r} geometry={geo.spoke} material={gilt} rotation={[0, 0, r]} />
        ))}
        <mesh geometry={geo.spring} material={rhodium} position={[0, 0, -0.03]} />
      </group>
      <mesh geometry={geo.cock} material={rhodium} position={[0, 0, -0.06]} />
      <mesh geometry={geo.jewel} material={ruby} position={[0, 0, -0.085]} />
    </group>
  )
}

function Rotor({ gilt, rhodium, ruby, reduced }: { gilt: THREE.Material; rhodium: THREE.Material; ruby: THREE.Material; reduced: boolean }) {
  const ref = useRef<THREE.Group>(null)
  const geo = useMemo(
    () => ({
      weight: sectorGeometry(0.62, 0.84, Math.PI * 0.05, Math.PI * 0.95, 0.06),
      plate: sectorGeometry(0.08, 0.64, Math.PI * 0.05, Math.PI * 0.95, 0.025),
      hub: new THREE.CylinderGeometry(0.09, 0.09, 0.05, 40).rotateX(Math.PI / 2),
      jewel: new THREE.SphereGeometry(0.03, 20, 14),
    }),
    [],
  )
  useFrame(({ clock }) => {
    if (!ref.current) return
    ref.current.rotation.z = reduced ? 0.6 : Math.sin(clock.elapsedTime * 0.45) * 1.5 + 0.6
  })
  return (
    <group position={[0, 0, -0.245]}>
      <group ref={ref}>
        <mesh geometry={geo.weight} material={gilt} castShadow />
        <mesh geometry={geo.plate} material={rhodium} position={[0, 0, 0.01]} />
      </group>
      <mesh geometry={geo.hub} material={gilt} />
      <mesh geometry={geo.jewel} material={ruby} position={[0, 0, -0.03]} />
    </group>
  )
}

function Caseback({ metal, glass }: { metal: THREE.Material; glass: THREE.Material }) {
  const ring = useMemo(
    () =>
      latheZ([
        [0.68, -0.3],
        [0.96, -0.3],
        [0.95, -0.335],
        [0.9, -0.355],
        [0.7, -0.355],
        [0.68, -0.3],
      ]),
    [],
  )
  const pane = useMemo(() => new THREE.CircleGeometry(0.69, 96), [])
  const notch = useMemo(() => new THREE.BoxGeometry(0.08, 0.03, 0.02), [])
  return (
    <group>
      <mesh geometry={ring} material={metal} castShadow />
      <mesh geometry={pane} material={glass} position={[0, 0, -0.33]} rotation={[0, Math.PI, 0]} renderOrder={10} />
      {Array.from({ length: 6 }).map((_, i) => {
        const a = (i / 6) * Math.PI * 2
        return <mesh key={i} geometry={notch} material={metal} position={[Math.cos(a) * 0.86, Math.sin(a) * 0.86, -0.36]} rotation={[0, 0, a]} />
      })}
    </group>
  )
}

function Straps({ leather, metal, dark, bracelet }: { leather: THREE.Material; metal: THREE.Material; dark: THREE.Material; bracelet: boolean }) {
  const top = useRef<THREE.Group>(null)
  const bottom = useRef<THREE.Group>(null)
  const geo = useMemo(() => {
    const up = strapCurve(1)
    const down = strapCurve(-1)
    return {
      up,
      down,
      leatherUp: strapGeometry(up, 0.92, 0.075, 64, 0.82),
      leatherDown: strapGeometry(down, 0.92, 0.075, 64, 0.82),
      braceUp: strapGeometry(up, 0.96, 0.1, 64, 0.92),
      braceDown: strapGeometry(down, 0.96, 0.1, 64, 0.92),
      gap: new THREE.BoxGeometry(0.98, 0.012, 0.11),
      rail: new THREE.BoxGeometry(0.012, 0.012, 0.11),
    }
  }, [])

  const links = useMemo(() => {
    const out: { pos: THREE.Vector3; q: THREE.Quaternion; dir: 1 | -1 }[] = []
    for (const [curve, dir] of [
      [geo.up, 1],
      [geo.down, -1],
    ] as const) {
      for (let i = 1; i < 14; i++) {
        const t = i / 14
        const pos = curve.getPointAt(t)
        const tan = curve.getTangentAt(t)
        const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), tan)
        out.push({ pos, q, dir })
      }
    }
    return out
  }, [geo])

  useFrame(() => {
    const e = THREE.MathUtils.smoothstep(rt.live.explode, 0.2, 1)
    if (top.current) top.current.position.y = e * 0.55
    if (bottom.current) bottom.current.position.y = -e * 0.55
  })

  return (
    <group>
      {(
        [
          [top, 1],
          [bottom, -1],
        ] as const
      ).map(([ref, dir]) => (
        <group key={dir} ref={ref}>
          {!bracelet && <mesh geometry={dir === 1 ? geo.leatherUp : geo.leatherDown} material={leather} castShadow receiveShadow />}
          {bracelet && (
            <>
              <mesh geometry={dir === 1 ? geo.braceUp : geo.braceDown} material={metal} castShadow receiveShadow />
              {links
                .filter((l) => l.dir === dir)
                .map((l, i) => (
                  <group key={i} position={l.pos} quaternion={l.q}>
                    <mesh geometry={geo.gap} material={dark} />
                    <mesh geometry={geo.rail} material={dark} position={[0.17, 0.06, 0]} />
                    <mesh geometry={geo.rail} material={dark} position={[-0.17, 0.06, 0]} />
                  </group>
                ))}
            </>
          )}
        </group>
      ))}
    </group>
  )
}
