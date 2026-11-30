import type { Viewport } from 'next'
import '@fontsource-variable/fraunces'
import '@fontsource-variable/manrope'
import './homebuilder.css'
import { conceptMetadata } from '@/lib/demo'
import ConceptBadge from '@/kit/ConceptBadge'

export const metadata = conceptMetadata({
  title: 'Harrow & Pine — Custom home builder',
  description: 'A custom home builder site with a scroll-driven 3D construction sequence, plan and finish selectors and a consultation form, for a fictional company. A Northstar Web Studio concept project.',
})

export const viewport: Viewport = { themeColor: '#f4f1ea' }

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div className="font-sans">
      {children}
      <ConceptBadge tone="light" />
    </div>
  )
}
