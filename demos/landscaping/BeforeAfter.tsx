'use client'

import { useState } from 'react'

/* Illustrated before/after of the same yard, with an accessible range slider. */
function Scene({ after }: { after: boolean }) {
  return (
    <svg viewBox="0 0 800 500" className="h-full w-full" aria-hidden="true" preserveAspectRatio="xMidYMid slice">
      <rect width="800" height="500" fill={after ? '#cfe0d9' : '#d9d6cf'} />
      <rect y="300" width="800" height="200" fill={after ? '#7fa05a' : '#b9ab86'} />
      <rect x="40" y="150" width="300" height="150" fill="#e9e2d4" />
      <rect x="140" y="210" width="60" height="90" fill="#6b5546" />
      <path d="M30 150 L190 70 L350 150 Z" fill="#8a6a4a" />
      {after ? (
        <>
          <path d="M190 300 C260 360 330 380 420 470" stroke="#d8cfbd" strokeWidth="34" fill="none" strokeDasharray="38 14" />
          <rect x="430" y="330" width="260" height="110" rx="4" fill="#cfc6b4" />
          <ellipse cx="560" cy="385" rx="70" ry="22" fill="#5b8fa0" />
          {[[620, 240, 60], [720, 260, 48], [470, 255, 40]].map(([x, y, r], i) => (
            <g key={i}>
              <rect x={x - 5} y={y} width="10" height="60" fill="#6b4f3a" />
              <circle cx={x} cy={y} r={r} fill={i % 2 ? '#4d7340' : '#5f8a4c'} />
            </g>
          ))}
          {Array.from({ length: 14 }).map((_, i) => (
            <circle key={i} cx={30 + i * 26} cy={318 + (i % 3) * 8} r="9" fill={['#c98bb0', '#e6c35a', '#4f7a3a'][i % 3]} />
          ))}
        </>
      ) : (
        <>
          <rect x="420" y="340" width="220" height="90" fill="#a7a197" />
          <path d="M440 360 L520 400 M560 350 L600 420" stroke="#857e73" strokeWidth="3" />
          <rect x="655" y="230" width="10" height="90" fill="#6b4f3a" />
          <path d="M660 230 L630 200 M660 240 L695 205" stroke="#6b4f3a" strokeWidth="5" />
          {Array.from({ length: 9 }).map((_, i) => (
            <ellipse key={i} cx={60 + i * 85} cy={330 + (i % 2) * 70} rx="30" ry="6" fill="#9f9370" />
          ))}
        </>
      )}
    </svg>
  )
}

export default function BeforeAfter() {
  const [v, setV] = useState(50)
  return (
    <figure>
      <div className="relative aspect-[8/5] overflow-hidden rounded-3xl">
        <Scene after />
        <div className="absolute inset-0" style={{ clipPath: `inset(0 ${100 - v}% 0 0)` }}>
          <Scene after={false} />
        </div>
        <div className="pointer-events-none absolute inset-y-0 w-0.5 bg-white" style={{ left: `${v}%` }}>
          <span className="absolute top-1/2 left-1/2 flex h-10 w-10 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white text-sm shadow">⇆</span>
        </div>
        <span className="absolute top-4 left-4 rounded-full bg-black/55 px-3 py-1 text-xs text-white">Before</span>
        <span className="absolute top-4 right-4 rounded-full bg-black/55 px-3 py-1 text-xs text-white">After</span>
      </div>
      <label htmlFor="ba" className="sr-only">
        Compare before and after
      </label>
      <input id="ba" type="range" min={0} max={100} value={v} onChange={(e) => setV(Number(e.target.value))} className="mt-4 w-full accent-moss" />
      <figcaption className="mt-2 text-sm text-soil/70">Illustration of a fictional project — drag to compare.</figcaption>
    </figure>
  )
}
