'use client'

import dynamic from 'next/dynamic'
import { useEffect, useState } from 'react'
import { canRun3D, prefersReducedMotion } from '@/kit/gl'
import { useReveal } from '@/kit/useReveal'
import BeforeAfter from './BeforeAfter'
import { FEATURES, PROJECTS, SIZES, STEPS } from './data'
import type { Feature } from './Yard'

const Yard = dynamic(() => import('./Yard'), { ssr: false })
const money = (n: number) => '$' + (Math.round(n / 100) * 100).toLocaleString('en-US')

export default function LandscapingSite() {
  const [gl, setGl] = useState<boolean | null>(null)
  const [reduced, setReduced] = useState(false)
  const [features, setFeatures] = useState<Record<Feature, boolean>>({ patio: true, path: true, beds: true, trees: true, water: false, lights: false })
  const [size, setSize] = useState<(typeof SIZES)[number]['id']>('medium')
  const [sent, setSent] = useState(false)
  useReveal([])

  useEffect(() => {
    setReduced(prefersReducedMotion())
    setGl(canRun3D())
  }, [])

  const factor = SIZES.find((s) => s.id === size)!.factor
  const chosen = FEATURES.filter((f) => features[f.id])
  const low = chosen.reduce((a, f) => a + f.from, 0) * factor
  const high = low * 1.3

  return (
    <div>
      <header className="sticky top-0 z-30 flex items-center justify-between bg-cream/90 px-5 py-4 backdrop-blur sm:px-8">
        <span className="display text-2xl">Fernway</span>
        <nav aria-label="Sections" className="hidden gap-6 text-sm sm:flex">
          <a href="#planner">Plan your yard</a>
          <a href="#work">Work</a>
          <a href="#process">Process</a>
        </nav>
        <a href="#estimate" className="rounded-full bg-moss px-4 py-2 text-sm font-medium text-cream">
          Free estimate
        </a>
      </header>

      <main>
        <section className="mx-auto grid max-w-6xl items-center gap-10 px-5 pt-12 pb-20 sm:px-8 md:grid-cols-[1fr_1.2fr]">
          <div>
            <p className="text-sm font-semibold tracking-wide text-moss uppercase">Landscape design & build · Austin area</p>
            <h1 className="display mt-4 text-[clamp(3rem,7vw,5.5rem)] leading-[0.95]">Yards that grow better every year.</h1>
            <p className="mt-6 max-w-md text-lg text-soil/80">Native planting, stonework and water features — designed with you in 3D before we dig.</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href="#planner" className="rounded-full bg-moss px-6 py-3 font-medium text-cream">Plan your yard</a>
              <a href="#work" className="rounded-full border border-soil/25 px-6 py-3 font-medium">See before & after</a>
            </div>
          </div>
          <BeforeAfter />
        </section>

        <section id="planner" aria-labelledby="planner-title" className="bg-white/60 py-20">
          <div className="mx-auto max-w-6xl px-5 sm:px-8">
            <h2 id="planner-title" className="display text-5xl" data-reveal>
              Build your yard
            </h2>
            <p className="mt-3 max-w-xl text-soil/80">Turn features on and off to see them in the model and in the estimate. Drag to turn the yard.</p>
            <div className="mt-10 grid gap-8 lg:grid-cols-[1.5fr_1fr]">
              <div className="relative aspect-[4/3] min-w-0 overflow-hidden rounded-3xl bg-[#eef0e6]" aria-hidden="true">
                {gl ? (
                  <div className="absolute inset-0"><Yard features={features} reduced={reduced} /></div>
                ) : (
                  <ul className="absolute inset-0 grid grid-cols-3 gap-2 p-3 sm:gap-3 sm:p-6">
                    {FEATURES.map((f) => (
                      <li key={f.id} className={`flex items-end rounded-2xl p-3 text-sm transition-opacity ${features[f.id] ? 'bg-moss text-cream' : 'bg-soil/10 text-soil'}`}>
                        {f.name}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
              <div>
                <fieldset>
                  <legend className="text-sm font-semibold uppercase tracking-wide text-soil/70">Features</legend>
                  <ul className="mt-3 space-y-2">
                    {FEATURES.map((f) => (
                      <li key={f.id}>
                        <label className={`flex cursor-pointer items-start gap-3 rounded-2xl border p-3 ${features[f.id] ? 'border-moss bg-moss/5' : 'border-soil/15'}`}>
                          <input type="checkbox" checked={features[f.id]} onChange={(e) => setFeatures((s) => ({ ...s, [f.id]: e.target.checked }))} className="mt-1 accent-moss" />
                          <span>
                            <span className="font-medium">{f.name}</span>
                            <span className="block text-sm text-soil/70">{f.note}</span>
                          </span>
                        </label>
                      </li>
                    ))}
                  </ul>
                </fieldset>
                <label htmlFor="size" className="mt-6 block text-sm font-semibold uppercase tracking-wide text-soil/70">
                  Yard size
                </label>
                <select id="size" value={size} onChange={(e) => setSize(e.target.value as typeof size)} className="mt-2 w-full rounded-xl border border-soil/20 bg-white px-3 py-2.5">
                  {SIZES.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
                <div className="mt-6 rounded-2xl bg-soil p-5 text-cream" aria-live="polite">
                  <p className="text-sm text-cream/70">Rough budget range</p>
                  <p className="display mt-1 text-4xl">{chosen.length ? `${money(low)} – ${money(high)}` : 'Pick a feature'}</p>
                  <p className="mt-2 text-xs text-cream/60">Illustrative figures for a fictional company — not a quote.</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="work" aria-labelledby="work-title" className="mx-auto max-w-6xl px-5 py-20 sm:px-8">
          <h2 id="work-title" className="display text-5xl" data-reveal>
            Recent work
          </h2>
          <ul className="mt-10 grid gap-6 md:grid-cols-3">
            {PROJECTS.map((p, i) => (
              <li key={p.name} data-reveal data-delay={String(i * 0.08)} className="rounded-3xl border border-soil/10 bg-white p-6">
                <p className="text-xs font-semibold tracking-wide text-moss uppercase">{p.type}</p>
                <h3 className="display mt-2 text-2xl">{p.name}</h3>
                <dl className="mt-4 space-y-3 text-sm">
                  <div>
                    <dt className="text-soil/70">Before</dt>
                    <dd>{p.before}</dd>
                  </div>
                  <div>
                    <dt className="text-soil/70">After</dt>
                    <dd>{p.after}</dd>
                  </div>
                </dl>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-xs text-soil/70">Example projects are invented for this concept.</p>
        </section>

        <section id="process" aria-labelledby="process-title" className="bg-moss py-20 text-cream">
          <div className="mx-auto max-w-6xl px-5 sm:px-8">
            <h2 id="process-title" className="display text-5xl">
              How it works
            </h2>
            <ol className="mt-10 grid gap-8 md:grid-cols-4">
              {STEPS.map(([t, d], i) => (
                <li key={t}>
                  <span className="display text-5xl text-cream/40">{i + 1}</span>
                  <h3 className="mt-2 text-lg font-semibold">{t}</h3>
                  <p className="mt-2 text-sm text-cream/80">{d}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section id="estimate" aria-labelledby="estimate-title" className="mx-auto max-w-3xl px-5 py-20 sm:px-8">
          <h2 id="estimate-title" className="display text-5xl">
            Request a free estimate
          </h2>
          {sent ? (
            <p role="status" className="mt-8 rounded-2xl bg-white p-6">
              Thanks — we’d call you within a day. <span className="text-soil/70">(Concept site — nothing was sent or stored.)</span>
            </p>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault()
                setSent(true)
              }}
              className="mt-8 grid gap-4 sm:grid-cols-2"
            >
              {[
                ['name', 'Name', 'text', 'name'],
                ['email', 'Email', 'email', 'email'],
                ['phone', 'Phone', 'tel', 'tel'],
                ['zip', 'ZIP code', 'text', 'postal-code'],
              ].map(([id, l, t, ac]) => (
                <label key={id} className="block">
                  <span className="text-sm font-medium">{l}</span>
                  <input required={id !== 'phone'} name={id} type={t} autoComplete={ac} className="mt-1 block w-full rounded-xl border border-soil/20 bg-white px-3 py-2.5" />
                </label>
              ))}
              <label className="block sm:col-span-2">
                <span className="text-sm font-medium">What would you like to change?</span>
                <textarea name="notes" rows={4} defaultValue={chosen.length ? `Interested in: ${chosen.map((f) => f.name.toLowerCase()).join(', ')}.` : ''} className="mt-1 block w-full rounded-xl border border-soil/20 bg-white px-3 py-2.5" />
              </label>
              <button type="submit" className="rounded-full bg-moss px-6 py-3 font-medium text-cream sm:col-span-2 sm:justify-self-start">
                Send request
              </button>
              <p className="text-xs text-soil/70 sm:col-span-2">Demo form — nothing is sent or stored.</p>
            </form>
          )}
        </section>
      </main>

      <footer className="border-t border-soil/10 px-5 py-10 text-sm text-soil/70 sm:px-8">Fernway is a fictional landscaping company — a Northstar Web Studio concept project.</footer>
    </div>
  )
}
