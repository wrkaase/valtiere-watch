import type { Viewport } from 'next'
import '@fontsource/italiana/400.css'
import '@fontsource-variable/karla'
import './fashion.css'
import { conceptMetadata } from '@/lib/demo'
import ConceptBadge from '@/kit/ConceptBadge'

export const metadata = conceptMetadata({
  title: 'OSTRA — AW27 Low Tide',
  description: 'An editorial fashion site with a live silk shader, cinematic look reveal and collection gallery for a fictional house. A Northstar Web Studio concept project.',
})

export const viewport: Viewport = { themeColor: '#141414' }

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div className="font-sans">
      {children}
      <ConceptBadge />
    </div>
  )
}
