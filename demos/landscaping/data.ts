import type { Feature } from './Yard'

// All figures are invented for this concept — illustrative only, not a quote.
export const FEATURES: { id: Feature; name: string; note: string; from: number }[] = [
  { id: 'patio', name: 'Stone patio', note: 'Dry-laid limestone pavers on a compacted base.', from: 6800 },
  { id: 'path', name: 'Stepping-stone path', note: 'Links the patio to the back gate.', from: 1400 },
  { id: 'beds', name: 'Planting beds', note: 'Native, drought-tolerant perennials in raised cedar beds.', from: 2600 },
  { id: 'trees', name: 'Shade trees', note: 'Three container-grown trees, staked and mulched.', from: 2100 },
  { id: 'water', name: 'Reflecting pool', note: 'Shallow, recirculating, safe for small children.', from: 4900 },
  { id: 'lights', name: 'Path lighting', note: 'Low-voltage LED, on a dusk timer.', from: 1700 },
]

export const SIZES = [
  { id: 'small', name: 'Under 1,500 sq ft', factor: 0.8 },
  { id: 'medium', name: '1,500–4,000 sq ft', factor: 1 },
  { id: 'large', name: 'Over 4,000 sq ft', factor: 1.45 },
] as const

export const PROJECTS = [
  { name: 'The courtyard on Elm', type: 'Courtyard', before: 'Cracked concrete, one dying oak', after: 'Limestone courtyard, four new trees, pollinator beds' },
  { name: 'Hillside terraces', type: 'Slope', before: 'Eroding bare slope', after: 'Three stone terraces with native grasses' },
  { name: 'Small-yard kitchen garden', type: 'Garden', before: 'Patchy lawn', after: 'Raised vegetable beds with drip irrigation' },
]

export const STEPS = [
  ['Walk the site', 'We measure, test the soil and listen to how you want to use the space.'],
  ['See it in 3D', 'You get a model of the yard to turn around and change before anything is dug.'],
  ['Build', 'One crew from groundwork to the last plant, usually two to four weeks.'],
  ['Grow in', 'Two seasonal visits in the first year are included.'],
] as const
