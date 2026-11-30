import type { Metadata, Viewport } from 'next'
// Fonts are bundled from npm (Fontsource), so builds never depend on reaching Google Fonts.
import '@fontsource/cormorant-garamond/300.css'
import '@fontsource/cormorant-garamond/300-italic.css'
import '@fontsource/cormorant-garamond/400.css'
import '@fontsource/cormorant-garamond/400-italic.css'
import '@fontsource/cormorant-garamond/500.css'
import '@fontsource-variable/inter'
import './globals.css'

export const metadata: Metadata = {
  title: 'Valtière — Engineered for Time',
  description:
    'Valtière is a fictional Swiss-style maison of mechanical watches. A cinematic 3D concept experience: craftsmanship, the Calibre VT-01 movement, and the Orbis collection.',
  robots: { index: false, follow: false },
  openGraph: {
    title: 'Valtière — Engineered for Time',
    description: 'A cinematic 3D concept website for a fictional luxury watchmaker.',
    type: 'website',
  },
}

export const viewport: Viewport = {
  themeColor: '#07080a',
  colorScheme: 'dark',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        {/* Marks that JS is running so reveal animations can hide content first (no flash for no-JS users). */}
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
      </head>
      <body className="font-sans font-light">{children}</body>
    </html>
  )
}
