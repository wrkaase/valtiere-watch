import { STUDIO_URL } from '@/lib/demo'

/** Persistent, unobtrusive disclosure shown on every demo. */
export default function ConceptBadge({ tone = 'dark' }: { tone?: 'dark' | 'light' }) {
  const dark = tone === 'dark'
  return (
    <a
      href={STUDIO_URL}
      className="fixed bottom-3 left-3 z-[70] flex items-center gap-2 rounded-full px-3 py-1.5 text-[11px] leading-none backdrop-blur-md transition-opacity hover:opacity-100"
      style={{
        background: dark ? 'rgba(8,9,11,0.72)' : 'rgba(255,255,255,0.8)',
        color: dark ? '#ece7dc' : '#1b1c1e',
        border: `1px solid ${dark ? 'rgba(236,231,220,0.14)' : 'rgba(27,28,30,0.12)'}`,
        fontFamily: 'system-ui, sans-serif',
        opacity: 0.86,
      }}
    >
      <svg viewBox="0 0 32 32" width="12" height="12" aria-hidden="true">
        <path d="M16 3 L18.2 13.8 L29 16 L18.2 18.2 L16 29 L13.8 18.2 L3 16 L13.8 13.8 Z" fill="#f0c06a" />
      </svg>
      A Northstar concept · fictional brand
    </a>
  )
}
