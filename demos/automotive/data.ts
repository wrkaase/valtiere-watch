// Halden Strata — a fictional electric grand tourer. All figures are invented for this concept.
export type PaintId = 'graphite' | 'glacier' | 'signal' | 'fjord' | 'moss'
export type WheelId = 'aero' | 'forged'
export type ViewId = 'hero' | 'design' | 'front' | 'rear' | 'config' | 'interior'

export const PAINTS: { id: PaintId; name: string; hex: string; metal: number; rough: number }[] = [
  { id: 'graphite', name: 'Graphite Satin', hex: '#3b3d42', metal: 0.55, rough: 0.38 },
  { id: 'glacier', name: 'Glacier White', hex: '#e9e8e3', metal: 0.2, rough: 0.3 },
  { id: 'signal', name: 'Signal Orange', hex: '#e2531d', metal: 0.45, rough: 0.28 },
  { id: 'fjord', name: 'Deep Fjord', hex: '#1d3a50', metal: 0.7, rough: 0.3 },
  { id: 'moss', name: 'Moss Green', hex: '#4a5a3d', metal: 0.5, rough: 0.34 },
]

export const WHEELS: { id: WheelId; name: string; note: string }[] = [
  { id: 'aero', name: '21″ Aero', note: 'Closed covers for range' },
  { id: 'forged', name: '22″ Forged', note: 'Five-spoke, diamond-cut' },
]

export const INTERIORS = [
  { id: 'stone', name: 'Stone wool & walnut', seat: '#bdb6aa', trim: '#5a3f2a' },
  { id: 'carbon', name: 'Carbon & charcoal', seat: '#2b2c2f', trim: '#151618' },
  { id: 'saddle', name: 'Saddle leather & ash', seat: '#8a5a36', trim: '#cdbfa6' },
] as const
export type InteriorId = (typeof INTERIORS)[number]['id']

export const SPECS = [
  { k: '0–100 km/h', v: '3.4', u: 's' },
  { k: 'Range (concept target)', v: '640', u: 'km' },
  { k: 'Peak output', v: '580', u: 'kW' },
  { k: '10–80% charge', v: '18', u: 'min' },
]
