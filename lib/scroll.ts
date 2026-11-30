import type { MouseEvent } from 'react'
import { getUI } from './store'

/** Smooth in-page navigation that respects reduced motion. */
export function scrollToId(e: MouseEvent | null, id: string) {
  const el = document.getElementById(id)
  if (!el) return
  e?.preventDefault()
  el.scrollIntoView({ behavior: getUI().reducedMotion ? 'auto' : 'smooth', block: 'start' })
  history.replaceState(null, '', `#${id}`)
}
