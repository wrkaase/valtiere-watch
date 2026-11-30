import type { Volume } from '@/kit/arch/Building'

// Atelier Varde — a fictional architecture and interiors practice.

export type Shot = { pos: [number, number, number]; look: [number, number, number] }
export const SHOTS: Record<string, Shot> = {
  overview: { pos: [26, 24, 26], look: [0, 0, 0] },
  threshold: { pos: [20, 3, 14], look: [6, 1.4, 0] },
  courtyard: { pos: [6, 20, 18], look: [1, 0, 0] },
  living: { pos: [-14, 3.2, 15], look: [-5, 1.4, -1] },
  light: { pos: [4, 14, 8], look: [-1.5, 2, -4] },
  material: { pos: [-2, 4.5, 16], look: [-6.5, 1.4, -2] },
}

export const CHAPTERS = [
  { id: 'threshold', n: 'I', title: 'Threshold', text: 'You enter through a low, dark passage. The ceiling lifts only once you can see the water.' },
  { id: 'courtyard', n: 'II', title: 'Courtyard', text: 'Every room opens to one shared void. The house is arranged around what it leaves empty.' },
  { id: 'living', n: 'III', title: 'Living', text: 'A single long room under a timber roof, glazed toward the lake and closed toward the road.' },
  { id: 'light', n: 'IV', title: 'Light well', text: 'A tall, narrow shaft drops daylight onto the stair at noon and onto the dining table at dusk.' },
]

export const MATERIALS = [
  { id: 'oak', name: 'White oak', note: 'Oiled, quarter-sawn', color: '#c9a27a', rough: 0.7, metal: 0 },
  { id: 'travertine', name: 'Travertine', note: 'Honed, unfilled', color: '#d8cdb8', rough: 0.9, metal: 0 },
  { id: 'lime', name: 'Lime plaster', note: 'Hand-trowelled', color: '#ece6db', rough: 0.95, metal: 0 },
  { id: 'steel', name: 'Blackened steel', note: 'Waxed, hot-rolled', color: '#2f3032', rough: 0.45, metal: 0.8 },
  { id: 'clay', name: 'Clay brick', note: 'Long-format, lime-pointed', color: '#a85a3c', rough: 0.9, metal: 0 },
] as const
export type MaterialId = (typeof MATERIALS)[number]['id']

// Projects in the practice's (fictional) portfolio. Each has a massing used for its line drawing.
export type Project = { id: string; name: string; place: string; type: 'Residential' | 'Cultural' | 'Interior'; year: string; boxes: [number, number, number, number, number, number][] }
export const PROJECTS: Project[] = [
  { id: 'lake', name: 'Lake House', place: 'Inland lakes', type: 'Residential', year: '2025', boxes: [[0, 0, 0, 6, 2, 3], [0, 2, 0, 3, 1.4, 3], [4, 0, 3, 2, 3, 2]] },
  { id: 'kiln', name: 'Kiln Studios', place: 'Harbour district', type: 'Cultural', year: '2024', boxes: [[0, 0, 0, 8, 3, 3], [2, 3, 0, 4, 2, 3], [0, 0, 3, 2, 1.5, 2]] },
  { id: 'bath', name: 'Stone Bathhouse', place: 'Mountain valley', type: 'Cultural', year: '2023', boxes: [[0, 0, 0, 4, 1.2, 4], [1, 1.2, 1, 2, 2.6, 2]] },
  { id: 'flat', name: 'Courtyard Flat', place: 'Old town', type: 'Interior', year: '2025', boxes: [[0, 0, 0, 5, 3, 1], [0, 0, 1, 1, 3, 3], [4, 0, 1, 1, 3, 3]] },
  { id: 'tower', name: 'Timber Tower', place: 'Riverside', type: 'Residential', year: '2026', boxes: [[0, 0, 0, 3, 7, 3], [3, 0, 0, 2, 2, 3]] },
  { id: 'gallery', name: 'Long Gallery', place: 'Forest edge', type: 'Interior', year: '2022', boxes: [[0, 0, 0, 9, 1.6, 1.6]] },
]

// The house used for the spatial story: a courtyard plan on a lake edge.
export const HOUSE: Volume[] = [
  { finish: 'concrete', pos: [0, -0.15, 0], size: [26, 0.3, 18] },
  { finish: 'water', pos: [0, -0.1, 11], size: [30, 0.1, 6] },
  // entry passage (dark, low)
  { finish: 'dark', pos: [8, 1.1, 0], size: [4, 2.2, 3] },
  // east wing
  { finish: 'plaster', pos: [8, 1.6, -5.5], size: [6, 3.2, 6] },
  // north wall wing
  { finish: 'plaster', pos: [0, 1.6, -7], size: [14, 3.2, 3] },
  // living (long room, timber roof) — west
  { finish: 'glass', pos: [-5.5, 1.5, 0.5], size: [7, 3, 9] },
  { finish: 'wood', pos: [-5.5, 3.2, 0.5], size: [7.6, 0.35, 9.6] },
  { finish: 'feature', pos: [-5.5, 1.5, -4], size: [7, 3, 0.4] },
  { finish: 'feature', pos: [-9.2, 1.5, 0.5], size: [0.4, 3, 9] },
  // light well tower
  { finish: 'plaster', pos: [-1.5, 3.2, -4.2], size: [2.4, 6.4, 2.4] },
  // courtyard: void (deck only)
  { finish: 'deck', pos: [2, 0.02, 0], size: [8, 0.04, 7] },
  { finish: 'plaster', pos: [5.6, 1.6, 4.5], size: [2.8, 3.2, 3] },
]
