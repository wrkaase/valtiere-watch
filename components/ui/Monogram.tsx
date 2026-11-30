import type { SVGProps } from 'react'

/** The Valtière "V" monogram inside a double ring. Paths have pathLength=1 so they can be drawn. */
export default function Monogram(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 120 120" fill="none" stroke="currentColor" {...props}>
      <circle data-draw cx="60" cy="60" r="56" strokeWidth="0.75" pathLength={1} />
      <circle data-draw cx="60" cy="60" r="50" strokeWidth="0.4" pathLength={1} opacity="0.6" />
      <path data-draw d="M36 36 L60 88 L84 36" strokeWidth="1.6" strokeLinecap="square" pathLength={1} />
      <path data-draw d="M30 36 H44 M76 36 H90" strokeWidth="1" pathLength={1} />
      <path data-draw d="M60 18 V24 M60 96 V102 M18 60 H24 M96 60 H102" strokeWidth="0.75" pathLength={1} />
    </svg>
  )
}
