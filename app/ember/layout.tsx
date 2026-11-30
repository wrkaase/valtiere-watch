import '@fontsource-variable/fraunces'
import '@fontsource-variable/karla'
import './ember.css'
import ConceptBadge from '@/kit/ConceptBadge'
import { conceptMetadata } from '@/lib/demo'

export const metadata = conceptMetadata({
  title: 'Ember Coffee Co.',
  description: 'A fictional café with a filterable menu, café map and order-ahead preview.',
})

export default function Layout({ children }: { children: React.ReactNode }) {
  return <div className="ember">{children}<ConceptBadge tone="light" /></div>
}
