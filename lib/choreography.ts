// Scroll choreography. Each page section declares "stops": watch/camera states pinned to a
// point inside that section. Between stops we ease, so scrolling plays like a camera move.

export type SceneState = {
  x: number
  y: number
  z: number
  rx: number
  ry: number
  rz: number
  scale: number
  explode: number // 0 assembled → 1 fully exploded
  camZ: number
  camY: number
  spin: number // idle auto-rotation amount (0..1)
  parallax: number // cursor-follow strength (0..1)
  labels: number // exploded callout visibility (0..1)
  drag: number // 1 = user may drag-rotate
}

type Partial3 = Partial<SceneState>

const BASE: SceneState = {
  x: 0,
  y: 0,
  z: 0,
  rx: 0,
  ry: 0,
  rz: 0,
  scale: 1,
  explode: 0,
  camZ: 6.2,
  camY: 0,
  spin: 0,
  parallax: 0.35,
  labels: 0,
  drag: 0,
}

export type Stop = { at: number; desktop: Partial3; mobile?: Partial3 }

/** Keyed by the `data-scene` attribute on each section. */
export const SCENES: Record<string, Stop[]> = {
  hero: [
    {
      at: 0,
      desktop: { x: 1.45, y: -0.05, rx: 0.12, ry: -0.35, rz: 0.06, spin: 1, parallax: 1, camZ: 6.2 },
      mobile: { x: 0, y: 0.95, scale: 0.72, rx: 0.1, ry: -0.3, spin: 1, parallax: 0.6, camZ: 7 },
    },
  ],
  craft: [
    // case
    {
      at: 0,
      desktop: { x: -1.25, y: 0, rx: 0.32, ry: 0.75, rz: -0.1, scale: 1.25, camZ: 5.6, parallax: 0.4 },
      mobile: { x: 0, y: 1.05, rx: 0.3, ry: 0.7, scale: 0.85, camZ: 7 },
    },
    // dial
    {
      at: 0.25,
      desktop: { x: -1.2, y: 0, rx: 0.04, ry: 0.08, rz: 0, scale: 1.55, camZ: 5.4, parallax: 0.3 },
      mobile: { x: 0, y: 1.0, rx: 0.04, ry: 0.05, scale: 1.0, camZ: 7 },
    },
    // movement (caseback)
    {
      at: 0.5,
      desktop: { x: -1.2, y: 0, rx: 0.15, ry: Math.PI + 0.25, rz: 0.05, scale: 1.45, camZ: 5.4, parallax: 0.3 },
      mobile: { x: 0, y: 1.0, rx: 0.12, ry: Math.PI + 0.2, scale: 0.95, camZ: 7 },
    },
    // crown
    {
      at: 0.75,
      desktop: { x: -1.75, y: 0.1, rx: 0.1, ry: -1.25, rz: 0.08, scale: 1.7, camZ: 5.2, parallax: 0.3 },
      mobile: { x: -0.25, y: 1.0, rx: 0.1, ry: -1.2, scale: 1.05, camZ: 7 },
    },
    // strap
    {
      at: 1,
      desktop: { x: -1.3, y: 0.35, rx: -0.95, ry: 0.35, rz: 0.2, scale: 1.1, camZ: 5.8, parallax: 0.3 },
      mobile: { x: 0, y: 1.05, rx: -0.9, ry: 0.3, scale: 0.75, camZ: 7 },
    },
  ],
  movement: [
    {
      at: 0,
      desktop: { x: 0, y: -0.1, rx: 0.3, ry: -0.65, rz: 0.04, scale: 0.92, explode: 0, camZ: 7.2, parallax: 0.25 },
      mobile: { x: 0, y: 0.35, rx: 0.3, ry: -0.6, scale: 0.6, explode: 0, camZ: 8.2 },
    },
    {
      at: 0.34,
      desktop: { x: 0, y: -0.1, rx: 0.32, ry: -1.12, rz: 0.06, scale: 0.8, explode: 1, labels: 1, camZ: 7.6, parallax: 0.2 },
      mobile: { x: 0, y: 0.3, rx: 0.42, ry: -0.9, scale: 0.5, explode: 1, labels: 1, camZ: 8.6 },
    },
    {
      at: 0.7,
      desktop: { x: 0, y: -0.1, rx: 0.3, ry: -1.35, rz: 0.1, scale: 0.82, explode: 1, labels: 1, camZ: 7.4, parallax: 0.2 },
      mobile: { x: 0, y: 0.3, rx: 0.3, ry: -1.3, scale: 0.5, explode: 1, labels: 1, camZ: 8.6 },
    },
    {
      at: 1,
      desktop: { x: 0, y: -0.05, rx: 0.15, ry: -0.3, rz: 0, scale: 0.95, explode: 0, labels: 0, camZ: 6.6, parallax: 0.3 },
      mobile: { x: 0, y: 0.35, rx: 0.15, ry: -0.3, scale: 0.62, explode: 0, camZ: 8 },
    },
  ],
  collection: [
    {
      at: 0,
      desktop: { x: 0, y: -0.12, rx: 0.08, ry: -0.2, scale: 0.86, camZ: 6.4, drag: 1, parallax: 0.2, spin: 0.35 },
      mobile: { x: 0, y: 0.1, rx: 0.08, ry: -0.2, scale: 0.62, camZ: 7.6, drag: 1, spin: 0.35 },
    },
  ],
  heritage: [
    {
      at: 0,
      desktop: { x: 2.1, y: -0.4, z: -1.2, rx: -0.35, ry: 0.9, rz: 0.35, scale: 0.95, camZ: 6.4, parallax: 0.5, spin: 0.25 },
      mobile: { x: 0.9, y: 1.4, z: -1.5, rx: -0.3, ry: 0.8, rz: 0.3, scale: 0.55, camZ: 7.6, spin: 0.25 },
    },
  ],
  product: [
    {
      at: 0,
      desktop: { x: -1.6, y: 0, rx: 0.15, ry: 0.45, rz: -0.04, scale: 1.05, camZ: 6.2, drag: 1, parallax: 0.3 },
      mobile: { x: 0, y: 1.05, rx: 0.15, ry: 0.4, scale: 0.7, camZ: 7.6, drag: 1 },
    },
  ],
  cta: [
    {
      at: 0,
      desktop: { x: 0, y: 0.15, z: 0.4, rx: 0.5, ry: -0.6, rz: 0.25, scale: 1.25, camZ: 6.2, parallax: 0.8, spin: 0.6 },
      mobile: { x: 0, y: 0.85, rx: 0.45, ry: -0.55, rz: 0.2, scale: 0.85, camZ: 7.4, spin: 0.6 },
    },
  ],
}

export type Anchor = { y: number; state: SceneState }

export function resolveState(stop: Stop, mobile: boolean): SceneState {
  return { ...BASE, ...stop.desktop, ...(mobile && stop.mobile ? stop.mobile : {}) }
}

/** Reads each `[data-scene]` section's position and returns scroll anchors in page order. */
export function measureAnchors(mobile: boolean): Anchor[] {
  if (typeof document === 'undefined') return []
  const vh = window.innerHeight
  const anchors: Anchor[] = []
  document.querySelectorAll<HTMLElement>('[data-scene]').forEach((el) => {
    const key = el.dataset.scene as string
    const stops = SCENES[key]
    if (!stops) return
    const top = el.getBoundingClientRect().top + window.scrollY
    const span = Math.max(0, el.offsetHeight - vh)
    for (const s of stops) anchors.push({ y: top + s.at * span, state: resolveState(s, mobile) })
  })
  anchors.sort((a, b) => a.y - b.y)
  return anchors
}

const ease = (t: number) => t * t * (3 - 2 * t) // smoothstep

const KEYS = Object.keys(BASE) as (keyof SceneState)[]

/** Interpolated scene state for the current scroll position. */
export function stateAt(anchors: Anchor[], scrollY: number, out: SceneState): SceneState {
  if (anchors.length === 0) {
    Object.assign(out, BASE)
    return out
  }
  if (scrollY <= anchors[0].y) return Object.assign(out, anchors[0].state)
  const last = anchors[anchors.length - 1]
  if (scrollY >= last.y) return Object.assign(out, last.state)
  let i = 0
  while (i < anchors.length - 2 && scrollY > anchors[i + 1].y) i++
  const a = anchors[i]
  const b = anchors[i + 1]
  const t = ease(Math.min(1, Math.max(0, (scrollY - a.y) / Math.max(1, b.y - a.y))))
  for (const k of KEYS) out[k] = a.state[k] + (b.state[k] - a.state[k]) * t
  return out
}

export const freshState = (): SceneState => ({ ...BASE })
