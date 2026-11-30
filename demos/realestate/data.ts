import type { Volume } from '@/kit/arch/Building'

// "The Overlook" — a fictional listing by the fictional agency Linden & Vale.

export type ShotId = 'aerial' | 'approach' | 'pool' | 'greatroom' | 'primary' | 'plan0' | 'plan1'
export type Shot = { pos: [number, number, number]; look: [number, number, number] }

export const SHOTS: Record<ShotId, Shot> = {
  aerial: { pos: [30, 20, 32], look: [0, 1.5, 0] },
  approach: { pos: [-30, 4.5, 20], look: [-2, 3, 0] },
  pool: { pos: [-17, 1.8, 18], look: [-1, 2.4, 2] },
  greatroom: { pos: [-11, 2.2, 11], look: [-4, 1.8, 0] },
  primary: { pos: [-3, 6.5, 15], look: [-1, 5, -1] },
  plan0: { pos: [0.5, 40, 12], look: [0, 0, 0] },
  plan1: { pos: [0.5, 40, 12], look: [0, 3.5, 0] },
}

export const VIEWS: { id: ShotId; name: string; caption: string }[] = [
  { id: 'approach', name: 'Approach', caption: 'A stone podium set into the ridge, the upper floor floating above it.' },
  { id: 'pool', name: 'Pool terrace', caption: 'A 12-metre edge pool facing west, level with the great room.' },
  { id: 'greatroom', name: 'Great room', caption: 'Floor-to-ceiling glass on three sides; the kitchen sits behind a stone wall.' },
  { id: 'primary', name: 'Primary suite', caption: 'The cantilevered upper floor, with a ribbon window across its full length.' },
  { id: 'aerial', name: 'Aerial', caption: 'Four acres of hill country, with the drive approaching from the east.' },
]

export type Room = { id: string; level: 0 | 1; name: string; area: string; note: string; plan: [number, number, number, number] } // plan rect x,y,w,h in plan units

export const ROOMS: Room[] = [
  { id: 'living', level: 0, name: 'Great room', area: '68 m²', note: 'Double-aspect living space opening fully onto the pool terrace.', plan: [6, 30, 26, 32] },
  { id: 'kitchen', level: 0, name: 'Kitchen', area: '24 m²', note: 'Stone island and a scullery behind the feature wall.', plan: [33, 30, 20, 16] },
  { id: 'dining', level: 0, name: 'Dining', area: '22 m²', note: 'Seats twelve; sliding glass to the terrace.', plan: [33, 46, 20, 16] },
  { id: 'guest', level: 0, name: 'Guest suite', area: '31 m²', note: 'Self-contained, with its own entrance and garden.', plan: [-14, 30, 19, 32] },
  { id: 'garage', level: 0, name: 'Garage', area: '38 m²', note: 'Two cars plus a workshop; EV charging.', plan: [54, 30, 20, 32] },
  { id: 'primary', level: 1, name: 'Primary suite', area: '46 m²', note: 'Bedroom, dressing room and stone bathroom facing the sunset.', plan: [10, 34, 20, 26] },
  { id: 'bed2', level: 1, name: 'Bedroom two', area: '28 m²', note: 'En-suite, with a window seat in the ribbon glazing.', plan: [30, 34, 20, 26] },
  { id: 'study', level: 1, name: 'Study', area: '19 m²', note: 'Quiet room at the end of the cantilever.', plan: [50, 34, 16, 26] },
]

export const FACTS = [
  ['Bedrooms', '4'],
  ['Bathrooms', '5'],
  ['Interior', '640 m²'],
  ['Land', '1.7 ha'],
]

// Ground level (0) and upper level (1). Units are metres; the house faces +Z (west, the view).
export const HOUSE: Volume[] = [
  // terrain plinth and decks
  { finish: 'deck', pos: [-2, 0.03, 7.5], size: [22, 0.06, 7] },
  { id: 'pool', finish: 'water', pos: [-4, 0.08, 8.2], size: [12, 0.1, 3.4] },
  { finish: 'stone', pos: [0, 1.6, -4.6], size: [24, 3.2, 1] },
  // ground floor
  { id: 'guest', level: 0, finish: 'plaster', pos: [-11.8, 1.6, -1], size: [4.6, 3.2, 7.2] },
  { level: 0, finish: 'glass', pos: [-2.2, 1.6, 0], size: [14.4, 3, 8] },
  { id: 'living', level: 0, finish: 'wood', pos: [-5.6, 0.12, 0.4], size: [6.6, 0.1, 6.8] },
  { id: 'kitchen', level: 0, finish: 'wood', pos: [1.6, 0.12, -1.8], size: [5, 0.1, 3.6] },
  { id: 'dining', level: 0, finish: 'wood', pos: [1.6, 0.12, 2], size: [5, 0.1, 3.4] },
  { level: 0, finish: 'stone', pos: [1.6, 1.6, -0.05], size: [5, 3, 0.35] },
  { level: 0, finish: 'glow', pos: [-2.2, 3.02, 0], size: [13.6, 0.04, 7.2] },
  { id: 'garage', level: 0, finish: 'stone', pos: [8, 1.6, -1], size: [5.2, 3.2, 7.2] },
  { level: 0, finish: 'concrete', pos: [-1.5, 3.35, -0.2], size: [24, 0.3, 10] },
  // upper floor (cantilever)
  { id: 'primary', level: 1, finish: 'plaster', pos: [-2.4, 5, -1.4], size: [5, 2.9, 6.6] },
  { id: 'bed2', level: 1, finish: 'plaster', pos: [2.6, 5, -1.4], size: [5, 2.9, 6.6] },
  { id: 'study', level: 1, finish: 'plaster', pos: [6.6, 5, -1.4], size: [3, 2.9, 6.6] },
  { level: 1, finish: 'glass', pos: [2.1, 5.05, 1.95], size: [13.4, 2, 0.12] },
  { level: 1, finish: 'glow', pos: [2.1, 5.05, 1.85], size: [13, 1.8, 0.04] },
  { level: 1, finish: 'roof', pos: [2.1, 6.6, -1.2], size: [15, 0.3, 7.6] },
]
