import type { Volume } from '@/kit/arch/Building'

// Harrow & Pine — a fictional custom home builder. Plans, sizes and timelines are invented.
export type PlanId = 'ranch' | 'courtyard' | 'twostory'
export const PLANS: { id: PlanId; name: string; beds: number; baths: number; sqft: number; blurb: string }[] = [
  { id: 'ranch', name: 'The Ridge', beds: 3, baths: 2, sqft: 2150, blurb: 'Single-storey, one long roofline, every room opening to the back porch.' },
  { id: 'courtyard', name: 'The Court', beds: 4, baths: 3, sqft: 2900, blurb: 'Two wings around a shaded courtyard — quiet bedrooms, open living.' },
  { id: 'twostory', name: 'The Loft', beds: 4, baths: 3.5, sqft: 3300, blurb: 'Two storeys on a compact lot, with a double-height living room.' },
]

export const FINISHES = [
  { id: 'cedar', name: 'Cedar', color: '#a77b55', rough: 0.7 },
  { id: 'limestone', name: 'Limestone', color: '#d8ccb4', rough: 0.9 },
  { id: 'charred', name: 'Charred timber', color: '#2f2b28', rough: 0.8 },
  { id: 'brick', name: 'White brick', color: '#ebe6dd', rough: 0.95 },
] as const
export type FinishId = (typeof FINISHES)[number]['id']

export const STAGES = [
  { at: 0.1, name: 'Foundation', text: 'Engineered slab, poured after soil testing and city sign-off.', weeks: '3 weeks' },
  { at: 0.4, name: 'Framing', text: 'Walls and floors go up; you walk the frame with us before anything is closed in.', weeks: '6 weeks' },
  { at: 0.7, name: 'Roof & windows', text: 'The house is dried in — standing-seam roof and triple-pane windows.', weeks: '4 weeks' },
  { at: 1, name: 'Finishes', text: 'Cladding, interiors and landscaping. Final walkthrough and keys.', weeks: '10 weeks' },
]

const slab = (w: number, d: number, x = 0, z = 0): Volume => ({ finish: 'concrete', pos: [x, 0.1, z], size: [w, 0.2, d] })
const wing = (x: number, z: number, w: number, d: number, h = 3, y = 0, level = 0): Volume[] => [
  { level, finish: 'feature', pos: [x, y + 0.2 + h / 2, z], size: [w, h, d] },
  { level, finish: 'roof', pos: [x, y + 0.2 + h + 0.15, z], size: [w + 0.4, 0.3, d + 0.4] },
]

export function planVolumes(id: PlanId): Volume[] {
  const v: Volume[] = []
  if (id === 'ranch') {
    v.push(slab(14, 6), ...wing(0, 0, 13, 5))
    v.push({ finish: 'glass', pos: [-2, 1.6, 2.53], size: [5, 2.4, 0.05] }, { finish: 'glass', pos: [4, 1.6, 2.53], size: [1.6, 1.6, 0.05] })
    v.push({ finish: 'deck', pos: [-2, 0.15, 4], size: [7, 0.1, 2.4] })
  } else if (id === 'courtyard') {
    v.push(slab(13, 4.6, 0, -3), slab(4.6, 6, -4.2, 2.3), ...wing(0, -3, 12.4, 4.2), ...wing(-4.2, 2.1, 4.2, 6.2, 2.8))
    v.push({ finish: 'glass', pos: [2, 1.6, -0.87], size: [6, 2.4, 0.05] }, { finish: 'glass', pos: [-2.07, 1.5, 2.2], size: [0.05, 2.2, 4] })
    v.push({ finish: 'stone', pos: [2.2, 0.12, 2.6], size: [6, 0.05, 5] }, { finish: 'water', pos: [3.2, 0.18, 3.2], size: [2.2, 0.08, 1.2] })
  } else {
    v.push(slab(9, 7), ...wing(0, 0, 8.6, 6.6, 3), ...wing(1, -0.4, 6.4, 5.6, 2.8, 3.4, 1))
    v.push({ finish: 'glass', pos: [-1.6, 1.7, 3.33], size: [3.6, 2.6, 0.05] }, { level: 1, finish: 'glass', pos: [1.6, 5, 2.43], size: [3, 1.8, 0.05] })
    v.push({ finish: 'deck', pos: [0, 0.15, 4.4], size: [8, 0.1, 2] })
  }
  v.push({ finish: 'glow', pos: [0, 0.45, id === 'courtyard' ? -0.6 : id === 'ranch' ? 2.8 : 3.6], size: [0.25, 0.25, 0.25] })
  return v
}
