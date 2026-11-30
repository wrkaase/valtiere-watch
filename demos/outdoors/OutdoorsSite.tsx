'use client'

import dynamic from 'next/dynamic'
import { useEffect, useState } from 'react'
import { canRun3D, isSmallScreen, prefersReducedMotion } from '@/kit/gl'
import { useReveal } from '@/kit/useReveal'
import { COLORS, HOTSPOTS, TENTS, TIMES, type TimeId } from './data'
import { setGear, useGear } from './store'

const OutdoorScene = dynamic(() => import('./Scene'), { ssr: false })

const ORDER: TimeId[] = ['dawn', 'climb', 'camp', 'night']

export default function OutdoorsSite() {
  const [mode, setMode] = useState<'pending' | '3d' | 'static'>('pending')
  const [reduced, setReduced] = useState(false)
  const [mobile, setMobile] = useState(false)
  const [pick, setPick] = useState(1)
  const [sent, setSent] = useState(false)
  const time = useGear((s) => s.time)
  const color = useGear((s) => s.color)
  const fly = useGear((s) => s.fly)
  const hotspot = useGear((s) => s.hotspot)
  const hs = HOTSPOTS.find((h) => h.id === hotspot)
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
          setGear({ time: (el.dataset.time as TimeId) ?? 'camp', view: el.dataset.view === 'product' ? 'product' : 'hero' })
        }),
      { rootMargin: '-45% 0px -45% 0px' },
    )
    document.querySelectorAll('[data-time],[data-view]').forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [])

  const sky = TIMES[time].sky
  return (
    <div>
      <div className="fixed inset-0 z-0" aria-hidden="true">
        {mode === '3d' && <OutdoorScene reduced={reduced} mobile={mobile} />}
        {mode === 'static' && (
          <div className="h-full transition-colors duration-1000" style={{ background: sky }}>
            <svg viewBox="0 0 400 200" preserveAspectRatio="none" className="absolute bottom-0 h-1/2 w-full">
              <path d="M0 200 L0 120 L60 70 L110 110 L170 40 L230 100 L290 60 L350 105 L400 80 L400 200 Z" fill="#59654f" />
              <path d="M170 120 L190 100 L210 120 Z" fill="#e0662c" />
            </svg>
          </div>
        )}
      </div>

      <header className="fixed inset-x-0 top-0 z-30 flex items-center justify-between px-5 py-4 sm:px-8">
        <span className="cond rounded-sm bg-ink/70 px-2 text-2xl tracking-wider">ALTVIK</span>
        <nav aria-label="Sections" className="cond hidden gap-6 text-sm tracking-widest uppercase sm:flex">
          <a href="#story">Story</a>
          <a href="#explore">Explore</a>
          <a href="#compare">Compare</a>
        </nav>
        <span className="cond rounded-sm bg-signal px-3 py-1.5 text-sm tracking-widest text-ink uppercase">{TIMES[time].label}</span>
      </header>

      <main className="pointer-events-none relative z-10">
        <section data-time="dawn" className="flex min-h-svh flex-col justify-end px-5 pb-12 sm:px-8">
          <p className="cond text-sm tracking-[0.3em] uppercase">Altvik Fjell 2 · Ultralight two-person tent</p>
          <h1 className="cond mt-2 text-[clamp(4rem,14vw,12rem)] leading-[0.82] font-bold uppercase">
            Go further.
            <br />
            Carry less.
          </h1>
        </section>

        <section id="story" aria-label="A day on the ridge">
          {ORDER.map((t, i) => (
            <div key={t} data-time={t} className={`flex min-h-[110svh] items-center px-5 sm:px-8 ${i % 2 ? 'justify-end' : ''}`}>
              <div className="max-w-sm bg-snow/85 p-6 text-ink backdrop-blur">
                <p data-reveal className="cond text-sm tracking-[0.3em] text-moss uppercase">{TIMES[t].label}</p>
                <p data-reveal className="mt-3 text-xl leading-snug">{TIMES[t].text}</p>
              </div>
            </div>
          ))}
        </section>

        <section id="explore" data-view="product" data-time="camp" className="relative min-h-[170svh]">
          <div className="sticky top-0 flex min-h-svh items-end px-5 pb-8 sm:px-8">
            <div className="pointer-events-auto w-full max-w-md bg-snow/92 p-5 text-ink backdrop-blur sm:p-6">
              <h2 className="cond text-4xl font-bold uppercase">Explore the Fjell 2</h2>
              <p className="mt-1 text-sm text-ink/75">Tap the markers on the tent.</p>
              <div className="mt-4 min-h-20" aria-live="polite">
                {hs ? (
                  <p>
                    <strong className="cond text-xl uppercase">{hs.name}</strong>
                    <span className="mt-1 block text-sm text-ink/80">{hs.text}</span>
                  </p>
                ) : (
                  <ul className="flex flex-wrap gap-2">
                    {HOTSPOTS.map((h) => (
                      <li key={h.id}>
                        <button type="button" onClick={() => setGear({ hotspot: h.id })} className="border border-ink/25 px-3 py-1.5 text-sm hover:border-ink">
                          {h.name}
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
              <div className="mt-4 flex flex-wrap items-center gap-4 border-t border-ink/15 pt-4">
                <div role="radiogroup" aria-label="Fly colour" className="flex gap-2">
                  {COLORS.map((c) => (
                    <button key={c.id} type="button" role="radio" aria-checked={color === c.id} aria-label={c.name} onClick={() => setGear({ color: c.id })} className={`h-8 w-8 rounded-full border-2 ${color === c.id ? 'border-ink' : 'border-white'}`} style={{ background: c.fly }} />
                  ))}
                </div>
                <label className="flex items-center gap-2 text-sm">
                  <input type="checkbox" checked={fly} onChange={(e) => setGear({ fly: e.target.checked })} className="h-4 w-4 accent-moss" />
                  Show rain fly
                </label>
              </div>
            </div>
          </div>
        </section>

        <section id="compare" aria-labelledby="compare-title" className="pointer-events-auto relative bg-snow px-5 py-20 text-ink sm:px-8">
          <h2 id="compare-title" className="cond text-5xl font-bold uppercase">
            Compare the Fjell family
          </h2>
          <div className="mt-8 overflow-x-auto">
            <table className="w-full min-w-[560px] border-collapse text-left">
              <thead>
                <tr className="cond text-sm tracking-widest uppercase">
                  <th scope="col" className="py-3 pr-4 font-normal text-ink/70">Spec</th>
                  {TENTS.map((t, i) => (
                    <th key={t.name} scope="col" className="py-3 pr-4">
                      <button type="button" aria-pressed={pick === i} onClick={() => setPick(i)} className={`cond px-3 py-1 text-lg uppercase ${pick === i ? 'bg-ink text-snow' : 'hover:bg-ink/10'}`}>
                        {t.name}
                      </button>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {(['weight', 'packed', 'people', 'season', 'price'] as const).map((k) => (
                  <tr key={k} className="border-t border-ink/15">
                    <th scope="row" className="cond py-3 pr-4 font-normal tracking-widest text-ink/70 uppercase">
                      {{ weight: 'Trail weight', packed: 'Packed size', people: 'Sleeps', season: 'Season', price: 'Price' }[k]}
                    </th>
                    {TENTS.map((t, i) => (
                      <td key={t.name} className={`py-3 pr-4 text-lg transition-colors ${pick === i ? 'bg-signal/30 font-medium' : ''}`}>
                        {t[k]}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-3 text-xs text-ink/70">All specifications and prices are invented for this concept.</p>
        </section>

        <footer className="pointer-events-auto relative bg-ink px-5 py-16 text-snow sm:px-8">
          <form
            onSubmit={(e) => {
              e.preventDefault()
              setSent(true)
            }}
            className="max-w-md"
          >
            <label htmlFor="trip" className="cond text-2xl font-bold uppercase">
              Get trip reports
            </label>
            {sent ? (
              <p role="status" className="mt-3 text-sm text-snow/80">Thanks! (Concept site — nothing was sent or stored.)</p>
            ) : (
              <div className="mt-3 flex gap-2">
                <input id="trip" type="email" required autoComplete="email" placeholder="you@example.com" className="w-full border border-snow/30 bg-transparent px-3 py-2 placeholder:text-snow/50" />
                <button type="submit" className="cond bg-signal px-4 tracking-widest text-ink uppercase">Join</button>
              </div>
            )}
          </form>
          <p className="mt-12 text-xs text-snow/60">Altvik is a fictional brand — a Northstar Web Studio concept project.</p>
        </footer>
      </main>
    </div>
  )
}
