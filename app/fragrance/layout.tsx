import type { Viewport } from 'next'
import '@fontsource-variable/bodoni-moda'
import '@fontsource-variable/dm-sans'
import './fragrance.css'
import { conceptMetadata } from '@/lib/demo'
import ConceptBadge from '@/kit/ConceptBadge'

export const metadata = conceptMetadata({
  title: 'Solenne — Maison de parfum',
  description: 'A cinematic fragrance site with an interactive glass flacon, scent pyramid and scent finder for a fictional perfume house. A Northstar Web Studio concept project.',
})

export const viewport: Viewport = { themeColor: '#120c0a' }

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div className="font-sans">
      {children}
      <ConceptBadge />
    </div>
  )
}
