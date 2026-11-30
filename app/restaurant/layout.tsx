import type { Viewport } from 'next'
import '@fontsource/young-serif/400.css'
import '@fontsource-variable/space-grotesk'
import './restaurant.css'
import { conceptMetadata } from '@/lib/demo'
import ConceptBadge from '@/kit/ConceptBadge'

export const metadata = conceptMetadata({
  title: 'Brasa & Sal — Wood-fired kitchen',
  description: 'A restaurant site with a live ember shader, an interactive filterable menu and a table booking flow. A Northstar Web Studio concept project.',
})

export const viewport: Viewport = { themeColor: '#161311' }

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div className="font-sans">
      {children}
      <ConceptBadge />
    </div>
  )
}
