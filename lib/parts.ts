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
  /** Label side for the exploded-view callouts. */
  side: 'left' | 'right'
}

export const PARTS: Record<PartId, PartInfo> = {
  crystal: {
    id: 'crystal',
    name: 'Sapphire crystal',
    detail: 'Domed, with anti-reflective coating on both faces.',
    explode: [0, 0, 2.3],
    labelAt: [0.7, 0.6, 0.2],
    side: 'right',
  },
  bezel: {
    id: 'bezel',
    name: 'Fluted bezel',
    detail: 'Cut from a single block, each flute hand-polished.',
    explode: [0, 0, 1.75],
    labelAt: [-0.95, 0.4, 0.16],
    side: 'left',
  },
  hands: {
    id: 'hands',
    name: 'Dauphine hands',
    detail: 'Diamond-cut and faceted to catch the light.',
    explode: [0, 0, 1.2],
    labelAt: [0.3, 0.55, 0.09],
    side: 'right',
  },
  dial: {
    id: 'dial',
    name: 'Sunburst dial',
    detail: 'Radial brushing beneath twelve applied indices.',
    explode: [0, 0, 0.7],
    labelAt: [-0.7, -0.45, 0.04],
    side: 'left',
  },
  case: {
    id: 'case',
    name: '40 mm case',
    detail: 'Alternating brushed and mirror-polished surfaces.',
    explode: [0, 0, 0],
    labelAt: [0.95, -0.45, 0],
    side: 'right',
  },
  crown: {
    id: 'crown',
    name: 'Screw-down crown',
    detail: 'Winds and sets the time; seals the case to 100 m.',
    explode: [1.05, 0, 0],
    labelAt: [0.15, 0.15, 0],
    side: 'right',
  },
  mainplate: {
    id: 'mainplate',
    name: 'Calibre VT-01',
    detail: 'Bridges finished with Côtes de Genève striping.',
    explode: [0, 0, -0.75],
    labelAt: [-0.8, -0.35, -0.2],
    side: 'left',
  },
  gears: {
    id: 'gears',
    name: 'Gear train',
    detail: 'Polished wheels carry energy to the escapement.',
    explode: [0, 0, -1.25],
    labelAt: [0.45, 0.3, -0.12],
    side: 'right',
  },
  balance: {
    id: 'balance',
    name: 'Balance wheel',
    detail: 'Oscillates eight times a second — the heartbeat.',
    explode: [0.35, -0.15, -1.7],
    labelAt: [-0.3, -0.3, 0],
    side: 'left',
  },
  rotor: {
    id: 'rotor',
    name: 'Winding rotor',
    detail: 'Turns with your wrist to wind a 72-hour mainspring.',
    explode: [0, 0, -2.2],
    labelAt: [0.55, -0.4, 0],
    side: 'right',
  },
  caseback: {
    id: 'caseback',
    name: 'Sapphire caseback',
    detail: 'Reveals the decorated movement within.',
    explode: [0, 0, -2.75],
    labelAt: [-0.7, 0.45, 0],
    side: 'left',
  },
  strap: {
    id: 'strap',
    name: 'Strap',
    detail: 'Hand-stitched leather or a five-link bracelet.',
    explode: [0, 0, -0.45],
    labelAt: [0.45, 1.75, -0.6],
    side: 'right',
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
