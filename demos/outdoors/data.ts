// Altvik — a fictional outdoor equipment company. All specifications are invented.
export type TimeId = 'dawn' | 'climb' | 'camp' | 'night'
export const TIMES: Record<TimeId, { sun: [number, number, number]; sky: string; fog: string; light: string; intensity: number; ambient: number; label: string; text: string }> = {
  dawn: { sun: [-20, 4, -10], sky: '#f3b99a', fog: '#e8b9a4', light: '#ffc49a', intensity: 2.4, ambient: 0.95, label: '05:42 · Dawn', text: 'Frost on the fly, coffee on the stove, and the ridge still in shadow.' },
  climb: { sun: [10, 30, 10], sky: '#9fc3dc', fog: '#c8dbe6', light: '#ffffff', intensity: 2.6, ambient: 0.8, label: '11:10 · The climb', text: 'Packed down to the size of a water bottle, the Fjell 2 disappears into your bag.' },
  camp: { sun: [25, 6, 12], sky: '#f0a060', fog: '#e3a77c', light: '#ffb070', intensity: 2.4, ambient: 0.85, label: '19:25 · Camp', text: 'Pitched in four minutes, fly-first, with one person and cold hands.' },
  night: { sun: [-10, 20, -20], sky: '#0e1626', fog: '#111a2c', light: '#9fb6ff', intensity: 0.5, ambient: 0.25, label: '23:58 · Night', text: 'Two vents, two doors, no condensation dripping on your face.' },
}

export type Hotspot = { id: string; name: string; text: string; pos: [number, number, number] }
export const HOTSPOTS: Hotspot[] = [
  { id: 'poles', name: 'DAC-style poles', text: 'Two crossing aluminium poles with a ridge spreader for steep walls.', pos: [0, 1.32, 0] },
  { id: 'vent', name: 'Storm vents', text: 'High vents on both ends pull moist air out, even when zipped shut.', pos: [1.35, 0.95, 0] },
  { id: 'door', name: 'Twin doors', text: 'One door and one vestibule per sleeper — no climbing over anyone.', pos: [0, 0.6, 1.15] },
  { id: 'fly', name: '20D silnylon fly', text: 'Silicone-coated on both sides; 3,000 mm hydrostatic head.', pos: [-1.1, 0.75, 0.6] },
]

export const COLORS = [
  { id: 'ember', name: 'Ember', fly: '#e0662c' },
  { id: 'moss', name: 'Moss', fly: '#5b7144' },
  { id: 'glacier', name: 'Glacier', fly: '#c9d3d6' },
]

export const TENTS = [
  { name: 'Fjell 1', weight: '0.98 kg', packed: '38 × 12 cm', people: '1', season: '3', price: '$389' },
  { name: 'Fjell 2', weight: '1.32 kg', packed: '42 × 14 cm', people: '2', season: '3', price: '$489' },
  { name: 'Fjell 2 XT', weight: '2.10 kg', packed: '46 × 17 cm', people: '2', season: '4', price: '$689' },
]
