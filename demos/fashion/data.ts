// OSTRA — a fictional fashion house. Collection AW27 "Low Tide".
export type Look = { n: number; name: string; fabric: string; color: string; shade: string; kind: 'coat' | 'dress' | 'suit' | 'knit' }
export const LOOKS: Look[] = [
  { n: 1, name: 'Tidal coat', fabric: 'Double-faced wool', color: '#b9a88f', shade: '#8f7f68', kind: 'coat' },
  { n: 2, name: 'Slip dress', fabric: 'Washed silk satin', color: '#3a4a52', shade: '#26333a', kind: 'dress' },
  { n: 3, name: 'Long suit', fabric: 'Tropical wool', color: '#1f1f1f', shade: '#0f0f0f', kind: 'suit' },
  { n: 4, name: 'Rib knit', fabric: 'Merino and cashmere', color: '#d8d0c3', shade: '#b8ae9f', kind: 'knit' },
  { n: 5, name: 'Storm trench', fabric: 'Waxed cotton', color: '#6d6650', shade: '#4f4a39', kind: 'coat' },
  { n: 6, name: 'Column dress', fabric: 'Crepe', color: '#8a3b2e', shade: '#652a20', kind: 'dress' },
  { n: 7, name: 'Field suit', fabric: 'Linen twill', color: '#a7a08c', shade: '#857f6c', kind: 'suit' },
  { n: 8, name: 'Fisher knit', fabric: 'Undyed wool', color: '#efe9de', shade: '#d4ccbe', kind: 'knit' },
]
export const FILTERS = ['All', 'Outerwear', 'Dresses', 'Tailoring', 'Knitwear'] as const
export const KIND_OF: Record<(typeof FILTERS)[number], Look['kind'] | null> = { All: null, Outerwear: 'coat', Dresses: 'dress', Tailoring: 'suit', Knitwear: 'knit' }
