import type { Viewport } from 'next'

// Root shell for every Northstar concept demo. Each demo's own layout sets fonts, colors and metadata.
export const viewport: Viewport = { colorScheme: 'dark' }

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
      </head>
      <body>{children}</body>
    </html>
  )
}
