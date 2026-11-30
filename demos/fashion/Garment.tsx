import type { Look } from './data'

/** Editorial line illustration of a look: figure silhouette in the garment's colour. */
export default function Garment({ look, className = '' }: { look: Look; className?: string }) {
  const { color, shade, kind } = look
  const id = `g${look.n}`
  const bodies: Record<Look['kind'], string> = {
    coat: 'M70 70 Q100 58 130 70 L150 120 L158 300 Q100 312 42 300 L50 120 Z',
    dress: 'M78 72 Q100 64 122 72 L128 130 Q150 230 156 310 Q100 320 44 310 Q50 230 72 130 Z',
    suit: 'M72 70 Q100 60 128 70 L142 170 L120 176 L118 312 L104 312 L100 200 L96 312 L82 312 L80 176 L58 170 Z',
    knit: 'M66 74 Q100 60 134 74 L160 160 L142 166 L134 120 L134 200 Q100 206 66 200 L66 120 L58 166 L40 160 Z',
  }
  return (
    <svg viewBox="0 0 200 340" className={className} role="img" aria-label={`Look ${look.n}: ${look.name} in ${look.fabric.toLowerCase()}`}>
      <defs>
        <linearGradient id={id} x1="0" x2="1">
          <stop offset="0" stopColor={shade} />
          <stop offset="0.45" stopColor={color} />
          <stop offset="1" stopColor={shade} />
        </linearGradient>
        <pattern id={`${id}t`} width="4" height="4" patternUnits="userSpaceOnUse">
          <path d="M0 4 L4 0" stroke="#000" strokeOpacity="0.06" />
        </pattern>
      </defs>
      <circle cx="100" cy="40" r="17" fill="#d9cfc2" />
      <rect x="94" y="54" width="12" height="14" fill="#d9cfc2" />
      {kind === 'dress' && <path d="M86 312 L84 334 M114 312 L116 334" stroke="#d9cfc2" strokeWidth="7" strokeLinecap="round" />}
      {kind === 'knit' && <path d="M72 200 L76 330 L96 330 L100 210 L104 330 L124 330 L128 200 Z" fill="#2a2a2a" />}
      {kind === 'coat' && <path d="M82 300 L84 334 M118 300 L116 334" stroke="#2a2a2a" strokeWidth="8" strokeLinecap="round" />}
      <path d={bodies[kind]} fill={`url(#${id})`} />
      <path d={bodies[kind]} fill={`url(#${id}t)`} />
      {kind === 'coat' && <path d="M100 74 L100 300 M84 110 L100 140 L116 110" stroke="#000" strokeOpacity="0.25" fill="none" />}
      {kind === 'suit' && <path d="M88 72 L100 120 L112 72" stroke="#000" strokeOpacity="0.35" fill="none" />}
    </svg>
  )
}
