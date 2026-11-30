'use client'

import { useSyncExternalStore } from 'react'
import type { InteriorId, PaintId, ViewId, WheelId } from './data'

type S = { paint: PaintId; wheel: WheelId; interior: InteriorId; view: ViewId }
let s: S = { paint: 'graphite', wheel: 'aero', interior: 'stone', view: 'hero' }
const subs = new Set<() => void>()
export const setCar = (p: Partial<S>) => {
  s = { ...s, ...p }
  subs.forEach((f) => f())
}
export const getCar = () => s
export function useCar<T>(sel: (s: S) => T) {
  return useSyncExternalStore(
    (cb) => {
      subs.add(cb)
      return () => subs.delete(cb)
    },
    () => sel(s),
    () => sel(s),
  )
}
export const pointer = { x: 0, y: 0, drag: 0, dragging: false }
