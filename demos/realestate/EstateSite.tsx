'use client'

import dynamic from 'next/dynamic'
import { useEffect, useState, type FormEvent } from 'react'
import { canRun3D, isSmallScreen, prefersReducedMotion } from '@/kit/gl'
import { useReveal } from '@/kit/useReveal'
import { FACTS, ROOMS, VIEWS, type ShotId } from './data'
import { setEstate, useEstate } from './store'

const Viewer = dynamic(() => import('./Viewer'), { ssr: false })

function Plan({ level }: { level: 0 | 1 }) {
  const room = useEstate((s) => s.room)
  const rooms = ROOMS.filter((r) => r.level === level)
  return (
    <svg viewBox="-20 20 100 50" className="w-full" role="group" aria-label={`${level === 0 ? 'Ground' : 'Upper'} floor plan`}>
      <rect x={level === 0 ? -16 : 8} y={28} width={level === 0 ? 92 : 60} height={36} fill="none" stroke="currentColor" strokeWidth="0.6" />
      {rooms.map((r) => {
        const [x, y, w, h] = r.plan
        const on = room === r.id
        return (
          <g
            key={r.id}
            role="button"
            tabIndex={0}
            aria-pressed={on}
            aria-label={`${r.name}, ${r.area}`}
            onClick={() => setEstate({ room: on ? null : r.id })}
            onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), setEstate({ room: on ? null : r.id }))}
            className="cursor-pointer outline-none"
          >
            <rect x={x} y={y} width={w} height={h} fill={on ? '#9a6b3c' : 'transparent'} fillOpacity={on ? 0.18 : 0} stroke="currentColor" strokeWidth="0.35" className="transition-[fill-opacity] hover:fill-[#9a6b3c] hover:fill-opacity-10" />
            <text x={x + 1.4} y={y + 3.6} fontSize="2.2" fill="currentColor" style={{ fontFamily: 'var(--font-sans)' }}>
              {r.name}
            </text>
            <text x={x + 1.4} y={y + 6.4} fontSize="1.8" fill="currentColor" opacity="0.6" style={{ fontFamily: 'var(--font-sans)' }}>
              {r.area}
            </text>
          </g>
        )
      })}
    </svg>
  )
}

export default function EstateSite() {
  const [mode, setMode] = useState<'pending' | '3d' | 'static'>('pending')
  const [reduced, setReduced] = useState(false)
  const [mobile, setMobile] = useState(false)
  const [sent, setSent] = useState(false)
  const shot = useEstate((s) => s.shot)
  const level = useEstate((s) => s.level)
  const room = useEstate((s) => s.room)
  const selected = ROOMS.find((r) => r.id === room)
  useReveal([])

  useEffect(() => {
    setReduced(prefersReducedMotion())
    setMobile(isSmallScreen())
    setMode(canRun3D() ? '3d' : 'static')
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue
          const el = e.target as HTMLElement
          const lv = el.dataset.level
          setEstate({ shot: el.dataset.shot as ShotId, level: lv === undefined ? null : (Number(lv) as 0 | 1), room: null })
        }
      },
      { rootMargin: '-45% 0px -45% 0px' },
    )
    document.querySelectorAll('[data-shot]').forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [])

  const submit = (e: FormEvent) => {
    e.preventDefault()
    setSent(true)
  }

  return (
    <div className="lg:grid lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
      {/* 3D viewer: sticky right column on desktop, sticky top band on phones */}
      <div className="sticky top-0 z-20 h-[46svh] lg:order-2 lg:z-0 lg:h-svh">
        <div className="absolute inset-0 overflow-hidden bg-[#d9c3a5]">
          {mode === '3d' && <Viewer reduced={reduced} mobile={mobile} />}
          {mode === 'static' && (
            <div className="flex h-full items-end bg-gradient-to-b from-[#c9a77c] via-[#e7d3b6] to-[#8c8a64] p-8" aria-hidden="true">
              <svg viewBox="0 0 200 80" className="w-full opacity-80">
                <rect x="20" y="40" width="160" height="26" fill="#b9ab94" />
                <rect x="40" y="44" width="90" height="20" fill="#9fb4bf" opacity="0.7" />
                <rect x="70" y="18" width="100" height="22" fill="#ece7de" />
                <rect x="72" y="26" width="96" height="10" fill="#ffd9a0" opacity="0.8" />
                <rect x="66" y="14" width="108" height="4" fill="#3a3b3d" />
              </svg>
            </div>
          )}
          <p className="absolute top-4 right-4 rounded-full bg-paper/80 px-3 py-1 text-[11px] tracking-wide text-ink/80 backdrop-blur">
            {level !== null ? (level === 0 ? 'Ground floor' : 'Upper floor') : VIEWS.find((v) => v.id === shot)?.name ?? 'Aerial'}
            {selected && ` · ${selected.name}`}
          </p>
        </div>
      </div>

      <div className="relative z-10 bg-paper lg:order-1">
        <header className="flex items-center justify-between px-6 py-6 sm:px-10">
          <span className="serif text-xl">
            Linden <span className="italic text-bronze">&amp;</span> Vale
          </span>
          <a href="#enquire" className="text-xs tracking-[0.18em] uppercase underline-offset-4 hover:underline">
            Enquire
          </a>
        </header>

        <section data-shot="aerial" className="px-6 pt-10 pb-24 sm:px-10">
          <p className="text-xs tracking-[0.2em] text-ink/70 uppercase">Exclusive listing · Cedar Ridge, Hill Country</p>
          <h1 className="serif mt-6 text-[clamp(3.2rem,7vw,6.5rem)] leading-[0.95] font-light">
            The <span className="italic">Overlook</span>
          </h1>
          <p className="mt-6 max-w-md text-lg text-ink/80">A stone-and-glass residence on a west-facing ridge, designed so every principal room ends in the view.</p>
          <dl className="mt-12 grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-ink/10 bg-ink/10 sm:grid-cols-4">
            {FACTS.map(([k, v]) => (
              <div key={k} className="bg-paper p-4">
                <dt className="text-[11px] tracking-[0.14em] text-ink/70 uppercase">{k}</dt>
                <dd className="serif mt-1 text-3xl">{v}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-6 text-sm text-ink/70">Price on request · Private viewings by appointment</p>
        </section>

        <section aria-labelledby="views-title" className="border-t border-ink/10">
          <h2 id="views-title" className="px-6 pt-16 text-xs tracking-[0.2em] text-ink/70 uppercase sm:px-10">
            The residence
          </h2>
          {VIEWS.map((v, i) => (
            <article key={v.id} data-shot={v.id} className="flex min-h-[70svh] flex-col justify-center px-6 py-16 sm:px-10">
              <p data-reveal className="text-xs text-bronze">{String(i + 1).padStart(2, '0')}</p>
              <h3 data-reveal className="serif mt-3 text-5xl font-light">{v.name}</h3>
              <p data-reveal className="mt-4 max-w-sm text-ink/80">{v.caption}</p>
              <button type="button" onClick={() => setEstate({ shot: v.id, level: null })} className="mt-6 self-start text-xs tracking-[0.16em] text-bronze uppercase underline-offset-4 hover:underline">
                Show this view
              </button>
            </article>
          ))}
        </section>

        <section id="plans" aria-labelledby="plans-title" className="border-t border-ink/10 px-6 py-20 sm:px-10">
          <h2 id="plans-title" className="serif text-5xl font-light">
            Floor <span className="italic">plans</span>
          </h2>
          <p className="mt-4 max-w-md text-ink/80">Select a room to see it on the model. The upper floor lifts away when you view the ground floor.</p>
          {([0, 1] as const).map((lv) => (
            <div key={lv} data-shot={lv === 0 ? 'plan0' : 'plan1'} data-level={lv} className="mt-12 min-h-[60svh]">
              <h3 className="text-xs tracking-[0.2em] text-ink/70 uppercase">{lv === 0 ? 'Ground floor' : 'Upper floor'}</h3>
              <div className="mt-4 text-ink">
                <Plan level={lv} />
              </div>
              <div className="mt-4 min-h-24" aria-live="polite">
                {selected && selected.level === lv ? (
                  <p className="page-fade">
                    <span className="serif text-2xl">{selected.name}</span> <span className="text-sm text-ink/70">· {selected.area}</span>
                    <span className="mt-1 block text-ink/80">{selected.note}</span>
                  </p>
                ) : (
                  <p className="text-sm text-ink/70">Tap a room on the plan.</p>
                )}
              </div>
            </div>
          ))}
        </section>

        <section data-shot="approach" className="border-t border-ink/10 px-6 py-20 sm:px-10">
          <h2 className="serif text-5xl font-light">
            The <span className="italic">setting</span>
          </h2>
          <ul className="mt-8 space-y-4 text-ink/80">
            {[
              ['25 min', 'to the nearest town (fictional)'],
              ['1.7 ha', 'of native grassland and live oaks'],
              ['West', 'facing — sunset from every principal room'],
            ].map(([a, b]) => (
              <li key={a} className="flex items-baseline gap-4 border-t border-ink/10 pt-4">
                <span className="serif w-24 shrink-0 text-2xl text-ink">{a}</span>
                {b}
              </li>
            ))}
          </ul>
        </section>

        <section id="enquire" data-shot="pool" className="border-t border-ink/10 px-6 py-20 sm:px-10">
          <h2 className="serif text-5xl font-light">
            Arrange a <span className="italic">viewing</span>
          </h2>
          {sent ? (
            <p role="status" className="mt-8 rounded-xl border border-ink/15 p-6">
              <span className="serif block text-2xl">Thank you.</span>
              <span className="mt-1 block text-sm text-ink/70">This is a concept site, so nothing was sent and no data was stored.</span>
            </p>
          ) : (
            <form onSubmit={submit} className="mt-8 grid gap-5 sm:grid-cols-2">
              {[
                ['name', 'Name', 'text', 'name'],
                ['email', 'Email', 'email', 'email'],
                ['phone', 'Phone (optional)', 'tel', 'tel'],
              ].map(([id, l, t, ac]) => (
                <label key={id} className={id === 'phone' ? 'sm:col-span-2' : ''}>
                  <span className="text-xs tracking-[0.14em] text-ink/70 uppercase">{l}</span>
                  <input name={id} type={t} required={id !== 'phone'} autoComplete={ac} className="mt-1 block w-full border-b border-ink/25 bg-transparent py-2.5 outline-none focus:border-bronze" />
                </label>
              ))}
              <label className="sm:col-span-2">
                <span className="text-xs tracking-[0.14em] text-ink/70 uppercase">Message</span>
                <textarea name="message" rows={3} className="mt-1 block w-full resize-none border-b border-ink/25 bg-transparent py-2.5 outline-none focus:border-bronze" />
              </label>
              <div className="sm:col-span-2">
                <button type="submit" className="rounded-full bg-ink px-7 py-3.5 text-xs tracking-[0.16em] text-paper uppercase hover:bg-bronze">
                  Request a private viewing
                </button>
                <p className="mt-3 text-xs text-ink/70">Demo form — submissions aren’t sent or stored.</p>
              </div>
            </form>
          )}
        </section>

        <footer className="border-t border-ink/10 px-6 pt-10 pb-16 text-xs text-ink/70 sm:px-10">
          Linden &amp; Vale and The Overlook are fictional — a Northstar Web Studio concept project. Architecture shown is a procedural 3D model.
        </footer>
      </div>
    </div>
  )
}
