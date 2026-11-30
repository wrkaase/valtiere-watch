import type { Metadata, Viewport } from 'next'
import { Cormorant_Garamond, Inter } from 'next/font/google'
import './globals.css'

const cormorant = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['300', '400', '500'],
  style: ['normal', 'italic'],
  variable: '--font-cormorant',
  display: 'swap',
})

const inter = Inter({
  subsets: ['latin'],
  weight: ['300', '400', '500'],
  variable: '--font-inter',
  display: 'swap',
})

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
    <html lang="en" className={`${cormorant.variable} ${inter.variable}`} suppressHydrationWarning>
      <head>
        {/* Marks that JS is running so reveal animations can hide content first (no flash for no-JS users). */}
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
      </head>
      <body className="font-sans font-light">{children}</body>
    </html>
  )
}
