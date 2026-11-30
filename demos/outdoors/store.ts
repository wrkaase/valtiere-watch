'use client'

import { useSyncExternalStore } from 'react'
import type { TimeId } from './data'

type S = { time: TimeId; color: string; fly: boolean; hotspot: string | null; view: 'hero' | 'product' }
let s: S = { time: 'dawn', color: 'ember', fly: true, hotspot: null, view: 'hero' }
const subs = new Set<() => void>()
export const setGear = (p: Partial<S>) => {
  s = { ...s, ...p }
  subs.forEach((f) => f())
}
export const getGear = () => s
export function useGear<T>(sel: (s: S) => T) {
  return useSyncExternalStore(
    (cb) => {
      subs.add(cb)
      return () => subs.delete(cb)
    },
    () => sel(s),
    () => sel(s),
  )
}
