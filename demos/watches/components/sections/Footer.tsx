import Monogram from '@/demos/watches/components/ui/Monogram'

export default function Footer() {
  return (
    <footer className="relative z-10 border-t border-white/10 bg-ink px-6 py-12 sm:px-10 lg:px-20">
      <div className="flex flex-col gap-8 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-3">
          <Monogram className="h-9 w-9 text-gold-soft" />
          <span className="font-display text-sm tracking-[0.5em] uppercase">Valtière</span>
        </div>
        <p className="max-w-md text-xs leading-relaxed text-steel">
          Valtière is a fictional maison. This is a concept website; the watch is modelled procedurally in real time and is
          not a real product.
        </p>
        <p className="text-xs text-steel">© {new Date().getFullYear()} Valtière concept</p>
      </div>
    </footer>
  )
}
