// Watch components: their explode offset (watch-local units) and the short label shown on hover.

export type PartId =
  | 'crystal'
  | 'bezel'
  | 'hands'
  | 'dial'
  | 'case'
  | 'crown'
  | 'gears'
  | 'balance'
  | 'mainplate'
  | 'rotor'
  | 'caseback'
  | 'strap'

export type PartInfo = {
  id: PartId
  name: string
  detail: string
  /** Offset applied at full explode, in the watch's local space (+z faces the viewer). */
  explode: [number, number, number]
  /** Where the label anchor sits relative to the part's origin. */
  labelAt: [number, number, number]
  /** Callout direction in the exploded view. Parts alternate up/down so labels spread along the explode axis. */
  side: 'up' | 'down' | 'right' | 'none'
  /** Leader-line length in px (alternated so neighbouring labels don't collide). */
  lift: number
}

export const PARTS: Record<PartId, PartInfo> = {
  crystal: {
    id: 'crystal',
    name: 'Sapphire crystal',
    detail: 'Domed, with anti-reflective coating on both faces.',
    explode: [0, 0, 2.3],
    labelAt: [0, 0.95, 0.24],
    side: 'up',
    lift: 34,
  },
  bezel: {
    id: 'bezel',
    name: 'Fluted bezel',
    detail: 'Cut from a single block, each flute hand-polished.',
    explode: [0, 0, 1.75],
    labelAt: [0, -1.0, 0.16],
    side: 'down',
    lift: 34,
  },
  hands: {
    id: 'hands',
    name: 'Dauphine hands',
    detail: 'Diamond-cut and faceted to catch the light.',
    explode: [0, 0, 1.2],
    labelAt: [0, 0.62, 0.1],
    side: 'up',
    lift: 90,
  },
  dial: {
    id: 'dial',
    name: 'Sunburst dial',
    detail: 'Radial brushing beneath twelve applied indices.',
    explode: [0, 0, 0.7],
    labelAt: [0, -0.88, 0.04],
    side: 'down',
    lift: 90,
  },
  case: {
    id: 'case',
    name: '40 mm case',
    detail: 'Alternating brushed and mirror-polished surfaces.',
    explode: [0, 0, 0],
    labelAt: [0, 1.0, 0],
    side: 'up',
    lift: 34,
  },
  crown: {
    id: 'crown',
    name: 'Screw-down crown',
    detail: 'Winds and sets the time; seals the case to 100 m.',
    explode: [1.05, 0, 0],
    labelAt: [0.18, 0, -0.06],
    side: 'right',
    lift: 28,
  },
  mainplate: {
    id: 'mainplate',
    name: 'Calibre VT-01',
    detail: 'Bridges finished with Côtes de Genève striping.',
    explode: [0, 0, -0.75],
    labelAt: [0, -0.86, -0.09],
    side: 'down',
    lift: 34,
  },
  gears: {
    id: 'gears',
    name: 'Gear train',
    detail: 'Polished wheels carry energy to the escapement.',
    explode: [0, 0, -1.25],
    labelAt: [-0.38, 0.62, -0.15],
    side: 'up',
    lift: 90,
  },
  balance: {
    id: 'balance',
    name: 'Balance wheel',
    detail: 'Oscillates eight times a second — the heartbeat.',
    explode: [0.35, -0.15, -1.7],
    labelAt: [0.34, -0.5, -0.2],
    side: 'down',
    lift: 90,
  },
  rotor: {
    id: 'rotor',
    name: 'Winding rotor',
    detail: 'Turns with your wrist to wind a 72-hour mainspring.',
    explode: [0, 0, -2.2],
    labelAt: [0, 0.84, -0.25],
    side: 'up',
    lift: 34,
  },
  caseback: {
    id: 'caseback',
    name: 'Sapphire caseback',
    detail: 'Reveals the decorated movement within.',
    explode: [0, 0, -2.75],
    labelAt: [0, -0.96, -0.33],
    side: 'down',
    lift: 34,
  },
  strap: {
    id: 'strap',
    name: 'Strap',
    detail: 'Hand-stitched leather or a five-link bracelet.',
    explode: [0, 0, -0.45],
    labelAt: [0, 0, 0],
    side: 'none',
    lift: 0,
  },
}

export const PART_ORDER: PartId[] = [
  'crystal',
  'bezel',
  'hands',
  'dial',
  'case',
  'crown',
  'mainplate',
  'gears',
  'balance',
  'rotor',
  'caseback',
  'strap',
]
