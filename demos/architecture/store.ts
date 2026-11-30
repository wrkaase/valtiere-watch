'use client'

import { useSyncExternalStore } from 'react'
import type { MaterialId } from './data'

type S = { shot: string; material: MaterialId }
let s: S = { shot: 'overview', material: 'oak' }
const subs = new Set<() => void>()
export const setArch = (p: Partial<S>) => {
  s = { ...s, ...p }
  subs.forEach((f) => f())
}
export const getArch = () => s
export function useArch<T>(sel: (s: S) => T) {
  return useSyncExternalStore(
    (cb) => {
      subs.add(cb)
      return () => subs.delete(cb)
    },
    () => sel(s),
    () => sel(s),
  )
}
