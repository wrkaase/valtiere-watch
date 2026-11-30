import type { Metadata, Viewport } from 'next'
import '@fontsource/cormorant-garamond/300.css'
import '@fontsource/cormorant-garamond/300-italic.css'
import '@fontsource/cormorant-garamond/400.css'
import '@fontsource/cormorant-garamond/400-italic.css'
import '@fontsource/cormorant-garamond/500.css'
import '@fontsource-variable/inter'
import './watches.css'
import { conceptMetadata } from '@/lib/demo'
import ConceptBadge from '@/kit/ConceptBadge'

export const metadata: Metadata = conceptMetadata({
  title: 'Valtière — Engineered for Time',
  description: 'A cinematic 3D concept website for a fictional Swiss-style watch maison. A Northstar Web Studio concept project.',
})

export const viewport: Viewport = { themeColor: '#07080a' }

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div className="font-sans font-light">
      {children}
      <ConceptBadge />
    </div>
  )
}
