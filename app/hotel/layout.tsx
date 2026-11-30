import type { Viewport } from 'next'
import '@fontsource/gloock/400.css'
import '@fontsource-variable/figtree'
import './hotel.css'
import { conceptMetadata } from '@/lib/demo'
import ConceptBadge from '@/kit/ConceptBadge'

export const metadata = conceptMetadata({
  title: 'Kalla — Boutique hotel on the cliff',
  description: 'A boutique hotel site with 3D room exploration, an interactive coast map and a booking calendar for a fictional hotel. A Northstar Web Studio concept project.',
})

export const viewport: Viewport = { themeColor: '#efe6d8' }

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div className="font-sans">
      {children}
      <ConceptBadge tone="light" />
    </div>
  )
}
