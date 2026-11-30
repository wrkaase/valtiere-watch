import type { Viewport } from 'next'
import '@fontsource-variable/archivo/wdth.css'
import '@fontsource/ibm-plex-mono/400.css'
import './automotive.css'
import { conceptMetadata } from '@/lib/demo'
import ConceptBadge from '@/kit/ConceptBadge'

export const metadata = conceptMetadata({
  title: 'Halden Strata — Electric grand tourer',
  description: 'An interactive 3D concept site for a fictional electric grand tourer: paint, wheels and interior configurator. A Northstar Web Studio concept project.',
})

export const viewport: Viewport = { themeColor: '#eceae5' }

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div className="font-sans">
      {children}
      <ConceptBadge tone="light" />
    </div>
  )
}
