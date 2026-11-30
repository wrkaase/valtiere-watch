import type { Viewport } from 'next'
import '@fontsource-variable/instrument-sans'
import './architecture.css'
import { conceptMetadata } from '@/lib/demo'
import ConceptBadge from '@/kit/ConceptBadge'

export const metadata = conceptMetadata({
  title: 'Atelier Varde — Architecture and interiors',
  description: 'Spatial storytelling through a white architectural model, a material showcase and a project gallery for a fictional practice. A Northstar Web Studio concept project.',
})

export const viewport: Viewport = { themeColor: '#f5f4f0' }

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div className="font-sans">
      {children}
      <ConceptBadge tone="light" />
    </div>
  )
}
