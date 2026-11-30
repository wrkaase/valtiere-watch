'use client'

import dynamic from 'next/dynamic'
import { useEffect, useRef, useState } from 'react'
import { canRun3D, prefersReducedMotion } from '@/kit/gl'
import { useReveal } from '@/kit/useReveal'
import { MENU, TIMES, available, type Dish } from './data'

const Embers = dynamic(() => import('./Embers'), { ssr: false })

const TAGS: Record<Dish['tags'][number], string> = { V: 'Vegetarian', GF: 'Gluten-free', S: 'Seafood' }

function days(n: number) {
  const out: Date[] = []
  const base = new Date()
  base.setHours(12, 0, 0, 0)
  for (let i = 0; i < n; i++) {
    const date = new Date(base)
    date.setDate(base.getDate() + i)
    out.push(date)
  }
  return out
}

export default function RestaurantSite() {
  const [gl, setGl] = useState(false)
  const [reduced, setReduced] = useState(false)
  const [heroOn, setHeroOn] = useState(true)
  const [tab, setTab] = useState(Object.keys(MENU)[0])
  const [filters, setFilters] = useState<Dish['tags'][number][]>([])
  const [day, setDay] = useState(0)
  const [party, setParty] = useState(2)
  const [slot, setSlot] = useState<number | null>(null)
  const [step, setStep] = useState<'pick' | 'details' | 'done'>('pick')
  const hero = useRef<HTMLElement>(null)
  const [dates, setDates] = useState<Date[]>([]) // computed on the client so server and browser agree
  useReveal([])

  useEffect(() => {
    setReduced(prefersReducedMotion())
    setGl(canRun3D())
    const ds = days(14)
    setDates(ds)
    setDay(Math.max(0, ds.findIndex((d) => d.getDay() > 1)))
    const io = new IntersectionObserver(([e]) => setHeroOn(e.isIntersecting))
    if (hero.current) io.observe(hero.current)
    return () => io.disconnect()
  }, [])

  const dishes = MENU[tab].filter((d) => filters.every((f) => d.tags.includes(f)))
  const fmt = (d: Date | undefined, o: Intl.DateTimeFormatOptions) => (d ? d.toLocaleDateString('en-US', o) : '')

  return (
    <div>
      <header className="fixed inset-x-0 top-0 z-30 flex items-center justify-between px-5 py-4 mix-blend-difference sm:px-8">
        <span className="serif text-xl text-ash">Brasa &amp; Sal</span>
        <a href="#reserve" className="rounded-full border border-ash/60 px-4 py-2 text-xs tracking-[0.15em] text-ash uppercase">
          Reserve
        </a>
      </header>

      <section ref={hero} className="relative flex h-svh flex-col justify-end overflow-hidden px-5 pb-12 sm:px-8">
        <div className="absolute inset-0 bg-gradient-to-t from-[#5a1a06] via-char to-char" aria-hidden="true">
          {gl && <Embers reduced={reduced} active={heroOn} />}
        </div>
        <div className="relative">
          <p className="text-xs tracking-[0.3em] text-ash/80 uppercase">Wood-fired kitchen · Open Tue–Sat from 17:30</p>
          <h1 className="serif mt-4 text-[clamp(3.4rem,11vw,10rem)] leading-[0.9] text-ash">
            Cooked over <span className="text-ember">fire</span>,
            <br />
            seasoned with salt.
          </h1>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href="#reserve" className="rounded-full bg-ember px-6 py-3.5 text-sm font-medium text-char hover:bg-ash">
              Book a table
            </a>
            <a href="#menu" className="rounded-full border border-ash/40 px-6 py-3.5 text-sm text-ash hover:border-ash">
              See the menu
            </a>
          </div>
        </div>
      </section>

      <section className="bg-ash px-5 py-24 text-char sm:px-8">
        <div className="mx-auto grid max-w-6xl gap-10 md:grid-cols-2">
          <h2 data-reveal className="serif text-5xl leading-tight">One hearth. Oak, olive and vine cuttings. No gas.</h2>
          <div data-reveal className="space-y-4 text-lg text-char/80">
            <p>Every dish passes through the fire — some for hours in the embers, some for seconds over the flame.</p>
            <p>The menu follows what the farms and boats bring in, so it changes most weeks.</p>
          </div>
        </div>
      </section>

      <section id="menu" aria-labelledby="menu-title" className="bg-char px-5 py-24 text-ash sm:px-8">
        <div className="mx-auto max-w-6xl">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <h2 id="menu-title" className="serif text-6xl">
              Menu
            </h2>
            <div role="group" aria-label="Dietary filters" className="flex flex-wrap gap-2 text-xs">
              {(Object.keys(TAGS) as Dish['tags'][number][]).map((t) => (
                <button
                  key={t}
                  type="button"
                  aria-pressed={filters.includes(t)}
                  onClick={() => setFilters((f) => (f.includes(t) ? f.filter((x) => x !== t) : [...f, t]))}
                  className={`rounded-full border px-3 py-1.5 tracking-wide ${filters.includes(t) ? 'border-ember bg-ember text-char' : 'border-ash/30 hover:border-ash'}`}
                >
                  {TAGS[t]}
                </button>
              ))}
            </div>
          </div>
          <div role="tablist" aria-label="Menu sections" className="mt-10 flex gap-6 border-b border-ash/15">
            {Object.keys(MENU).map((k) => (
              <button key={k} role="tab" aria-selected={tab === k} onClick={() => setTab(k)} className={`-mb-px border-b-2 pb-3 text-sm tracking-wide uppercase ${tab === k ? 'border-ember text-ash' : 'border-transparent text-ash/60 hover:text-ash'}`}>
                {k}
              </button>
            ))}
          </div>
          <div role="tabpanel" aria-label={tab}>
          <ul className="divide-y divide-ash/10">
            {dishes.map((d) => (
              <li key={d.name} className="group grid grid-cols-[1fr_auto] gap-4 py-6 transition-colors hover:bg-white/[0.02]">
                <div>
                  <h3 className="serif text-2xl transition-colors group-hover:text-ember">{d.name}</h3>
                  <p className="mt-1 text-ash/70">{d.desc}</p>
                  <p className="mt-2 flex gap-2 text-[11px] tracking-wide text-ash/60 uppercase">
                    {d.tags.map((t) => (
                      <span key={t}>{TAGS[t]}</span>
                    ))}
                  </p>
                </div>
                <p className="serif text-2xl">${d.price}</p>
              </li>
            ))}
            {dishes.length === 0 && <li className="py-8 text-ash/70">Nothing in this section matches those filters.</li>}
          </ul>
          </div>
          <p className="mt-6 text-xs text-ash/70">Menu and prices are invented for this concept.</p>
        </div>
      </section>

      <section id="reserve" aria-labelledby="reserve-title" className="bg-ash px-5 py-24 text-char sm:px-8">
        <div className="mx-auto max-w-6xl">
          <h2 id="reserve-title" className="serif text-6xl">
            Reserve
          </h2>
          {step === 'done' ? (
            <div role="status" className="mt-10 max-w-lg rounded-2xl border border-char/15 p-8">
              <p className="serif text-3xl">See you by the fire.</p>
              <p className="mt-2 text-char/75">
                Table for {party}, {fmt(dates[day], { weekday: 'long', month: 'long', day: 'numeric' })} at {TIMES[slot ?? 0]}.
              </p>
              <p className="mt-4 text-sm text-char/60">This is a concept site — no booking was made and nothing was sent.</p>
              <button type="button" onClick={() => { setStep('pick'); setSlot(null) }} className="mt-6 text-sm underline underline-offset-4">
                Make another booking
              </button>
            </div>
          ) : step === 'details' ? (
            <form
              className="mt-10 grid max-w-xl gap-4"
              onSubmit={(e) => {
                e.preventDefault()
                setStep('done')
              }}
            >
              <p className="text-char/75">
                {party} guests · {fmt(dates[day], { weekday: 'short', month: 'short', day: 'numeric' })} · {TIMES[slot ?? 0]}
              </p>
              {[
                ['name', 'Name', 'text', 'name'],
                ['email', 'Email', 'email', 'email'],
              ].map(([id, l, t, ac]) => (
                <label key={id}>
                  <span className="text-xs tracking-wide text-char/70 uppercase">{l}</span>
                  <input required name={id} type={t} autoComplete={ac} className="mt-1 block w-full rounded-lg border border-char/20 bg-white/60 px-4 py-3" />
                </label>
              ))}
              <label>
                <span className="text-xs tracking-wide text-char/70 uppercase">Allergies or occasion (optional)</span>
                <textarea rows={2} className="mt-1 block w-full rounded-lg border border-char/20 bg-white/60 px-4 py-3" />
              </label>
              <div className="flex gap-3">
                <button type="button" onClick={() => setStep('pick')} className="rounded-full border border-char/30 px-5 py-3 text-sm">
                  Back
                </button>
                <button type="submit" className="rounded-full bg-char px-6 py-3 text-sm text-ash hover:bg-ember hover:text-char">
                  Confirm booking
                </button>
              </div>
              <p className="text-xs text-char/60">Demo form — nothing is sent or stored.</p>
            </form>
          ) : (
            <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_1.4fr]">
              <div>
                <label htmlFor="party" className="text-xs tracking-wide text-char/70 uppercase">
                  Guests
                </label>
                <div className="mt-2 flex items-center gap-4">
                  <button type="button" aria-label="Fewer guests" onClick={() => setParty((p) => Math.max(1, p - 1))} className="h-11 w-11 rounded-full border border-char/25 text-xl">
                    −
                  </button>
                  <output id="party" className="serif w-8 text-center text-3xl">
                    {party}
                  </output>
                  <button type="button" aria-label="More guests" onClick={() => setParty((p) => Math.min(8, p + 1))} className="h-11 w-11 rounded-full border border-char/25 text-xl">
                    +
                  </button>
                </div>
                <p className="mt-8 text-xs tracking-wide text-char/70 uppercase">Date</p>
                <div className="mt-2 grid h-[6.5rem] grid-cols-7 grid-rows-2 gap-1.5">
                  {dates.map((d, i) => {
                    const closed = d.getDay() === 0 || d.getDay() === 1
                    return (
                      <button
                        key={i}
                        type="button"
                        disabled={closed}
                        aria-pressed={day === i}
                        onClick={() => {
                          setDay(i)
                          setSlot(null)
                        }}
                        className={`rounded-lg py-2 text-center text-sm ${closed ? 'cursor-not-allowed text-char/40 line-through' : day === i ? 'bg-char text-ash' : 'hover:bg-char/10'}`}
                      >
                        <span className="block text-[10px] uppercase">{fmt(d, { weekday: 'short' })}</span>
                        {d.getDate()}
                        <span className="sr-only">{` ${fmt(d, { month: 'long' })}${closed ? ', closed' : ''}`}</span>
                      </button>
                    )
                  })}
                </div>
              </div>
              <div>
                <p className="text-xs tracking-wide text-char/70 uppercase">Time <span className="inline-block min-w-[12ch]">{dates[day] && `· ${fmt(dates[day], { weekday: 'long', month: 'long', day: 'numeric' })}`}</span></p>
                <div className="mt-2 grid grid-cols-3 gap-2 sm:grid-cols-5">
                  {TIMES.map((t, i) => {
                    const ok = !!dates[day] && available(day, i, party) && dates[day].getDay() > 1
                    return (
                      <button key={t} type="button" disabled={!ok} aria-pressed={slot === i} onClick={() => setSlot(i)} className={`rounded-lg border py-3 text-sm ${!ok ? 'cursor-not-allowed border-transparent text-char/40 line-through' : slot === i ? 'border-ember bg-ember text-char' : 'border-char/20 hover:border-char'}`}>
                        {t}
                      </button>
                    )
                  })}
                </div>
                <button type="button" disabled={slot === null} onClick={() => setStep('details')} className="mt-8 rounded-full bg-char px-7 py-3.5 text-sm text-ash enabled:hover:bg-ember enabled:hover:text-char disabled:opacity-40">
                  Continue
                </button>
              </div>
            </div>
          )}
        </div>
      </section>

      <footer className="bg-char px-5 pt-14 pb-20 text-ash/70 sm:px-8">
        <div className="mx-auto flex max-w-6xl flex-wrap justify-between gap-6 text-sm">
          <p className="serif text-2xl text-ash">Brasa &amp; Sal</p>
          <p>Tue–Sat 17:30–23:00 · Sun–Mon closed</p>
          <p className="w-full text-xs text-ash/70">Brasa &amp; Sal is a fictional restaurant — a Northstar Web Studio concept project.</p>
        </div>
      </footer>
    </div>
  )
}
