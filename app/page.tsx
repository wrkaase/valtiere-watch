import type { Metadata } from 'next'
import Link from 'next/link'
import { DEMOS } from '@/lib/demos'
import { STUDIO_URL } from '@/lib/demo'

export const metadata: Metadata = {
  title: 'Northstar concept demos',
  description: 'Concept websites by Northstar Web Studio. Fictional brands, not client work.',
  robots: { index: false, follow: false },
}

export default function Index() {
  return (
    <main style={{ minHeight: '100vh', background: '#08090b', color: '#ece7dc', fontFamily: 'system-ui, sans-serif', padding: '12vh 6vw' }}>
      <p style={{ fontSize: 12, letterSpacing: '0.12em', textTransform: 'uppercase', color: '#8d9097' }}>Northstar Web Studio</p>
      <h1 style={{ fontSize: 'clamp(2.5rem,7vw,5rem)', fontWeight: 500, letterSpacing: '-0.04em', margin: '16px 0 8px' }}>Concept demos</h1>
      <p style={{ color: '#c9c4b9', maxWidth: 560 }}>Fictional brands designed and built by Northstar to show our work. None of these are clients.</p>
      <ul style={{ listStyle: 'none', padding: 0, marginTop: 48, borderTop: '1px solid rgba(236,231,220,.1)' }}>
        {DEMOS.map((d) => (
          <li key={d.path} style={{ borderBottom: '1px solid rgba(236,231,220,.1)' }}>
            <Link href={`/${d.path}`} style={{ display: 'flex', justifyContent: 'space-between', padding: '20px 0', color: 'inherit', textDecoration: 'none', fontSize: 24 }}>
              <span>{d.brand}</span>
              <span style={{ color: '#8d9097', fontSize: 14 }}>{d.industry} →</span>
            </Link>
          </li>
        ))}
      </ul>
      <p style={{ marginTop: 48 }}>
        <a href={STUDIO_URL} style={{ color: '#f0c06a' }}>
          northstarwebstudio.com
        </a>
      </p>
    </main>
  )
}
