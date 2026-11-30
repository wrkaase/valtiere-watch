'use client'

import dynamic from 'next/dynamic'
import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { canRun3D, isSmallScreen, prefersReducedMotion } from '@/kit/gl'
import { useReveal } from '@/kit/useReveal'
import { FINISHES, PARTS, SPEC_TABS } from './data'
import { scrollState, setTech, useTech } from './store'

gsap.registerPlugin(ScrollTrigger)
const SpeakerStage = dynamic(() => import('./Speaker'), { ssr: false })

export default function TechSite() {
  const [mode, setMode] = useState<'pending' | '3d' | 'static'>('pending')
  const [reduced, setReduced] = useState(false)
  const [mobile, setMobile] = useState(false)
  const [tab, setTab] = useState<keyof typeof SPEC_TABS>('Audio')
  const [room, setRoom] = useState(30)
  const [playing, setPlaying] = useState(false)
  const [sent, setSent] = useState(false)
  const part = useTech((s) => s.part)
  const finish = useTech((s) => s.finish)
  const exploded = useRef<HTMLElement>(null)
  const info = PARTS.find((p) => p.id === part)
  useReveal([])

  useEffect(() => {
    const r = prefersReducedMotion()
    setReduced(r)
    setMobile(isSmallScreen())
    setMode(canRun3D() ? '3d' : 'static')
    // Scroll drives the exploded view: apart in the first half, hold, then back together.
    const st = ScrollTrigger.create({
      trigger: exploded.current,
      start: 'top top',
      end: 'bottom bottom',
      scrub: r ? true : 0.6,
      onUpdate: (self) => {
        const p = self.progress
        scrollState.explode = p < 0.4 ? p / 0.4 : p > 0.85 ? 1 - (p - 0.85) / 0.15 : 1
        scrollState.spin = p * Math.PI * 0.8
        setTech({ explode: scrollState.explode })
      },
    })
    return () => st.kill()
  }, [])

  const coverage = Math.min(100, Math.round((60 / room) * 100))

  return (
    <div>
      <div className="fixed inset-0 z-0" aria-hidden="true">
        {mode === '3d' && <SpeakerStage reduced={reduced} mobile={mobile} />}
        {mode === 'static' && (
          <div className="flex h-full items-center justify-center">
            <div className="h-[46vh] w-[18vh] rounded-[2.2vh] shadow-2xl" style={{ background: FINISHES.find((f) => f.id === finish)!.knit }} />
          </div>
        )}
      </div>

      <header className="fixed inset-x-0 top-0 z-30 flex items-center justify-between px-5 py-4 sm:px-8">
        <span className="text-lg font-semibold tracking-tight">VOLL</span>
        <nav aria-label="Sections" className="mono hidden gap-6 text-xs uppercase sm:flex">
          <a href="#inside">Inside</a>
          <a href="#sound">Sound</a>
          <a href="#specs">Specs</a>
        </nav>
        <a href="#order" className="rounded-full bg-ink px-4 py-2 text-xs font-medium text-cloud">
          Pre-order
        </a>
      </header>

      <main className="pointer-events-none relative z-10">
        <section className="flex min-h-svh flex-col justify-between px-5 pt-28 pb-10 sm:px-8">
          <p className="mono text-xs uppercase">VOLL One · Smart speaker</p>
          <div>
            <h1 className="text-[clamp(3.5rem,10vw,9rem)] leading-[0.88] font-semibold tracking-[-0.05em]">
              Room-filling.
              <br />
              <span className="text-volt">Room-aware.</span>
            </h1>
            <p className="mt-5 max-w-sm text-ink/75">It listens to the room first, then tunes itself to it. Scroll to look inside.</p>
          </div>
        </section>

        <section id="inside" ref={exploded} aria-label="Exploded view" className="relative h-[320svh]">
          <div className="sticky top-0 flex h-svh items-center px-5 sm:px-8">
            <ol className="pointer-events-auto max-w-xs space-y-1">
              {PARTS.map((p, i) => (
                <li key={p.id}>
                  <button type="button" onClick={() => setTech({ part: p.id })} aria-pressed={part === p.id} className={`mono w-full py-1.5 text-left text-xs uppercase transition-colors ${part === p.id ? 'text-volt' : 'text-ink/70 hover:text-ink'}`}>
                    {String(i + 1).padStart(2, '0')} {p.name}
                  </button>
                </li>
              ))}
            </ol>
            <div className="absolute right-5 bottom-10 max-w-xs rounded-2xl bg-white/80 p-5 backdrop-blur sm:right-8" aria-live="polite">
              {info ? (
                <>
                  <p className="text-lg font-semibold">{info.name}</p>
                  <p className="mt-1 text-sm text-ink/75">{info.text}</p>
                </>
              ) : (
                <p className="text-sm text-ink/75">Select a component — or hover it on the speaker once it’s apart.</p>
              )}
            </div>
          </div>
        </section>

        <section id="sound" aria-labelledby="sound-title" className="pointer-events-auto relative bg-ink px-5 py-24 text-cloud sm:px-8">
          <div className="mx-auto grid max-w-6xl items-center gap-12 md:grid-cols-2">
            <div>
              <h2 id="sound-title" className="text-5xl font-semibold tracking-[-0.04em]">
                Tunes itself to your room.
              </h2>
              <p className="mt-4 text-cloud/75">Six microphones measure reflections from your walls, then the DSP corrects for them — in about four seconds.</p>
              <label htmlFor="room" className="mono mt-10 block text-xs uppercase text-cloud/70">
                Room size: {room} m²
              </label>
              <input id="room" type="range" min={10} max={120} value={room} onChange={(e) => setRoom(Number(e.target.value))} className="mt-3 w-full accent-volt" />
              <p className="mt-3 text-sm text-cloud/80">
                {coverage >= 100 ? 'One speaker fills this room.' : `One speaker covers about ${coverage}% — add ${Math.ceil(100 / coverage) - 1} more for full coverage.`}
              </p>
              <button type="button" onClick={() => setPlaying((p) => !p)} aria-pressed={playing} className="mt-8 rounded-full border border-cloud/30 px-5 py-2.5 text-sm hover:border-cloud">
                {playing ? 'Stop room scan' : 'Run room scan'}
              </button>
            </div>
            <div className="relative mx-auto aspect-square w-full max-w-sm" aria-hidden="true">
              {[0, 1, 2, 3].map((i) => (
                <span key={i} className={`absolute inset-0 m-auto rounded-full border border-volt/60 ${playing && !reduced ? 'ping' : ''}`} style={{ width: `${30 + i * 22}%`, height: `${30 + i * 22}%`, animationDelay: `${i * 0.5}s`, opacity: 1 - i * 0.2 }} />
              ))}
              <span className="absolute inset-0 m-auto h-[18%] w-[18%] rounded-full bg-volt" />
              <span className="absolute inset-0 m-auto rounded-sm border border-dashed border-cloud/30" style={{ width: `${Math.min(100, 40 + room * 0.5)}%`, height: `${Math.min(100, 40 + room * 0.5)}%` }} />
            </div>
          </div>
        </section>

        <section id="specs" aria-labelledby="specs-title" className="pointer-events-auto relative bg-cloud px-5 py-24 sm:px-8">
          <div className="mx-auto max-w-6xl">
            <h2 id="specs-title" className="text-5xl font-semibold tracking-[-0.04em]">
              Specifications
            </h2>
            <div role="tablist" aria-label="Specification groups" className="mt-8 flex gap-2">
              {(Object.keys(SPEC_TABS) as (keyof typeof SPEC_TABS)[]).map((t) => (
                <button key={t} role="tab" aria-selected={tab === t} onClick={() => setTab(t)} className={`rounded-full px-4 py-2 text-sm ${tab === t ? 'bg-ink text-cloud' : 'bg-ink/5 hover:bg-ink/10'}`}>
                  {t}
                </button>
              ))}
            </div>
            <div role="tabpanel" aria-label={tab}>
            <dl className="mt-6 divide-y divide-ink/10 border-y border-ink/10">
              {SPEC_TABS[tab].map(([k, v]) => (
                <div key={k} className="grid gap-2 py-4 sm:grid-cols-3">
                  <dt className="mono text-xs text-ink/70 uppercase">{k}</dt>
                  <dd className="sm:col-span-2">{v}</dd>
                </div>
              ))}
            </dl>
            </div>
            <p className="mono mt-3 text-[11px] text-ink/70">Specifications are invented for this concept.</p>

            <div id="order" className="mt-20 grid gap-10 md:grid-cols-2">
              <div>
                <h2 className="text-4xl font-semibold tracking-[-0.04em]">Choose a finish</h2>
                <div role="radiogroup" aria-label="Finish" className="mt-6 flex gap-3">
                  {FINISHES.map((f) => (
                    <button key={f.id} type="button" role="radio" aria-checked={finish === f.id} onClick={() => setTech({ finish: f.id })} className={`flex items-center gap-2 rounded-full border px-4 py-2 text-sm ${finish === f.id ? 'border-ink' : 'border-ink/20'}`}>
                      <span className="h-4 w-4 rounded-full border border-ink/20" style={{ background: f.knit }} aria-hidden="true" />
                      {f.name}
                    </button>
                  ))}
                </div>
              </div>
              {sent ? (
                <p role="status" className="self-end rounded-2xl bg-white p-6">You’re on the list. <span className="text-ink/70">(Concept site — nothing was sent or stored.)</span></p>
              ) : (
                <form
                  onSubmit={(e) => {
                    e.preventDefault()
                    setSent(true)
                  }}
                  className="self-end"
                >
                  <label htmlFor="email" className="mono text-xs text-ink/70 uppercase">
                    Get notified when pre-orders open
                  </label>
                  <div className="mt-2 flex gap-2">
                    <input id="email" type="email" required autoComplete="email" placeholder="you@example.com" className="w-full rounded-full border border-ink/20 bg-white px-4 py-3" />
                    <button type="submit" className="rounded-full bg-volt px-5 text-sm font-medium text-white">Notify me</button>
                  </div>
                </form>
              )}
            </div>
            <p className="mt-20 text-xs text-ink/70">VOLL is a fictional brand — a Northstar Web Studio concept project.</p>
          </div>
        </section>
      </main>
    </div>
  )
}
