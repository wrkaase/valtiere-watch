'use client'

import dynamic from 'next/dynamic'
import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { canRun3D, prefersReducedMotion } from '@/kit/gl'
import { useReveal } from '@/kit/useReveal'
import { FINISHES, PLANS, STAGES, type FinishId, type PlanId } from './data'

gsap.registerPlugin(ScrollTrigger)
const House = dynamic(() => import('./House'), { ssr: false })

/* Static fallback: the four stages as a simple elevation drawing. */
function Elevation({ reveal, color }: { reveal: number; color: string }) {
  return (
    <svg viewBox="0 0 400 260" className="h-full w-full" aria-hidden="true">
      <rect width="400" height="260" fill="#ece8df" />
      <rect x="40" y="200" width="320" height="14" fill="#a7a49f" />
      {reveal > 0.3 && <rect x="60" y="110" width="280" height="90" fill={reveal > 0.9 ? color : 'none'} stroke="#8a7a66" strokeWidth="3" strokeDasharray={reveal > 0.9 ? '0' : '6 6'} />}
      {reveal > 0.6 && <path d="M45 112 L200 50 L355 112 Z" fill="#3a3b3d" />}
      {reveal > 0.6 && <rect x="110" y="140" width="70" height="45" fill="#9fb4bf" />}
      {reveal > 0.9 && <rect x="230" y="140" width="40" height="60" fill="#6b5546" />}
    </svg>
  )
}

export default function BuilderSite() {
  const [gl, setGl] = useState<boolean | null>(null)
  const [reduced, setReduced] = useState(false)
  const [plan, setPlan] = useState<PlanId>('courtyard')
  const [finish, setFinish] = useState<FinishId>('cedar')
  const [model, setModel] = useState(false)
  const [reveal, setReveal] = useState(1)
  const [sent, setSent] = useState(false)
  const build = useRef<HTMLElement>(null)
  useReveal([])

  useEffect(() => {
    const r = prefersReducedMotion()
    setReduced(r)
    setGl(canRun3D())
    setReveal(0.05)
    const st = ScrollTrigger.create({
      trigger: build.current,
      start: 'top top',
      end: 'bottom bottom',
      onUpdate: (self) => setReveal(Math.max(0.05, Math.min(1, self.progress * 1.15))),
    })
    return () => st.kill()
  }, [])

  const stage = STAGES.findLast((s) => reveal >= s.at - 0.25) ?? STAGES[0]
  const p = PLANS.find((x) => x.id === plan)!
  const color = FINISHES.find((f) => f.id === finish)!.color

  return (
    <div>
      <header className="fixed inset-x-0 top-0 z-30 flex items-center justify-between px-5 py-4 sm:px-8">
        <span className="display text-xl">Harrow &amp; Pine</span>
        <nav aria-label="Sections" className="hidden gap-6 text-sm sm:flex">
          <a href="#build">How we build</a>
          <a href="#plans">Plans</a>
          <a href="#consult">Consultation</a>
        </nav>
        <a href="#consult" className="rounded-full bg-ink px-4 py-2 text-sm text-bone">
          Book a consultation
        </a>
      </header>

      <main>
        <section className="flex min-h-[80svh] flex-col justify-end px-5 pt-28 pb-12 sm:px-8">
          <p className="text-sm tracking-[0.2em] text-clay uppercase">Custom homes · Hill Country</p>
          <h1 className="display mt-4 max-w-4xl text-[clamp(3rem,8vw,7rem)] leading-[0.92]">Built once. Built right. Built for you.</h1>
          <p className="mt-6 max-w-lg text-lg text-ink/75">Scroll to watch a house go from bare slab to keys — the same way we’ll build yours.</p>
        </section>

        <section id="build" ref={build} aria-labelledby="build-title" className="relative h-[300svh]">
          <div className="sticky top-0 grid h-svh items-center gap-6 px-5 pt-20 pb-6 sm:px-8 lg:grid-cols-[1fr_2fr]">
            <div className="order-2 lg:order-1">
              <h2 id="build-title" className="text-sm tracking-[0.2em] text-clay uppercase">
                How we build
              </h2>
              <ol className="mt-4 space-y-3">
                {STAGES.map((s, i) => (
                  <li key={s.name} className={`border-l-2 pl-4 transition-opacity ${stage.name === s.name ? 'border-clay opacity-100' : 'border-ink/15 opacity-50'}`}>
                    <p className="display text-2xl">
                      {i + 1}. {s.name} <span className="text-sm text-ink/60">· {s.weeks}</span>
                    </p>
                    {stage.name === s.name && <p className="mt-1 text-sm text-ink/75">{s.text}</p>}
                  </li>
                ))}
              </ol>
              <p className="mt-4 text-xs text-ink/60">Timeline is illustrative for this concept.</p>
            </div>
            <div className="order-1 h-[45svh] overflow-hidden rounded-3xl lg:order-2 lg:h-[80svh]" aria-hidden="true">
              {gl ? <House plan={plan} finish={finish} reveal={reveal} model={model} reduced={reduced} /> : gl === false ? <Elevation reveal={reveal} color={color} /> : null}
            </div>
          </div>
        </section>

        <section id="plans" aria-labelledby="plans-title" className="bg-white px-5 py-24 sm:px-8">
          <div className="mx-auto max-w-6xl">
            <h2 id="plans-title" className="display text-5xl" data-reveal>
              Start from a plan
            </h2>
            <p className="mt-3 max-w-xl text-ink/75">Every plan is a starting point — we redraw it around your lot, your light and how you live. Changes show in the model above.</p>
            <div role="radiogroup" aria-label="Plan" className="mt-10 grid gap-4 md:grid-cols-3">
              {PLANS.map((x) => (
                <button key={x.id} type="button" role="radio" aria-checked={plan === x.id} onClick={() => setPlan(x.id)} className={`rounded-3xl border p-6 text-left transition-colors ${plan === x.id ? 'border-ink bg-bone' : 'border-ink/15 hover:border-ink/40'}`}>
                  <span className="display block text-3xl">{x.name}</span>
                  <span className="mt-2 block text-sm text-ink/70">
                    {x.beds} bed · {x.baths} bath · {x.sqft.toLocaleString('en-US')} sq ft
                  </span>
                  <span className="mt-4 block text-sm">{x.blurb}</span>
                </button>
              ))}
            </div>
            <div className="mt-10 flex flex-wrap items-center gap-8">
              <div role="radiogroup" aria-label="Exterior finish" className="flex flex-wrap gap-2">
                {FINISHES.map((f) => (
                  <button key={f.id} type="button" role="radio" aria-checked={finish === f.id} onClick={() => setFinish(f.id)} className={`flex items-center gap-2 rounded-full border px-4 py-2 text-sm ${finish === f.id ? 'border-ink' : 'border-ink/20'}`}>
                    <span className="h-4 w-4 rounded-full border border-ink/20" style={{ background: f.color }} aria-hidden="true" />
                    {f.name}
                  </button>
                ))}
              </div>
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={model} onChange={(e) => setModel(e.target.checked)} className="accent-clay" />
                Architect’s white model
              </label>
            </div>
            <p className="mt-6 text-sm text-ink/70">
              Selected: <strong>{p.name}</strong> in {FINISHES.find((f) => f.id === finish)!.name.toLowerCase()}. <a href="#build" className="underline">Back to the model</a>
            </p>
          </div>
        </section>

        <section id="consult" aria-labelledby="consult-title" className="bg-ink px-5 py-24 text-bone sm:px-8">
          <div className="mx-auto grid max-w-5xl gap-12 md:grid-cols-2">
            <div>
              <h2 id="consult-title" className="display text-5xl">
                Book a consultation
              </h2>
              <p className="mt-4 text-bone/75">An hour at your lot or our studio. Bring a survey if you have one — or just ideas.</p>
            </div>
            {sent ? (
              <p role="status" className="self-end">
                Thank you. <span className="text-bone/70">This is a concept site — nothing was sent or stored.</span>
              </p>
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
                    <span className="text-sm text-bone/70">{l}</span>
                    <input required name={id} type={t} autoComplete={ac} className="mt-1 block w-full border-b border-bone/30 bg-transparent py-2 outline-none focus:border-bone" />
                  </label>
                ))}
                <label className="block">
                  <span className="text-sm text-bone/70">Do you own a lot yet?</span>
                  <select name="lot" className="mt-1 block w-full border-b border-bone/30 bg-ink py-2">
                    <option>Yes</option>
                    <option>Under contract</option>
                    <option>Still looking</option>
                  </select>
                </label>
                <label className="block">
                  <span className="text-sm text-bone/70">Plan you’re interested in</span>
                  <input name="plan" readOnly value={p.name} className="mt-1 block w-full border-b border-bone/30 bg-transparent py-2" />
                </label>
                <button type="submit" className="mt-2 rounded-full bg-bone px-6 py-3 text-sm font-medium text-ink">
                  Request a time
                </button>
                <p className="text-xs text-bone/60">Demo form — nothing is sent or stored.</p>
              </form>
            )}
          </div>
          <p className="mx-auto mt-24 max-w-5xl text-xs text-bone/60">Harrow &amp; Pine is a fictional home builder — a Northstar Web Studio concept project.</p>
        </section>
      </main>
    </div>
  )
}
