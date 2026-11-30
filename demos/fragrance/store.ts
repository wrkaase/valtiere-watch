'use client'

import { useSyncExternalStore } from 'react'
import type { Layer, ScentId } from './data'

type S = { scent: ScentId; layer: Layer | null; shot: 'hero' | 'close' | 'side' | 'top' }
let s: S = { scent: 'ambre', layer: null, shot: 'hero' }
const subs = new Set<() => void>()
export const setScent = (p: Partial<S>) => {
  s = { ...s, ...p }
  subs.forEach((f) => f())
}
export const getScent = () => s
export function useScent<T>(sel: (s: S) => T) {
  return useSyncExternalStore(
    (cb) => {
      subs.add(cb)
      return () => subs.delete(cb)
    },
    () => sel(s),
    () => sel(s),
  )
}
export const drag = { x: 0, active: false, v: 0 }
