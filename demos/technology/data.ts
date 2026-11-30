// VOLL One — a fictional smart speaker. All specifications are invented.
export type PartId = 'grille' | 'tweeter' | 'woofer' | 'board' | 'battery' | 'base'
export const PARTS: { id: PartId; name: string; text: string; lift: number }[] = [
  { id: 'grille', name: 'Knit acoustic grille', text: 'Recycled polyester, acoustically transparent above 40 Hz.', lift: 3.1 },
  { id: 'tweeter', name: '19 mm silk-dome tweeter', text: 'Up-firing, with a waveguide that spreads highs 360°.', lift: 2.3 },
  { id: 'woofer', name: '4″ long-throw woofer', text: '12 mm excursion for bass you feel at low volume.', lift: 1.2 },
  { id: 'board', name: 'Audio board', text: 'Dual-core DSP with room-tuning microphones.', lift: 0.2 },
  { id: 'battery', name: '7,800 mAh battery', text: 'Up to 18 hours away from the wall.', lift: -0.9 },
  { id: 'base', name: 'Aluminium base', text: 'Machined from one billet; doubles as a heatsink.', lift: -1.9 },
]
export const SPEC_TABS = {
  Audio: [
    ['Drivers', '1 × 4″ woofer, 1 × 19 mm tweeter'],
    ['Frequency response', '45 Hz – 20 kHz'],
    ['Room tuning', 'Automatic, 6 far-field microphones'],
  ],
  Connectivity: [
    ['Wireless', 'Wi-Fi 6, Bluetooth 5.4'],
    ['Multi-room', 'Up to 32 speakers'],
    ['Ports', 'USB-C (power + line-in)'],
  ],
  Battery: [
    ['Capacity', '7,800 mAh'],
    ['Playtime', 'Up to 18 h at 50% volume'],
    ['Charging', '0–80% in 75 min'],
  ],
} as const
export const FINISHES = [
  { id: 'chalk', name: 'Chalk', knit: '#e7e5df', metal: '#c9ccd1' },
  { id: 'graphite', name: 'Graphite', knit: '#2b2d31', metal: '#55595f' },
  { id: 'cobalt', name: 'Cobalt', knit: '#2f4bd8', metal: '#9aa6c9' },
]
