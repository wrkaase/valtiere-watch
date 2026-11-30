import type { Viewport } from 'next'
import '@fontsource/young-serif/400.css'
import '@fontsource-variable/karla'
import './landscaping.css'
import { conceptMetadata } from '@/lib/demo'
import ConceptBadge from '@/kit/ConceptBadge'

export const metadata = conceptMetadata({
  title: 'Fernway — Landscape design & build',
  description: 'A landscaping site with a before/after slider, a 3D yard planner with a live budget range and an estimate form, for a fictional company. A Northstar Web Studio concept project.',
})

export const viewport: Viewport = { themeColor: '#f6f2e8' }

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div className="font-sans">
      {children}
      <ConceptBadge tone="light" />
    </div>
  )
}
