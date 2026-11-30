'use client'

import { useSyncExternalStore } from 'react'
import type { PartId } from './data'

type S = { explode: number; part: PartId | null; finish: string; pulse: boolean }
let s: S = { explode: 0, part: null, finish: 'chalk', pulse: false }
const subs = new Set<() => void>()
export const setTech = (p: Partial<S>) => {
  s = { ...s, ...p }
  subs.forEach((f) => f())
}
export const getTech = () => s
export function useTech<T>(sel: (s: S) => T) {
  return useSyncExternalStore(
    (cb) => {
      subs.add(cb)
      return () => subs.delete(cb)
    },
    () => sel(s),
    () => sel(s),
  )
}
/** Scroll progress through the exploded section, written by ScrollTrigger. */
export const scrollState = { explode: 0, spin: 0 }
