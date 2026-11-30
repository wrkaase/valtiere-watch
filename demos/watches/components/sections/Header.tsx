'use client'

import Monogram from '@/demos/watches/components/ui/Monogram'
import { scrollToId } from '@/demos/watches/lib/scroll'

const LINKS = [
  { id: 'craft', label: 'Craft' },
  { id: 'movement', label: 'Movement' },
  { id: 'collection', label: 'Collection' },
  { id: 'heritage', label: 'Maison' },
]

export default function Header() {
  return (
    <header className="pointer-events-none fixed top-0 right-0 left-0 z-30 flex items-center justify-between px-5 py-5 sm:px-10 sm:py-7">
      <a href="#top" onClick={(e) => scrollToId(e, 'top')} className="pointer-events-auto flex items-center gap-3" aria-label="Valtière — back to top">
        <Monogram className="h-8 w-8 text-gold-soft" />
        <span className="font-display text-sm tracking-[0.5em] uppercase">Valtière</span>
      </a>
      <nav aria-label="Sections" className="hidden md:block">
        <ul className="flex gap-9">
          {LINKS.map((l) => (
            <li key={l.id}>
              <a
                href={`#${l.id}`}
                onClick={(e) => scrollToId(e, l.id)}
                className="pointer-events-auto text-[0.68rem] tracking-[0.32em] text-ivory/70 uppercase transition-colors hover:text-gold-soft"
              >
                {l.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>
      <a href="#reserve" onClick={(e) => scrollToId(e, 'reserve')} className="pointer-events-auto text-[0.68rem] tracking-[0.32em] text-gold-soft uppercase">
        Reserve
      </a>
    </header>
  )
}
