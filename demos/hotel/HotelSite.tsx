'use client'

import dynamic from 'next/dynamic'
import { useEffect, useMemo, useState } from 'react'
import { canRun3D, prefersReducedMotion } from '@/kit/gl'
import { useReveal } from '@/kit/useReveal'
import { AMENITIES, PLACES, ROOMS, type RoomId } from './data'

const Room = dynamic(() => import('./Room'), { ssr: false })
const DAY = 86400000

export default function HotelSite() {
  const [gl, setGl] = useState(false)
  const [reduced, setReduced] = useState(false)
  const [room, setRoom] = useState<RoomId>('sea')
  const [place, setPlace] = useState(5)
  const [start, setStart] = useState<number | null>(null)
  const [end, setEnd] = useState<number | null>(null)
  const [guests, setGuests] = useState(2)
  const [month, setMonth] = useState<Date | null>(null)
  const [booked, setBooked] = useState(false)
  useReveal([])

  useEffect(() => {
    setReduced(prefersReducedMotion())
    setGl(canRun3D())
    const d = new Date()
    setMonth(new Date(d.getFullYear(), d.getMonth(), 1))
  }, [])

  const r = ROOMS.find((x) => x.id === room)!
  const nights = start && end ? Math.round((end - start) / DAY) : 0
  const cells = useMemo(() => {
    if (!month) return []
    const first = month.getDay()
    const days = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate()
    return [...Array(first).fill(null), ...Array.from({ length: days }, (_, i) => new Date(month.getFullYear(), month.getMonth(), i + 1).getTime())]
  }, [month])
  const todayMs = useMemo(() => new Date().setHours(0, 0, 0, 0), [])
  const pick = (t: number) => {
    if (!start || (start && end) || t <= start) {
      setStart(t)
      setEnd(null)
    } else setEnd(t)
  }
  const fmt = (t: number) => new Date(t).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
  const tooMany = guests > r.sleeps

  return (
    <div>
      <header className="fixed inset-x-0 top-0 z-30 flex items-center justify-between bg-sand/80 px-5 py-4 backdrop-blur sm:px-8">
        <span className="display text-2xl">Kalla</span>
        <nav aria-label="Sections" className="hidden gap-6 text-sm sm:flex">
          <a href="#rooms">Rooms</a>
          <a href="#place">The coast</a>
          <a href="#stay">Stay</a>
        </nav>
        <a href="#book" className="rounded-full bg-terra px-4 py-2 text-sm text-white">
          Book
        </a>
      </header>

      <section className="relative flex min-h-svh flex-col justify-end overflow-hidden px-5 pt-24 pb-12 sm:px-8" style={{ background: 'linear-gradient(180deg,#f3d9b9 0%,#e9b98f 40%,#2f5d6b 72%,#24474f 100%)' }}>
        <svg viewBox="0 0 400 120" preserveAspectRatio="none" className="absolute inset-x-0 bottom-0 h-1/3 w-full" aria-hidden="true">
          <path d="M0 60 Q60 40 110 52 T220 46 T400 30 L400 120 L0 120 Z" fill="#1d3a40" />
          <path d="M250 46 L250 28 L262 22 L274 28 L274 46 Z" fill="#efe6d8" />
          <circle cx="320" cy="20" r="10" fill="#ffe3b5" opacity="0.9" />
        </svg>
        <div className="relative max-w-3xl text-white">
          <p className="text-sm tracking-[0.2em] uppercase">Twelve rooms · an old olive mill above the sea</p>
          <h1 className="display mt-3 text-[clamp(3.4rem,10vw,8.5rem)] leading-[0.9]">Slow days on the cliff.</h1>
        </div>
      </section>

      <section id="rooms" aria-labelledby="rooms-title" className="bg-sand px-5 py-24 sm:px-8">
        <div className="mx-auto max-w-6xl">
          <h2 id="rooms-title" className="display text-5xl sm:text-6xl">
            Rooms
          </h2>
          <div role="tablist" aria-label="Room types" className="mt-8 flex flex-wrap gap-2">
            {ROOMS.map((x) => (
              <button key={x.id} role="tab" aria-selected={room === x.id} onClick={() => setRoom(x.id)} className={`rounded-full px-5 py-2.5 text-sm ${room === x.id ? 'bg-ink text-sand' : 'bg-ink/5 hover:bg-ink/10'}`}>
                {x.name}
              </button>
            ))}
          </div>
          <div role="tabpanel" aria-label={r.name} className="mt-6 grid gap-8 lg:grid-cols-[1.6fr_1fr]">
            <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-[#cfe0e4]">
              {gl ? (
                <Room room={room} reduced={reduced} />
              ) : (
                <div className="flex h-full items-end p-8" aria-hidden="true">
                  <div className="h-2/3 w-full rounded-t-xl" style={{ background: `linear-gradient(180deg, ${r.wall}, ${r.accent})` }} />
                </div>
              )}
              <p className="absolute bottom-3 left-3 rounded-full bg-white/80 px-3 py-1 text-xs">Drag to look around</p>
            </div>
            <div>
              <h3 className="display text-4xl">{r.name}</h3>
              <p className="mt-2 text-sm text-ink/70">
                {r.size} · sleeps {r.sleeps} · from ${r.rate}/night
              </p>
              <p className="mt-4 text-lg text-ink/85">{r.blurb}</p>
              <a href="#book" className="mt-8 inline-block rounded-full bg-terra px-6 py-3 text-sm text-white">
                Check dates
              </a>
            </div>
          </div>
        </div>
      </section>

      <section id="place" aria-labelledby="place-title" className="bg-sea px-5 py-24 text-sand sm:px-8">
        <div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-2">
          <div>
            <h2 id="place-title" className="display text-5xl sm:text-6xl">
              The coast
            </h2>
            <p className="mt-4 max-w-md text-sand">A fishing village, a cliff path and a cove you can only reach on foot. Select a place on the map.</p>
            <div className="mt-8 min-h-28" aria-live="polite">
              {PLACES.filter((p) => p.n === place).map((p) => (
                <div key={p.n}>
                  <p className="display text-3xl">{p.name}</p>
                  <p className="mt-2 text-sand">{p.text}</p>
                </div>
              ))}
            </div>
          </div>
          <div className="relative aspect-[4/3] rounded-2xl bg-[#24474f]">
            <svg viewBox="0 0 100 75" className="absolute inset-0 h-full w-full" aria-hidden="true">
              <path d="M0 75 L0 55 Q20 50 28 58 T48 50 Q60 40 72 48 T100 44 L100 75 Z" fill="#1b363c" />
              <path d="M0 0 L100 0 L100 44 Q86 52 72 48 T48 50 Q36 64 28 58 T0 55 Z" fill="#c9b48f" opacity="0.9" />
              <path d="M44 46 Q52 38 58 34 Q62 40 64 44" stroke="#efe6d8" strokeDasharray="1.5 1.5" fill="none" strokeWidth="0.6" />
            </svg>
            {PLACES.map((p) => (
              <button
                key={p.n}
                type="button"
                onClick={() => setPlace(p.n)}
                aria-pressed={place === p.n}
                aria-label={`${p.n}. ${p.name}`}
                className={`absolute grid h-11 w-11 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full text-xs font-semibold transition-transform ${place === p.n ? 'scale-125 bg-terra text-white' : 'bg-sand text-ink hover:scale-110'}`}
                style={{ left: `${p.x}%`, top: `${p.y}%` }}
              >
                {p.n}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section id="stay" aria-labelledby="stay-title" className="bg-sand px-5 py-24 sm:px-8">
        <div className="mx-auto max-w-6xl">
          <h2 id="stay-title" className="display text-5xl sm:text-6xl">
            Staying with us
          </h2>
          <ul className="mt-10 grid gap-px overflow-hidden rounded-2xl border border-ink/10 bg-ink/10 sm:grid-cols-2 lg:grid-cols-3">
            {AMENITIES.map(([t, d]) => (
              <li key={t} data-reveal className="bg-sand p-6">
                <h3 className="display text-2xl">{t}</h3>
                <p className="mt-2 text-sm text-ink/75">{d}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section id="book" aria-labelledby="book-title" className="bg-ink px-5 py-24 text-sand sm:px-8">
        <div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-[1.2fr_1fr]">
          <div>
            <h2 id="book-title" className="display text-5xl">
              Book your stay
            </h2>
            {month && (
              <div className="mt-8 max-w-md">
                <div className="flex items-center justify-between">
                  <button type="button" aria-label="Previous month" onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() - 1, 1))} className="rounded-full px-3 py-1 hover:bg-white/10">
                    ‹
                  </button>
                  <p className="text-sm">{month.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</p>
                  <button type="button" aria-label="Next month" onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() + 1, 1))} className="rounded-full px-3 py-1 hover:bg-white/10">
                    ›
                  </button>
                </div>
                <div className="mt-3 grid grid-cols-7 gap-1 text-center text-xs text-sand/70">
                  {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => (
                    <span key={i} aria-hidden="true">
                      {d}
                    </span>
                  ))}
                </div>
                <div className="mt-1 grid min-h-[13rem] grid-cols-7 gap-1">
                  {cells.map((t, i) =>
                    t === null ? (
                      <span key={i} />
                    ) : (
                      <button
                        key={i}
                        type="button"
                        disabled={t < todayMs}
                        onClick={() => pick(t)}
                        aria-pressed={t === start || t === end}
                        className={`rounded-md py-2 text-sm ${t < todayMs ? 'text-sand/30' : t === start || t === end ? 'bg-terra text-white' : start && end && t > start && t < end ? 'bg-terra/30' : 'hover:bg-white/10'}`}
                      >
                        {new Date(t).getDate()}
                        <span className="sr-only">{` ${new Date(t).toLocaleDateString('en-US', { month: 'long' })}`}</span>
                      </button>
                    ),
                  )}
                </div>
              </div>
            )}
          </div>
          <div className="rounded-2xl bg-white/5 p-6">
            {booked ? (
              <div role="status">
                <p className="display text-3xl">Request received.</p>
                <p className="mt-2 text-sand/75">
                  {r.name}, {start && fmt(start)} – {end && fmt(end)}, {guests} guests.
                </p>
                <p className="mt-4 text-xs text-sand/60">This is a concept site — no booking was made and nothing was sent.</p>
              </div>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault()
                  if (nights > 0 && !tooMany) setBooked(true)
                }}
                className="space-y-4"
              >
                <label className="block text-sm">
                  Room
                  <select value={room} onChange={(e) => setRoom(e.target.value as RoomId)} className="mt-1 block w-full rounded-lg bg-white/10 px-3 py-2.5">
                    {ROOMS.map((x) => (
                      <option key={x.id} value={x.id} className="text-ink">
                        {x.name} — ${x.rate}/night
                      </option>
                    ))}
                  </select>
                </label>
                <label className="block text-sm">
                  Guests
                  <input type="number" min={1} max={6} value={guests} onChange={(e) => setGuests(Number(e.target.value))} className="mt-1 block w-full rounded-lg bg-white/10 px-3 py-2.5" />
                </label>
                <p className="text-sm text-sand/80" aria-live="polite">
                  {start && end ? `${fmt(start)} → ${fmt(end)} · ${nights} night${nights > 1 ? 's' : ''}` : start ? 'Now choose your check-out date.' : 'Choose your check-in date on the calendar.'}
                </p>
                {tooMany && <p className="text-sm text-[#f4b39e]">The {r.name} sleeps {r.sleeps}. Choose the Cliff Loft for more guests.</p>}
                <p className="display text-3xl">{nights ? `$${(nights * r.rate).toLocaleString()}` : '—'}</p>
                <button type="submit" disabled={!nights || tooMany} className="w-full rounded-full bg-terra py-3 text-sm text-white disabled:opacity-40">
                  Request booking
                </button>
                <p className="text-xs text-sand/60">Demo booking — rates are invented and nothing is sent.</p>
              </form>
            )}
          </div>
        </div>
        <p className="mx-auto mt-20 max-w-6xl pb-6 text-xs text-sand/60">Kalla is a fictional hotel — a Northstar Web Studio concept project.</p>
      </section>
    </div>
  )
}
