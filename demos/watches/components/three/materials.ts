import * as THREE from 'three'
import type { Variant } from '@/demos/watches/lib/variants'

/* Materials are tagged with a `kind` so the whole watch can smoothly re-finish when the
   collection variant changes. Each part clones its materials so hover highlights stay local. */

export type MatKind =
  | 'metal' // brushed case metal (follows variant)
  | 'polished' // mirror-polished case metal (follows variant)
  | 'hands'
  | 'gold'
  | 'rhodium'
  | 'gilt'
  | 'ruby'
  | 'glass'
  | 'leather'
  | 'dark'
  | 'dial'
  | 'lume'

export function makeMaterial(kind: MatKind, maps: { brushed?: THREE.Texture; stripes?: THREE.Texture; leather?: THREE.Texture }) {
  let m: THREE.MeshPhysicalMaterial | THREE.MeshStandardMaterial
  switch (kind) {
    case 'metal':
      m = new THREE.MeshPhysicalMaterial({
        color: '#c9cdd2',
        metalness: 1,
        roughness: 0.32,
        roughnessMap: maps.brushed ?? null,
        clearcoat: 0.15,
        envMapIntensity: 1.25,
      })
      break
    case 'polished':
      m = new THREE.MeshPhysicalMaterial({ color: '#c9cdd2', metalness: 1, roughness: 0.1, clearcoat: 0.6, envMapIntensity: 1.5 })
      break
    case 'hands':
      m = new THREE.MeshPhysicalMaterial({ color: '#2b2e33', metalness: 1, roughness: 0.18, clearcoat: 0.8, envMapIntensity: 1.4 })
      break
    case 'gold':
      m = new THREE.MeshPhysicalMaterial({ color: '#d2ad6c', metalness: 1, roughness: 0.2, clearcoat: 0.4, envMapIntensity: 1.4 })
      break
    case 'rhodium':
      m = new THREE.MeshPhysicalMaterial({
        color: '#b6babf',
        metalness: 1,
        roughness: 0.3,
        bumpMap: maps.stripes ?? null,
        bumpScale: 0.6,
        envMapIntensity: 1.2,
      })
      break
    case 'gilt':
      m = new THREE.MeshPhysicalMaterial({ color: '#c99d55', metalness: 1, roughness: 0.22, clearcoat: 0.5, envMapIntensity: 1.3 })
      break
    case 'ruby':
      m = new THREE.MeshPhysicalMaterial({ color: '#8e0a1f', metalness: 0, roughness: 0.05, clearcoat: 1, sheen: 0.3, envMapIntensity: 2 })
      break
    case 'glass':
      m = new THREE.MeshPhysicalMaterial({
        color: '#e8eef5',
        metalness: 0,
        roughness: 0,
        transparent: true,
        opacity: 0.16,
        clearcoat: 1,
        clearcoatRoughness: 0,
        envMapIntensity: 2.4,
        depthWrite: false,
      })
      break
    case 'leather':
      m = new THREE.MeshPhysicalMaterial({
        color: '#141416',
        metalness: 0,
        roughness: 0.62,
        bumpMap: maps.leather ?? null,
        bumpScale: 1.2,
        sheen: 0.4,
        sheenRoughness: 0.6,
        sheenColor: new THREE.Color('#3a3a3a'),
      })
      break
    case 'dark':
      m = new THREE.MeshStandardMaterial({ color: '#16171a', metalness: 0.6, roughness: 0.45 })
      break
    case 'lume':
      m = new THREE.MeshStandardMaterial({ color: '#f2efe6', roughness: 0.5, metalness: 0, emissive: '#000000' })
      break
    case 'dial':
    default:
      m = new THREE.MeshPhysicalMaterial({ color: '#ffffff', metalness: 0.35, roughness: 0.42, clearcoat: 0.25, envMapIntensity: 0.9 })
  }
  m.userData.kind = kind
  // emissive is used for the hover highlight
  m.emissive = new THREE.Color('#000000')
  return m
}

export type FinishTarget = { color: THREE.Color; roughness: number }

/** The colour/roughness each variant-dependent kind should move toward. */
export function finishTargets(v: Variant): Partial<Record<MatKind, FinishTarget>> {
  return {
    metal: { color: new THREE.Color(v.case.color), roughness: v.case.roughness + 0.06 },
    polished: { color: new THREE.Color(v.case.color), roughness: Math.max(0.06, v.case.roughness - 0.16) },
    hands: { color: new THREE.Color(v.hands), roughness: 0.18 },
    leather: { color: new THREE.Color(v.leather), roughness: 0.62 },
  }
}
