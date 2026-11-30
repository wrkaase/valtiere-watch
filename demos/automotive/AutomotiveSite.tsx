'use client'

import dynamic from 'next/dynamic'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { canRun3D, isSmallScreen, prefersReducedMotion } from '@/kit/gl'
import { useReveal } from '@/kit/useReveal'
import { INTERIORS, PAINTS, SPECS, WHEELS, type ViewId } from './data'
import { getCar, pointer, setCar, useCar } from './store'

const Stage = dynamic(() => import('./Stage'), { ssr: false })

function Fallback() {
  const paint = PAINTS.find((p) => p.id === useCar((s) => s.paint))?.hex ?? '#3b3d42'
  return (
    <div className="flex h-full items-center justify-center" aria-hidden="true">
      <svg viewBox="-260 -150 520 200" className="w-[min(90vw,1000px)]">
        <ellipse cx="0" cy="38" rx="250" ry="10" fill="#000" opacity="0.12" />
        <path d="M228 30 L192 30 A47 47 0 0 0 98 30 L-98 30 A47 47 0 0 0 -192 30 L-222 30 C-240 28 -242 8 -236 -2 C-220 -14 -160 -20 -90 -26 C-55 -50 -20 -68 25 -68 C80 -69 120 -58 195 -30 C210 -32 230 -30 236 -22 C242 -4 238 20 228 30 Z" fill={paint} />
        <path d="M-90 -26 C-55 -48 -20 -64 25 -64 C78 -65 116 -55 186 -30 Z" fill="#0f1215" opacity="0.85" />
        {[-145, 145].map((x) => (
          <g key={x}>
            <circle cx={x} cy="30" r="40" fill="#151515" />
            <circle cx={x} cy="30" r="27" fill="#a9acb0" />
          </g>
        ))}
      </svg>
    </div>
  )
}

const NAV = [
  ['design', 'Design'],
  ['performance', 'Performance'],
  ['configure', 'Configure'],
  ['interior', 'Interior'],
] as const

export default function AutomotiveSite() {
  const [mode, setMode] = useState<'pending' | '3d' | 'static'>('pending')
  const [reduced, setReduced] = useState(false)
  const [mobile, setMobile] = useState(false)
  const [sent, setSent] = useState(false)
  const paint = useCar((s) => s.paint)
  const wheel = useCar((s) => s.wheel)
  const interior = useCar((s) => s.interior)
  const view = useCar((s) => s.view)
  const canvasWrap = useRef<HTMLDivElement>(null)
  useReveal([])

  useEffect(() => {
    setReduced(prefersReducedMotion())
    setMobile(isSmallScreen())
    setMode(canRun3D() ? '3d' : 'static')

    // Each section with data-view sets the camera shot when it reaches the middle of the screen.
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setCar({ view: (e.target as HTMLElement).dataset.view as ViewId })
      },
      { rootMargin: '-45% 0px -45% 0px' },
    )
    document.querySelectorAll('[data-view]').forEach((el) => io.observe(el))

    const move = (e: PointerEvent) => {
      pointer.x = (e.clientX / window.innerWidth) * 2 - 1
      pointer.y = -((e.clientY / window.innerHeight) * 2 - 1)
    }
    window.addEventListener('pointermove', move, { passive: true })
    return () => {
      io.disconnect()
      window.removeEventListener('pointermove', move)
    }
  }, [])

  // Drag to turn the car while configuring.
  useEffect(() => {
    const el = canvasWrap.current
    if (!el) return
    let lastX = 0
    const down = (e: PointerEvent) => {
      if (getCar().view !== 'config') return
      pointer.dragging = true
      lastX = e.clientX
    }
    const mv = (e: PointerEvent) => {
      if (!pointer.dragging) return
      pointer.drag += (e.clientX - lastX) * 0.008
      lastX = e.clientX
    }
    const up = () => (pointer.dragging = false)
    el.addEventListener('pointerdown', down)
    window.addEventListener('pointermove', mv)
    window.addEventListener('pointerup', up)
    return () => {
      el.removeEventListener('pointerdown', down)
      window.removeEventListener('pointermove', mv)
      window.removeEventListener('pointerup', up)
    }
  }, [mode])

  const submit = (e: FormEvent) => {
    e.preventDefault()
    setSent(true)
  }

  const paintName = PAINTS.find((p) => p.id === paint)?.name
  const opt = 'rounded-full border px-4 py-2 text-xs uppercase tracking-[0.14em] transition-colors'

  return (
    <div className="relative">
      <div ref={canvasWrap} className="fixed inset-0 z-0 touch-pan-y" style={{ cursor: view === 'config' ? 'grab' : 'default' }}>
        {mode === '3d' && <Stage reduced={reduced} mobile={mobile} />}
        {mode === 'static' && <Fallback />}
      </div>

      <header className="fixed inset-x-0 top-0 z-30 flex items-center justify-between px-5 py-5 sm:px-10">
        <a href="#top" className="wide text-lg tracking-[0.3em]">
          HALDEN
        </a>
        <nav aria-label="Sections" className="hidden md:block">
          <ul className="flex gap-8 text-[11px] uppercase tracking-[0.2em]">
            {NAV.map(([id, l]) => (
              <li key={id}>
                <a href={`#${id}`} className="hover:text-signal">
                  {l}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <a href="#reserve" className="rounded-full bg-graphite px-4 py-2 text-[11px] uppercase tracking-[0.2em] text-paper hover:bg-signal">
          Test drive
        </a>
      </header>

      <main className="pointer-events-none relative z-10">
        {/* Hero */}
        <section id="top" data-view="hero" className="flex min-h-svh flex-col justify-between px-5 pt-28 pb-10 sm:px-10">
          <p className="mono text-xs">Halden Strata · Electric grand tourer · Concept</p>
          <div>
            <h1 className="wide text-[clamp(4.5rem,19vw,20rem)] leading-[0.8] tracking-[-0.02em]">STRATA</h1>
            <div className="mt-6 flex flex-wrap items-end justify-between gap-6">
              <p className="max-w-md text-lg">The grand tourer, rewritten in electricity. Four seats, one long horizon.</p>
              <div className="pointer-events-auto flex gap-3">
                <a href="#configure" className="rounded-full bg-graphite px-6 py-3.5 text-xs uppercase tracking-[0.18em] text-paper hover:bg-signal">
                  Configure yours
                </a>
                <a href="#design" className="rounded-full border border-graphite/30 px-6 py-3.5 text-xs uppercase tracking-[0.18em] hover:border-signal hover:text-signal">
                  Explore
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* Design */}
        <section id="design" data-view="design" className="flex min-h-[130svh] items-start px-5 pt-28 sm:px-10">
          <div className="max-w-sm">
            <p data-reveal className="mono text-xs text-signal-ink">01 — Design</p>
            <h2 data-reveal className="wide mt-4 text-5xl leading-[0.9] sm:text-6xl">ONE LINE.</h2>
            <p data-reveal className="mt-5 text-base text-graphite/80">
              A single unbroken shoulder runs from the light bar to the ducktail. No vents that don’t breathe, no creases that don’t work.
            </p>
          </div>
        </section>

        {/* Performance */}
        <section id="performance" data-view="front" className="flex min-h-[130svh] flex-col justify-end px-5 pb-16 sm:px-10">
          <p data-reveal className="mono text-xs text-signal-ink">02 — Performance</p>
          <dl className="mt-6 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-graphite/10 bg-graphite/10 md:grid-cols-4">
            {SPECS.map((s, i) => (
              <div key={s.k} data-reveal data-delay={String(i * 0.06)} className="bg-paper/85 p-5 backdrop-blur sm:p-7">
                <dt className="mono text-[11px] text-graphite/75">{s.k}</dt>
                <dd className="wide mt-3 text-5xl sm:text-6xl">
                  {s.v}
                  <span className="ml-1 text-lg text-signal">{s.u}</span>
                </dd>
              </div>
            ))}
          </dl>
          <p className="mono mt-3 text-[10px] text-graphite/70">Figures are invented for this concept.</p>
        </section>

        {/* Rear view interlude */}
        <section data-view="rear" className="flex min-h-[110svh] items-center justify-end px-5 sm:px-10">
          <p data-reveal className="wide max-w-md text-right text-4xl leading-[0.95] sm:text-5xl">
            A LIGHT BAR YOU’LL RECOGNISE <span className="text-signal">IN THE DARK.</span>
          </p>
        </section>

        {/* Configure */}
        <section id="configure" data-view="config" className="relative min-h-[150svh]">
          <div className="sticky top-0 flex min-h-svh flex-col justify-end px-5 pb-8 sm:px-10">
            <div className="pointer-events-auto rounded-2xl border border-graphite/10 bg-paper/85 p-5 backdrop-blur-md sm:max-w-md sm:p-6">
              <p className="mono text-xs text-signal-ink">03 — Configure</p>
              <h2 className="wide mt-2 text-3xl">YOUR STRATA</h2>
              <fieldset className="mt-5">
                <legend className="mono text-[11px] text-graphite/75">Paint · {paintName}</legend>
                <div className="mt-2 flex gap-2" role="radiogroup" aria-label="Paint">
                  {PAINTS.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      role="radio"
                      aria-checked={paint === p.id}
                      aria-label={p.name}
                      onClick={() => setCar({ paint: p.id })}
                      className={`h-9 w-9 rounded-full border-2 transition-transform ${paint === p.id ? 'scale-110 border-signal' : 'border-white'}`}
                      style={{ background: p.hex, boxShadow: '0 1px 4px rgba(0,0,0,.25)' }}
                    />
                  ))}
                </div>
              </fieldset>
              <fieldset className="mt-5">
                <legend className="mono text-[11px] text-graphite/75">Wheels</legend>
                <div className="mt-2 flex flex-wrap gap-2" role="radiogroup" aria-label="Wheels">
                  {WHEELS.map((w) => (
                    <button key={w.id} type="button" role="radio" aria-checked={wheel === w.id} onClick={() => setCar({ wheel: w.id })} className={`${opt} ${wheel === w.id ? 'border-graphite bg-graphite text-paper' : 'border-graphite/25'}`}>
                      {w.name}
                    </button>
                  ))}
                </div>
              </fieldset>
              <fieldset className="mt-5">
                <legend className="mono text-[11px] text-graphite/75">Interior</legend>
                <div className="mt-2 flex flex-wrap gap-2" role="radiogroup" aria-label="Interior">
                  {INTERIORS.map((w) => (
                    <button key={w.id} type="button" role="radio" aria-checked={interior === w.id} onClick={() => setCar({ interior: w.id })} className={`${opt} ${interior === w.id ? 'border-graphite bg-graphite text-paper' : 'border-graphite/25'}`}>
                      {w.name}
                    </button>
                  ))}
                </div>
              </fieldset>
              <div className="mt-5 flex flex-wrap gap-2 border-t border-graphite/10 pt-4">
                {(['config', 'front', 'rear', 'design', 'interior'] as ViewId[]).map((v) => (
                  <button key={v} type="button" onClick={() => setCar({ view: v })} aria-pressed={view === v} className={`mono rounded-full px-3 py-1.5 text-[11px] ${view === v ? 'bg-signal text-white' : 'text-graphite/70 hover:text-graphite'}`}>
                    {v === 'config' ? '3/4' : v === 'design' ? 'Side' : v[0].toUpperCase() + v.slice(1)}
                  </button>
                ))}
              </div>
              <p className="mono mt-3 hidden text-[10px] text-graphite/70 sm:block">Drag the car to turn it.</p>
            </div>
          </div>
        </section>

        {/* Interior */}
        <section id="interior" data-view="interior" className="flex min-h-[130svh] items-end px-5 pb-16 sm:px-10">
          <div className="max-w-md rounded-2xl bg-paper/85 p-6 backdrop-blur">
            <p data-reveal className="mono text-xs text-signal-ink">04 — Interior</p>
            <h2 data-reveal className="wide mt-3 text-4xl leading-[0.95]">QUIET, BY DESIGN.</h2>
            <p data-reveal className="mt-4 text-graphite/80">
              Wool, walnut and one long screen that disappears when you don’t need it. Everything you touch is real material.
            </p>
          </div>
        </section>

        {/* Reserve */}
        <section id="reserve" data-view="hero" className="bg-paper px-5 py-24 sm:px-10">
          <div className="mx-auto grid max-w-6xl gap-12 md:grid-cols-2">
            <div>
              <p className="mono text-xs text-signal-ink">05 — Test drive</p>
              <h2 className="wide mt-3 text-5xl leading-[0.9]">DRIVE IT FIRST.</h2>
              <p className="mt-5 max-w-sm text-graphite/80">
                Request a test drive of the {paintName} Strata you configured. A Halden specialist would be in touch to arrange a time.
              </p>
            </div>
            <form onSubmit={submit} className="pointer-events-auto space-y-4" aria-describedby="demo-note">
              {sent ? (
                <p role="status" className="rounded-2xl border border-graphite/15 p-6">
                  <span className="wide block text-2xl">REQUEST RECEIVED.</span>
                  <span className="mt-2 block text-sm text-graphite/70">This is a concept site, so nothing was sent and no data was stored.</span>
                </p>
              ) : (
                <>
                  {[
                    ['name', 'Full name', 'text', 'name'],
                    ['email', 'Email', 'email', 'email'],
                    ['city', 'Nearest city', 'text', 'address-level2'],
                  ].map(([id, l, t, ac]) => (
                    <label key={id} className="block">
                      <span className="mono text-[11px] text-graphite/75">{l}</span>
                      <input required name={id} type={t} autoComplete={ac} className="mt-1 block w-full border-b border-graphite/25 bg-transparent py-3 text-lg outline-none focus:border-signal" />
                    </label>
                  ))}
                  <button type="submit" className="mt-4 rounded-full bg-graphite px-7 py-3.5 text-xs uppercase tracking-[0.18em] text-paper hover:bg-signal">
                    Request test drive
                  </button>
                  <p id="demo-note" className="mono text-[10px] text-graphite/70">
                    Demo form — submissions aren’t sent or stored.
                  </p>
                </>
              )}
            </form>
          </div>
        </section>
      </main>

      <footer className="relative z-10 border-t border-graphite/10 bg-paper px-5 py-10 pb-16 sm:px-10">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <span className="wide tracking-[0.3em]">HALDEN</span>
          <p className="mono text-[11px] text-graphite/75">Halden is a fictional brand — a Northstar Web Studio concept project.</p>
        </div>
      </footer>
    </div>
  )
}
