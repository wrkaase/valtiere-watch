import type { Viewport } from 'next'
import '@fontsource-variable/sora'
import '@fontsource/space-mono/400.css'
import './technology.css'
import { conceptMetadata } from '@/lib/demo'
import ConceptBadge from '@/kit/ConceptBadge'

export const metadata = conceptMetadata({
  title: 'VOLL One — Smart speaker',
  description: 'A product site with a scroll-controlled 3D exploded view, interactive specs and a room-tuning demo for a fictional speaker. A Northstar Web Studio concept project.',
})

export const viewport: Viewport = { themeColor: '#eef0f3' }

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div className="font-sans">
      {children}
      <ConceptBadge tone="light" />
    </div>
  )
}
