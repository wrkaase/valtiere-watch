import type { Metadata } from 'next'

/** Shared metadata for concept demos: never indexed, always labeled as a Northstar concept. */
export function conceptMetadata({ title, description }: { title: string; description: string }): Metadata {
  return {
    title,
    description,
    robots: { index: false, follow: false },
    openGraph: { title, description, type: 'website' },
  }
}

export const STUDIO_URL = 'https://www.northstarwebstudio.com'
