'use client'

import dynamic from 'next/dynamic'
import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { canRun3D, prefersReducedMotion } from '@/kit/gl'
import { useReveal } from '@/kit/useReveal'
import Garment from './Garment'
import { FILTERS, KIND_OF, LOOKS } from './data'

gsap.registerPlugin(ScrollTrigger)
const Silk = dynamic(() => import('./Silk'), { ssr: false })

export default function FashionSite() {
  const [gl, setGl] = useState(false)
  const [reduced, setReduced] = useState(false)
  const [heroOn, setHeroOn] = useState(true)
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>('All')
  const [open, setOpen] = useState<number | null>(null)
  const [sent, setSent] = useState(false)
  const hero = useRef<HTMLElement>(null)
  const reveal = useRef<HTMLDivElement>(null)
  useReveal([])

  useEffect(() => {
    const r = prefersReducedMotion()
    setReduced(r)
    setGl(canRun3D())
    const io = new IntersectionObserver(([e]) => setHeroOn(e.isIntersecting))
    if (hero.current) io.observe(hero.current)
    // Cinematic reveal: the hero look opens from a thin slit as you scroll.
    const ctx = gsap.context(() => {
      if (r || !reveal.current) return
      gsap.fromTo(
        reveal.current.querySelector('[data-slit]'),
        { clipPath: 'inset(48% 0% 48% 0%)' },
        { clipPath: 'inset(0% 0% 0% 0%)', ease: 'none', scrollTrigger: { trigger: reveal.current, start: 'top top', end: 'bottom bottom', scrub: 0.5 } },
      )
      gsap.fromTo(reveal.current.querySelector('[data-zoom]'), { scale: 1.25 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: reveal.current, start: 'top top', end: 'bottom bottom', scrub: 0.5 } })
    })
    return () => {
      io.disconnect()
      ctx.revert()
    }
  }, [])

  const list = LOOKS.filter((l) => !KIND_OF[filter] || l.kind === KIND_OF[filter])
  const current = open !== null ? LOOKS[open] : null

  useEffect(() => {
    if (open === null) return
    const k = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(null)
      if (e.key === 'ArrowRight') setOpen((o) => (o === null ? o : (o + 1) % LOOKS.length))
      if (e.key === 'ArrowLeft') setOpen((o) => (o === null ? o : (o - 1 + LOOKS.length) % LOOKS.length))
    }
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [open])

  return (
    <div>
      <header className="fixed inset-x-0 top-0 z-30 flex items-center justify-between px-5 py-5 text-xs tracking-[0.25em] uppercase mix-blend-difference sm:px-8">
        <span className="text-white">Ostra</span>
        <nav aria-label="Sections" className="flex gap-6 text-white">
          <a href="#collection">Collection</a>
          <a href="#fitting">Fittings</a>
        </nav>
      </header>

      <section ref={hero} className="relative flex h-svh flex-col justify-end overflow-hidden bg-[#141414] px-5 pb-8 text-paper sm:px-8">
        <div className="absolute inset-0" aria-hidden="true">
          {gl && <Silk color="#3a4a52" reduced={reduced} active={heroOn} />}
        </div>
        <p className="relative text-xs tracking-[0.3em] uppercase">Autumn–Winter 2027 · “Low Tide”</p>
        <h1 className="display relative mt-2 text-[clamp(6rem,30vw,28rem)] leading-[0.78] tracking-[-0.03em]">OSTRA</h1>
      </section>

      <section className="bg-paper px-5 py-28 sm:px-8">
        <div className="mx-auto max-w-5xl space-y-6">
          {['A collection about what the sea leaves behind.', 'Salt-faded colour. Wool that has seen weather.', 'Clothes made to be worn for a long time.'].map((line, i) => (
            <p key={line} data-reveal data-delay={String(i * 0.1)} className={`display text-[clamp(2rem,5vw,4.5rem)] leading-[1.02] ${i % 2 ? 'text-right' : ''}`}>
              {line}
            </p>
          ))}
        </div>
      </section>

      <div ref={reveal} className="relative h-[220svh] bg-ink">
        <div className="sticky top-0 flex h-svh items-center justify-center overflow-hidden">
          <div data-slit className="absolute inset-0 bg-[#cfc6b6]">
            <div data-zoom className="flex h-full items-center justify-center">
              <Garment look={LOOKS[0]} className="h-[86vh]" />
            </div>
          </div>
          <p className="display absolute bottom-8 left-5 text-paper mix-blend-difference sm:left-8">Look 01 — Tidal coat</p>
        </div>
      </div>

      <section id="collection" aria-labelledby="col-title" className="bg-paper py-24">
        <div className="flex flex-wrap items-end justify-between gap-6 px-5 sm:px-8">
          <h2 id="col-title" className="display text-6xl sm:text-8xl">
            The collection
          </h2>
          <div role="group" aria-label="Filter looks" className="flex flex-wrap gap-1 text-xs tracking-[0.15em] uppercase">
            {FILTERS.map((f) => (
              <button key={f} type="button" aria-pressed={filter === f} onClick={() => setFilter(f)} className={`px-3 py-2 ${filter === f ? 'bg-ink text-paper' : 'hover:bg-ink/10'}`}>
                {f}
              </button>
            ))}
          </div>
        </div>
        <ul className="mt-10 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-6 sm:px-8" aria-label="Looks">
          {list.map((l) => (
            <li key={l.n} className="w-[72vw] shrink-0 snap-start sm:w-[30vw] lg:w-[22vw]">
              <button type="button" onClick={() => setOpen(LOOKS.indexOf(l))} className="group block w-full text-left">
                <div className="aspect-[3/4] overflow-hidden bg-[#e4ddd1]">
                  <Garment look={l} className="h-full w-full transition-transform duration-700 group-hover:scale-105" />
                </div>
                <p className="mt-3 flex justify-between text-xs tracking-[0.15em] uppercase">
                  <span>Look {String(l.n).padStart(2, '0')}</span>
                  <span className="text-ink/70">{l.fabric}</span>
                </p>
                <p className="display mt-1 text-2xl">{l.name}</p>
              </button>
            </li>
          ))}
        </ul>
        <p className="px-5 text-xs text-ink/70 sm:px-8">Scroll sideways · Select a look to enlarge · Illustrations by the house (fictional)</p>
      </section>

      <section id="fitting" className="bg-ink px-5 py-24 text-paper sm:px-8">
        <div className="mx-auto grid max-w-5xl gap-10 md:grid-cols-2">
          <h2 className="display text-6xl">Private fittings</h2>
          {sent ? (
            <p role="status" className="self-end">Thank you. <span className="text-paper/70">This is a concept site — nothing was sent or stored.</span></p>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault()
                setSent(true)
              }}
              className="space-y-4"
            >
              {[
                ['name', 'Name', 'text', 'name'],
                ['email', 'Email', 'email', 'email'],
              ].map(([id, l, t, ac]) => (
                <label key={id} className="block">
                  <span className="text-xs tracking-[0.2em] text-paper/70 uppercase">{l}</span>
                  <input required name={id} type={t} autoComplete={ac} className="mt-1 block w-full border-b border-paper/30 bg-transparent py-2 outline-none focus:border-paper" />
                </label>
              ))}
              <label className="block">
                <span className="text-xs tracking-[0.2em] text-paper/70 uppercase">Atelier</span>
                <select className="mt-1 block w-full border-b border-paper/30 bg-ink py-2">
                  <option>Harbour Street</option>
                  <option>The Old Ropeworks</option>
                </select>
              </label>
              <button type="submit" className="mt-2 border border-paper px-6 py-3 text-xs tracking-[0.2em] uppercase hover:bg-paper hover:text-ink">
                Request appointment
              </button>
              <p className="text-xs text-paper/60">Demo form — nothing is sent or stored.</p>
            </form>
          )}
        </div>
        <p className="mt-24 text-xs text-paper/60">OSTRA is a fictional fashion house — a Northstar Web Studio concept project.</p>
      </section>

      {current && (
        <div role="dialog" aria-modal="true" aria-label={`Look ${current.n}: ${current.name}`} className="fixed inset-0 z-50 flex items-center justify-center bg-paper/95" onClick={() => setOpen(null)}>
          <div className="grid w-full max-w-4xl items-center gap-8 px-5 md:grid-cols-2" onClick={(e) => e.stopPropagation()}>
            <Garment look={current} className="mx-auto h-[70vh]" />
            <div>
              <p className="text-xs tracking-[0.2em] uppercase">Look {String(current.n).padStart(2, '0')} of {LOOKS.length}</p>
              <h2 className="display mt-2 text-5xl">{current.name}</h2>
              <p className="mt-2 text-ink/75">{current.fabric}</p>
              <div className="mt-8 flex gap-2">
                <button type="button" onClick={() => setOpen((current.n - 2 + LOOKS.length) % LOOKS.length)} className="border border-ink px-4 py-2 text-xs uppercase">
                  Previous
                </button>
                <button type="button" onClick={() => setOpen(current.n % LOOKS.length)} className="border border-ink px-4 py-2 text-xs uppercase">
                  Next
                </button>
                <button type="button" autoFocus onClick={() => setOpen(null)} className="ml-auto px-4 py-2 text-xs uppercase underline">
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
