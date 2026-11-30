'use client'

import { useSyncExternalStore } from 'react'
import type { PartId } from './parts'
import type { VariantId, StrapId } from './variants'
import { freshState } from './choreography'

/* ──────────────────────────────────────────────────────────────
   Two kinds of state:
   1. `ui`  — small React state (variant, hovered part, loader). Components subscribe.
   2. `rt`  — per-frame runtime values read inside useFrame. Never triggers renders.
   ────────────────────────────────────────────────────────────── */

export type UIState = {
  variant: VariantId
  strap: StrapId
  hovered: PartId | null
  ready: boolean // 3D scene has rendered its first frame
  introDone: boolean // loader finished
  reducedMotion: boolean
}

let ui: UIState = {
  variant: 'acier',
  strap: 'leather',
  hovered: null,
  ready: false,
  introDone: false,
  reducedMotion: false,
}

const listeners = new Set<() => void>()

export function setUI(patch: Partial<UIState>) {
  const next = { ...ui, ...patch }
  const changed = (Object.keys(patch) as (keyof UIState)[]).some((k) => next[k] !== ui[k])
  if (!changed) return
  ui = next
  listeners.forEach((l) => l())
}

export function getUI() {
  return ui
}

export function useUI<T>(selector: (s: UIState) => T): T {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb)
      return () => listeners.delete(cb)
    },
    () => selector(ui),
    () => selector(ui),
  )
}

/** Runtime values mutated by scroll / pointer handlers and read in the render loop. */
export const rt = {
  /** Pointer in normalized device coords (-1..1). */
  pointer: { x: 0, y: 0 },
  /** Accumulated drag rotation (radians) while dragging is allowed. */
  drag: { x: 0, y: 0, active: false, vx: 0 },
  /** Spin offset for variant changes (driven by GSAP). */
  swap: { spin: 0 },
  /** Tooltip position in CSS pixels. */
  tip: { x: 0, y: 0 },
  /** Whether the current scene state allows dragging (set by the rig, read by the drag handler). */
  canDrag: false,
  /** The damped scene state actually being rendered (written by the rig each frame). */
  live: freshState(),
}
