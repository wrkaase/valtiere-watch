import { NextResponse, type NextRequest } from 'next/server'
import { DEMO_PATHS } from '@/lib/demos'

// Legacy host that already serves the watch demo at "/".
const LEGACY: Record<string, string> = { 'valtiere-watch.vercel.app': 'watches' }

/** Serves each demo at the root of its own subdomain, e.g. watches.northstarwebstudio.com → /watches. */
export function middleware(req: NextRequest) {
  const host = (req.headers.get('host') ?? '').split(':')[0].toLowerCase()
  let demo = LEGACY[host]
  const m = host.match(/^([a-z0-9-]+)\.northstarwebstudio\.com$/)
  if (m && DEMO_PATHS.includes(m[1])) demo = m[1]
  if (!demo) return NextResponse.next()
  const url = req.nextUrl.clone()
  if (url.pathname === `/${demo}` || url.pathname.startsWith(`/${demo}/`)) return NextResponse.next()
  url.pathname = `/${demo}${url.pathname === '/' ? '' : url.pathname}`
  return NextResponse.rewrite(url)
}

export const config = {
  // Skip Next internals and files with an extension (images, fonts, etc.).
  matcher: ['/((?!_next/|.*\\..*).*)'],
}
