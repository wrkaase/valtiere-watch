import type { Viewport } from 'next'
import '@fontsource-variable/fraunces'
import '@fontsource-variable/manrope'
import './realestate.css'
import { conceptMetadata } from '@/lib/demo'
import ConceptBadge from '@/kit/ConceptBadge'

export const metadata = conceptMetadata({
  title: 'The Overlook — Linden & Vale',
  description: 'An immersive property presentation with interactive floor plans for a fictional hill-country residence. A Northstar Web Studio concept project.',
})

export const viewport: Viewport = { themeColor: '#f4f0e8' }

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div className="font-sans">
      {children}
      <ConceptBadge tone="light" />
    </div>
  )
}
