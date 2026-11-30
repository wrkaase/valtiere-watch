'use client'

import { useSyncExternalStore } from 'react'
import type { ShotId } from './data'

type S = { shot: ShotId; room: string | null; level: 0 | 1 | null }
let s: S = { shot: 'aerial', room: null, level: null }
const subs = new Set<() => void>()
export const setEstate = (p: Partial<S>) => {
  s = { ...s, ...p }
  subs.forEach((f) => f())
}
export const getEstate = () => s
export function useEstate<T>(sel: (s: S) => T) {
  return useSyncExternalStore(
    (cb) => {
      subs.add(cb)
      return () => subs.delete(cb)
    },
    () => sel(s),
    () => sel(s),
  )
}
