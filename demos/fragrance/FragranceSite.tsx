'use client'

import dynamic from 'next/dynamic'
import { useEffect, useRef, useState } from 'react'
import { canRun3D, isSmallScreen, prefersReducedMotion } from '@/kit/gl'
import { useReveal } from '@/kit/useReveal'
import { LAYERS, SCENTS, type Layer, type ScentId } from './data'
import { drag, setScent, useScent } from './store'

const BottleStage = dynamic(() => import('./Bottle'), { ssr: false })

const QUIZ: { q: string; a: [string, ScentId][] }[] = [
  { q: 'Your ideal hour?', a: [['Midnight', 'ambre'], ['Dusk', 'rose'], ['Early morning', 'vetiver']] },
  { q: 'Pick a texture', a: [['Velvet', 'ambre'], ['Silk', 'rose'], ['Linen', 'vetiver']] },
  { q: 'Where would you rather be?', a: [['A library', 'ambre'], ['A garden at night', 'rose'], ['A forest after rain', 'vetiver']] },
]

function FallbackBottle({ color }: { color: string }) {
  return (
    <svg viewBox="0 0 200 300" className="h-[55vh]" aria-hidden="true">
      <rect x="78" y="40" width="44" height="44" fill="#d6b26b" />
      <rect x="86" y="84" width="28" height="10" fill="#2a2320" />
      <path d="M40 120 L60 98 L140 98 L160 120 L160 270 L40 270 Z" fill="rgba(255,255,255,0.12)" stroke="rgba(255,255,255,0.5)" />
      <path d="M48 175 L152 175 L152 262 L48 262 Z" fill={color} opacity="0.85" />
    </svg>
  )
}

export default function FragranceSite() {
  const [mode, setMode] = useState<'pending' | '3d' | 'static'>('pending')
  const [reduced, setReduced] = useState(false)
  const [mobile, setMobile] = useState(false)
  const [answers, setAnswers] = useState<ScentId[]>([])
  const [joined, setJoined] = useState(false)
  const scentId = useScent((s) => s.scent)
  const layer = useScent((s) => s.layer)
  const scent = SCENTS.find((s) => s.id === scentId)!
  const stage = useRef<HTMLDivElement>(null)
  useReveal([])

  useEffect(() => {
    setReduced(prefersReducedMotion())
    setMobile(isSmallScreen())
    setMode(canRun3D() ? '3d' : 'static')
    const io = new IntersectionObserver(
      (es) =>
        es.forEach((e) => {
          if (!e.isIntersecting) return
          const el = e.target as HTMLElement
          setScent({ shot: (el.dataset.shot as 'hero') ?? 'hero', layer: (el.dataset.layer as Layer) ?? null })
        }),
      { rootMargin: '-45% 0px -45% 0px' },
    )
    document.querySelectorAll('[data-shot]').forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [])

  // drag to turn the flacon
  useEffect(() => {
    const el = stage.current
    if (!el) return
    let last = 0
    let lastT = 0
    const down = (e: PointerEvent) => {
      drag.active = true
      last = e.clientX
      lastT = performance.now()
    }
    const move = (e: PointerEvent) => {
      if (!drag.active) return
      const dx = (e.clientX - last) * 0.01
      drag.x += dx
      drag.v = (dx / Math.max(1, performance.now() - lastT)) * 1000
      last = e.clientX
      lastT = performance.now()
    }
    const up = () => (drag.active = false)
    el.addEventListener('pointerdown', down)
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)
    return () => {
      el.removeEventListener('pointerdown', down)
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
    }
  }, [])

  const result = answers.length === QUIZ.length ? (['ambre', 'rose', 'vetiver'] as ScentId[]).sort((a, b) => answers.filter((x) => x === b).length - answers.filter((x) => x === a).length)[0] : null

  return (
    <div className="relative">
      {/* atmosphere: colour shifts with the selected scent */}
      <div className="fixed inset-0 z-0 transition-[background] duration-[1.6s]" style={{ background: `radial-gradient(ellipse at 50% 55%, ${scent.bg[1]} 0%, ${scent.bg[0]} 70%)` }} aria-hidden="true">
        <p className="display pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 text-center text-[24vw] leading-none text-white/[0.035] select-none">Solenne</p>
      </div>
      <div ref={stage} className="fixed inset-0 z-[1] flex touch-pan-y items-center justify-center" style={{ cursor: 'grab' }} aria-hidden="true">
        {mode === '3d' && <BottleStage reduced={reduced} mobile={mobile} />}
        {mode === 'static' && <FallbackBottle color={scent.liquid} />}
      </div>

      <header className="fixed inset-x-0 top-0 z-20 flex items-center justify-between px-6 py-6 text-[11px] tracking-[0.35em] uppercase sm:px-10">
        <span className="display text-lg tracking-[0.4em]">Solenne</span>
        <nav aria-label="Sections" className="hidden gap-8 sm:flex">
          <a href="#collection">Collection</a>
          <a href="#notes">Notes</a>
          <a href="#finder">Finder</a>
        </nav>
      </header>

      <main className="pointer-events-none relative z-10">
        <section data-shot="hero" className="flex min-h-svh flex-col justify-end px-6 pb-14 sm:px-10">
          <p className="text-[11px] tracking-[0.35em] text-cream/70 uppercase">Maison de parfum · Eau de parfum 75 ml</p>
          <h1 className="display mt-4 max-w-3xl text-[clamp(3rem,8vw,7rem)] leading-[0.95]">
            Scent, <em>slowly</em> made.
          </h1>
          <p className="mt-5 max-w-sm text-cream/75">Three fragrances, each built around one raw material we refused to rush.</p>
        </section>

        <section id="collection" data-shot="close" className="relative min-h-[160svh]">
          <div className="sticky top-0 flex min-h-svh flex-col justify-end px-6 pb-12 sm:px-10">
            <div className="pointer-events-auto max-w-md">
              <p className="text-[11px] tracking-[0.35em] text-cream/70 uppercase">The collection</p>
              <h2 key={scent.id} className="display fade mt-3 text-5xl sm:text-6xl">
                {scent.name}
              </h2>
              <p className="mt-2 text-lg text-cream/80 italic">{scent.line}</p>
              <p className="mt-4 text-sm text-cream/70">{scent.story}</p>
              <div role="radiogroup" aria-label="Fragrance" className="mt-6 flex gap-3">
                {SCENTS.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    role="radio"
                    aria-checked={scentId === s.id}
                    onClick={() => setScent({ scent: s.id })}
                    className={`flex items-center gap-2 rounded-full border px-4 py-2 text-xs tracking-[0.12em] uppercase transition-colors ${scentId === s.id ? 'border-cream bg-cream text-night' : 'border-cream/30 hover:border-cream/70'}`}
                  >
                    <span className="h-2.5 w-2.5 rounded-full" style={{ background: s.liquid }} aria-hidden="true" />
                    {s.name.split(' ')[0]}
                  </button>
                ))}
              </div>
              <p className="mt-4 text-[11px] text-cream/60">Drag the bottle to turn it.</p>
            </div>
          </div>
        </section>

        <section id="notes" aria-label="Scent pyramid">
          {LAYERS.map((l, i) => (
            <div key={l} data-shot={l === 'top' ? 'top' : l === 'heart' ? 'close' : 'side'} data-layer={l} className={`flex min-h-[110svh] items-center px-6 sm:px-10 ${i % 2 ? 'justify-end text-right' : ''}`}>
              <div className="max-w-xs">
                <p data-reveal className="text-[11px] tracking-[0.35em] text-cream/70 uppercase">
                  {['First minutes', 'First hours', 'All day'][i]}
                </p>
                <h2 data-reveal className="display mt-3 text-5xl capitalize">
                  {l} notes
                </h2>
                <ul className="mt-4 space-y-1 text-lg">
                  {scent.notes[l].map((n) => (
                    <li key={n} data-reveal>
                      {n}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
          <span className="sr-only" aria-live="polite">
            {layer ? `${layer} notes` : ''}
          </span>
        </section>

        <section id="finder" data-shot="hero" className="pointer-events-auto relative bg-night/85 px-6 py-24 backdrop-blur sm:px-10">
          <h2 className="display text-5xl">Find your scent</h2>
          <p className="mt-2 text-cream/70">Three questions. No wrong answers.</p>
          <div className="mt-10 grid gap-10 md:grid-cols-3">
            {QUIZ.map((q, qi) => (
              <fieldset key={q.q}>
                <legend className="text-[11px] tracking-[0.3em] text-cream/70 uppercase">
                  {qi + 1}. {q.q}
                </legend>
                <div className="mt-3 flex flex-col gap-2">
                  {q.a.map(([label, id]) => (
                    <button
                      key={label}
                      type="button"
                      aria-pressed={answers[qi] === id}
                      onClick={() => setAnswers((a) => Object.assign([...a], { [qi]: id }))}
                      className={`border px-4 py-3 text-left transition-colors ${answers[qi] === id ? 'border-cream bg-cream text-night' : 'border-cream/25 hover:border-cream/60'}`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </fieldset>
            ))}
          </div>
          <div className="mt-10 min-h-20" aria-live="polite">
            {result && (
              <p className="fade">
                Your scent is <strong className="display text-3xl font-normal">{SCENTS.find((s) => s.id === result)!.name}</strong>.{' '}
                <button type="button" className="underline underline-offset-4" onClick={() => { setScent({ scent: result }); document.getElementById('collection')?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' }) }}>
                  See it
                </button>
              </p>
            )}
          </div>
        </section>

        <footer className="pointer-events-auto relative bg-night px-6 pt-16 pb-20 sm:px-10">
          <div className="flex flex-wrap items-end justify-between gap-8">
            <form
              onSubmit={(e) => {
                e.preventDefault()
                setJoined(true)
              }}
              className="w-full max-w-sm"
            >
              <label htmlFor="news" className="text-[11px] tracking-[0.3em] text-cream/70 uppercase">
                Letters from the atelier
              </label>
              {joined ? (
                <p role="status" className="mt-3 text-sm text-cream/80">Thank you. (Concept site — nothing was sent or stored.)</p>
              ) : (
                <div className="mt-3 flex border-b border-cream/30">
                  <input id="news" type="email" required autoComplete="email" placeholder="Email" className="w-full bg-transparent py-2 outline-none placeholder:text-cream/40" />
                  <button type="submit" className="text-xs tracking-[0.2em] uppercase">Join</button>
                </div>
              )}
            </form>
            <p className="text-xs text-cream/60">Solenne is a fictional perfume house — a Northstar Web Studio concept project.</p>
          </div>
        </footer>
      </main>
    </div>
  )
}
