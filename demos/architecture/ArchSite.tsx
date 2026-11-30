'use client'

import dynamic from 'next/dynamic'
import { useEffect, useState, type FormEvent } from 'react'
import { canRun3D, isSmallScreen, prefersReducedMotion } from '@/kit/gl'
import { useReveal } from '@/kit/useReveal'
import { CHAPTERS, MATERIALS, PROJECTS, type Project } from './data'
import { setArch, useArch } from './store'

const Model = dynamic(() => import('./Model'), { ssr: false })

/** Axonometric line drawing of a project's massing (isometric projection). */
function Axo({ p, active }: { p: Project; active: boolean }) {
  const iso = (x: number, y: number, z: number): [number, number] => [(x - z) * 0.866 * 10, ((x + z) * 0.5 - y) * 10]
  const faces: { d: string; shade: number }[] = []
  for (const [x, y, z, w, h, d] of p.boxes) {
    const P = (a: number, b: number, c: number) => iso(a, b, c).join(',')
    faces.push({ d: `M${P(x, y + h, z)} L${P(x + w, y + h, z)} L${P(x + w, y + h, z + d)} L${P(x, y + h, z + d)}Z`, shade: 0 }) // top
    faces.push({ d: `M${P(x, y, z + d)} L${P(x + w, y, z + d)} L${P(x + w, y + h, z + d)} L${P(x, y + h, z + d)}Z`, shade: 1 }) // front
    faces.push({ d: `M${P(x + w, y, z)} L${P(x + w, y, z + d)} L${P(x + w, y + h, z + d)} L${P(x + w, y + h, z)}Z`, shade: 2 }) // side
  }
  return (
    <svg viewBox="-80 -90 160 140" className="h-full w-full" aria-hidden="true">
      {faces.map((f, i) => (
        <path key={i} d={f.d} fill={active ? ['#fff', '#e9e4da', '#d8d1c3'][f.shade] : ['#fafaf7', '#f1efe9', '#e7e3db'][f.shade]} stroke="#111" strokeWidth="0.5" strokeLinejoin="round" className="transition-colors duration-500" />
      ))}
    </svg>
  )
}

export default function ArchSite() {
  const [mode, setMode] = useState<'pending' | '3d' | 'static'>('pending')
  const [reduced, setReduced] = useState(false)
  const [mobile, setMobile] = useState(false)
  const [filter, setFilter] = useState<'All' | Project['type']>('All')
  const [open, setOpen] = useState<Project | null>(null)
  const [sent, setSent] = useState(false)
  const material = useArch((s) => s.material)
  useReveal([])

  useEffect(() => {
    setReduced(prefersReducedMotion())
    setMobile(isSmallScreen())
    setMode(canRun3D() ? '3d' : 'static')
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => e.isIntersecting && setArch({ shot: (e.target as HTMLElement).dataset.shot! })),
      { rootMargin: '-45% 0px -45% 0px' },
    )
    document.querySelectorAll('[data-shot]').forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [])

  useEffect(() => {
    if (!open) return
    const k = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(null)
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [open])

  const list = PROJECTS.filter((p) => filter === 'All' || p.type === filter)
  const mat = MATERIALS.find((m) => m.id === material)!

  return (
    <div>
      <div className="fixed inset-0 z-0" aria-hidden="true">
        {mode === '3d' && <Model reduced={reduced} mobile={mobile} />}
        {mode === 'static' && (
          <div className="flex h-full items-center justify-center bg-paper">
            <div className="h-[60vmin] w-[60vmin] opacity-80">
              <Axo p={PROJECTS[0]} active />
            </div>
          </div>
        )}
      </div>

      <header className="fixed inset-x-0 top-0 z-30 flex items-baseline justify-between px-5 py-5 text-sm sm:px-8">
        <span className="font-medium">Atelier Varde</span>
        <nav aria-label="Sections">
          <ul className="flex gap-5 text-ink/70">
            <li><a href="#story" className="hover:text-ink">House</a></li>
            <li><a href="#materials" className="hover:text-ink">Materials</a></li>
            <li><a href="#projects" className="hover:text-ink">Projects</a></li>
            <li><a href="#studio" className="hover:text-ink">Studio</a></li>
          </ul>
        </nav>
      </header>

      <main className="pointer-events-none relative z-10">
        <section data-shot="overview" className="flex min-h-svh flex-col justify-end px-5 pb-10 sm:px-8">
          <p className="max-w-xs text-sm text-ink/70">Architecture and interiors. Houses, rooms and public buildings, drawn slowly and built carefully.</p>
          <h1 className="mt-6 text-[clamp(3.5rem,13vw,13rem)] leading-[0.82] font-light tracking-[-0.055em]">
            Atelier
            <br />
            Varde
          </h1>
        </section>

        <section id="story" aria-label="Lake House">
          <div data-shot="overview" className="flex min-h-[70svh] items-center px-5 sm:px-8">
            <p data-reveal className="max-w-md text-3xl leading-tight font-light tracking-tight">
              Lake House is a single storey wrapped around a courtyard. Scroll to walk through it.
            </p>
          </div>
          {CHAPTERS.map((c) => (
            <article key={c.id} data-shot={c.id} className="flex min-h-[110svh] items-start px-5 pt-[18svh] sm:px-8">
              <div className="grid w-full grid-cols-12 gap-4">
                <p data-reveal className="col-span-2 text-sm text-clay sm:col-span-1">{c.n}</p>
                <div className="col-span-10 max-w-sm rounded-sm bg-paper/80 p-4 backdrop-blur-sm sm:col-span-4">
                  <h2 data-reveal className="text-2xl font-medium tracking-tight">{c.title}</h2>
                  <p data-reveal className="mt-2 text-ink/75">{c.text}</p>
                </div>
              </div>
            </article>
          ))}
        </section>

        <section id="materials" data-shot="material" className="relative min-h-[140svh]">
          <div className="sticky top-0 flex min-h-svh items-end px-5 pb-10 sm:px-8">
            <div className="pointer-events-auto w-full max-w-md bg-paper/90 p-5 backdrop-blur">
              <h2 className="text-2xl font-medium tracking-tight">Materials</h2>
              <p className="mt-2 text-sm text-ink/70">Choose a finish for the living room walls. We specify few materials, and let each one age honestly.</p>
              <div role="radiogroup" aria-label="Wall finish" className="mt-5 grid grid-cols-5 gap-2">
                {MATERIALS.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    role="radio"
                    aria-checked={material === m.id}
                    aria-label={m.name}
                    onClick={() => setArch({ material: m.id, shot: 'material' })}
                    className={`aspect-square border transition-transform ${material === m.id ? 'scale-105 border-ink' : 'border-ink/15 hover:border-ink/40'}`}
                    style={{ background: `linear-gradient(135deg, ${m.color}, ${m.color} 60%, rgba(0,0,0,.12))` }}
                  />
                ))}
              </div>
              <p className="mt-4 text-sm" aria-live="polite">
                <span className="font-medium">{mat.name}</span> <span className="text-ink/60">— {mat.note}</span>
              </p>
            </div>
          </div>
        </section>

        <section id="projects" aria-labelledby="projects-title" className="pointer-events-auto relative bg-paper px-5 py-24 sm:px-8">
          <div className="flex flex-wrap items-baseline justify-between gap-4 border-b border-ink/15 pb-4">
            <h2 id="projects-title" className="text-4xl font-light tracking-[-0.04em] sm:text-6xl">
              Projects
            </h2>
            <div role="group" aria-label="Filter projects" className="flex gap-1 text-sm">
              {(['All', 'Residential', 'Cultural', 'Interior'] as const).map((f) => (
                <button key={f} type="button" aria-pressed={filter === f} onClick={() => setFilter(f)} className={`px-3 py-1.5 ${filter === f ? 'bg-ink text-paper' : 'text-ink/70 hover:text-ink'}`}>
                  {f}
                </button>
              ))}
            </div>
          </div>
          <ul className="mt-2 grid gap-x-6 sm:grid-cols-2 lg:grid-cols-3">
            {list.map((p) => (
              <li key={p.id} className="border-b border-ink/15">
                <button type="button" onClick={() => setOpen(p)} className="group block w-full py-6 text-left">
                  <div className="aspect-[4/3] bg-[#efede7] transition-colors duration-500 group-hover:bg-[#e6e2d9]">
                    <Axo p={p} active={false} />
                  </div>
                  <div className="mt-3 flex items-baseline justify-between text-sm">
                    <span className="font-medium">{p.name}</span>
                    <span className="text-ink/60">
                      {p.type} · {p.year}
                    </span>
                  </div>
                </button>
              </li>
            ))}
          </ul>
        </section>

        <section id="studio" data-shot="overview" className="pointer-events-auto relative bg-ink px-5 py-24 text-paper sm:px-8">
          <div className="grid gap-12 md:grid-cols-2">
            <div>
              <h2 className="text-4xl font-light tracking-[-0.04em] sm:text-6xl">Start a conversation</h2>
              <p className="mt-4 max-w-sm text-paper/70">Tell us about the site, the people who will live or work there, and what you hope will change.</p>
            </div>
            {sent ? (
              <p role="status" className="self-end border border-paper/20 p-6">
                Thank you. <span className="text-paper/60">This is a concept site, so nothing was sent and no data was stored.</span>
              </p>
            ) : (
              <form
                onSubmit={(e: FormEvent) => {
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
                    <span className="text-xs text-paper/60">{l}</span>
                    <input required name={id} type={t} autoComplete={ac} className="mt-1 block w-full border-b border-paper/30 bg-transparent py-2 outline-none focus:border-clay" />
                  </label>
                ))}
                <label className="block">
                  <span className="text-xs text-paper/60">Project type</span>
                  <select name="type" className="mt-1 block w-full border-b border-paper/30 bg-ink py-2 outline-none focus:border-clay">
                    <option>New house</option>
                    <option>Renovation</option>
                    <option>Interior</option>
                    <option>Public or cultural</option>
                  </select>
                </label>
                <button type="submit" className="mt-2 bg-paper px-6 py-3 text-sm text-ink hover:bg-clay hover:text-paper">
                  Send enquiry
                </button>
                <p className="text-xs text-paper/50">Demo form — submissions aren’t sent or stored.</p>
              </form>
            )}
          </div>
          <p className="mt-24 text-xs text-paper/50">Atelier Varde and all projects shown are fictional — a Northstar Web Studio concept project.</p>
        </section>
      </main>

      {open && (
        <div role="dialog" aria-modal="true" aria-label={open.name} className="fixed inset-0 z-50 flex items-end bg-ink/40 backdrop-blur-sm sm:items-center sm:justify-center" onClick={() => setOpen(null)}>
          <div className="w-full max-w-3xl bg-paper p-6 sm:p-10" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-ink/60">
                  {open.type} · {open.place} · {open.year}
                </p>
                <h2 className="mt-1 text-4xl font-light tracking-[-0.04em]">{open.name}</h2>
              </div>
              <button type="button" autoFocus onClick={() => setOpen(null)} className="px-2 text-2xl leading-none" aria-label="Close">
                ×
              </button>
            </div>
            <div className="mt-6 aspect-[16/9] bg-[#efede7]">
              <Axo p={open} active />
            </div>
            <p className="mt-4 text-sm text-ink/70">Massing study. A fictional project shown as an axonometric drawing.</p>
          </div>
        </div>
      )}
    </div>
  )
}
