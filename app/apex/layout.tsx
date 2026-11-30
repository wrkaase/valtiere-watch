import '@fontsource/barlow/400.css'
import '@fontsource/barlow/600.css'
import '@fontsource/barlow-condensed/600.css'
import './apex.css'
import ConceptBadge from '@/kit/ConceptBadge'
import { conceptMetadata } from '@/lib/demo'

export const metadata = conceptMetadata({
  title: 'Apex Auto Detailing',
  description: 'A fictional detailing studio with service packages, an illustrative paint comparison and a booking preview.',
})

export default function Layout({ children }: { children: React.ReactNode }) {
  return <div className="apex">{children}<ConceptBadge tone="dark" /></div>
}
