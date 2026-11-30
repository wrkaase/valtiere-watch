import type { Volume } from '@/kit/arch/Building'

// Kalla — a fictional boutique hotel on a cliff above the sea. Rates are invented.
export type RoomId = 'garden' | 'sea' | 'loft'
export const ROOMS: { id: RoomId; name: string; size: string; sleeps: number; rate: number; blurb: string; wall: string; accent: string }[] = [
  { id: 'garden', name: 'Garden Room', size: '28 m²', sleeps: 2, rate: 240, blurb: 'Opens onto the lemon garden. Lime-washed walls, linen, a deep stone bath.', wall: '#ece2d2', accent: '#7c8a5c' },
  { id: 'sea', name: 'Sea Suite', size: '42 m²', sleeps: 2, rate: 390, blurb: 'A full wall of glass over the water, and a terrace that catches the sunset.', wall: '#f1ebe1', accent: '#2f5d6b' },
  { id: 'loft', name: 'Cliff Loft', size: '56 m²', sleeps: 4, rate: 520, blurb: 'Two levels under the old roof beams, with a sleeping loft for children.', wall: '#e8dccb', accent: '#b5583a' },
]

export function roomVolumes(id: RoomId): Volume[] {
  const wide = id === 'loft' ? 7 : id === 'sea' ? 6 : 5
  const v: Volume[] = [
    { finish: 'wood', pos: [0, -0.05, 0], size: [wide, 0.1, 5] },
    { finish: 'plaster', pos: [0, 1.5, -2.5], size: [wide, 3, 0.15] },
    { finish: 'plaster', pos: [-wide / 2, 1.5, 0], size: [0.15, 3, 5] },
    { finish: 'plaster', pos: [wide / 2, 1.5, 0], size: [0.15, 3, 5] },
    // bed
    { id: 'bed', finish: 'feature', pos: [-wide / 2 + 1.4, 0.3, -1.2], size: [2, 0.4, 2.1] },
    { finish: 'plaster', pos: [-wide / 2 + 1.4, 0.55, -2.15], size: [1.8, 0.2, 0.3] },
    { finish: 'deck', pos: [-wide / 2 + 1.4, 0.75, -2.38], size: [2.1, 1.1, 0.12] },
    // rug + armchair + lamp
    { finish: 'stone', pos: [0.6, 0.01, 0.6], size: [2.2, 0.02, 1.6] },
    { finish: 'feature', pos: [wide / 2 - 1, 0.25, 0.8], size: [0.8, 0.5, 0.8] },
    { finish: 'dark', pos: [wide / 2 - 0.6, 0.6, -1.8], size: [0.05, 1.2, 0.05] },
    { finish: 'glow', pos: [wide / 2 - 0.6, 1.25, -1.8], size: [0.35, 0.3, 0.35] },
  ]
  if (id === 'sea') v.push({ finish: 'glass', pos: [0, 1.5, 2.5], size: [wide, 3, 0.05] })
  else v.push({ finish: 'plaster', pos: [0, 2.6, 2.5], size: [wide, 0.8, 0.15] }, { finish: 'glass', pos: [0, 1.1, 2.5], size: [wide - 1.5, 2.2, 0.05] })
  if (id === 'loft') v.push({ finish: 'wood', pos: [wide / 2 - 1.6, 2.4, -1.2], size: [3, 0.12, 2.6] }, { finish: 'wood', pos: [0, 3.2, 0], size: [wide, 0.12, 0.25] }, { finish: 'wood', pos: [0, 3.2, -1.5], size: [wide, 0.12, 0.25] })
  if (id === 'garden') v.push({ finish: 'stone', pos: [wide / 2 - 0.9, 0.35, -1.6], size: [1.2, 0.7, 0.7] })
  return v
}

export const PLACES = [
  { n: 1, name: 'The harbour', x: 30, y: 62, text: 'Fishing boats at dawn; the best coffee is at the blue door.' },
  { n: 2, name: 'Cliff path', x: 58, y: 34, text: 'Forty minutes of wild thyme and sea views to the lighthouse.' },
  { n: 3, name: 'Old town', x: 44, y: 46, text: 'Whitewashed lanes, a Saturday market and three good bakeries.' },
  { n: 4, name: 'Hidden cove', x: 76, y: 58, text: 'Reachable on foot or by the hotel’s little boat.' },
  { n: 5, name: 'Kalla', x: 64, y: 44, text: 'Twelve rooms in a restored 1890s olive mill.' },
]

export const AMENITIES = [
  ['Cliff pool', 'Saltwater, heated, open 7am–9pm.'],
  ['Kitchen', 'Breakfast from the garden; dinner on the terrace.'],
  ['Spa room', 'One treatment room, booked by the hour.'],
  ['Boat', 'Morning trips to the cove, weather allowing.'],
  ['Library', 'Books left by guests since 1994 (or so the story goes).'],
  ['No TVs', 'On purpose. Ask for a radio instead.'],
]
