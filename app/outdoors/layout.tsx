import type { Viewport } from 'next'
import '@fontsource/barlow/400.css'
import '@fontsource/barlow/500.css'
import '@fontsource/barlow-condensed/400.css'
import '@fontsource/barlow-condensed/700.css'
import './outdoors.css'
import { conceptMetadata } from '@/lib/demo'
import ConceptBadge from '@/kit/ConceptBadge'

export const metadata = conceptMetadata({
  title: 'Altvik Fjell 2 — Ultralight tent',
  description: 'An outdoor gear site with a 3D tent explorer, a day-on-the-ridge story with changing light, and a spec comparison. A Northstar Web Studio concept project.',
})

export const viewport: Viewport = { themeColor: '#1c211e' }

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div className="font-sans">
      {children}
      <ConceptBadge />
    </div>
  )
}
