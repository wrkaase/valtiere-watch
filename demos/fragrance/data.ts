// Solenne — a fictional perfume house. Three eaux de parfum.
export type ScentId = 'ambre' | 'rose' | 'vetiver'
export const SCENTS: {
  id: ScentId
  name: string
  line: string
  liquid: string
  glow: string
  bg: [string, string]
  notes: { top: string[]; heart: string[]; base: string[] }
  story: string
}[] = [
  {
    id: 'ambre',
    name: 'Ambre Nocturne',
    line: 'Warm resin at the end of a long evening.',
    liquid: '#c9822f',
    glow: '#ffb35c',
    bg: ['#1a0f0a', '#3a1f10'],
    notes: { top: ['Bergamot', 'Pink pepper'], heart: ['Labdanum', 'Orris'], base: ['Amber', 'Vanilla absolute', 'Benzoin'] },
    story: 'Built around a single tincture of labdanum, aged for eight months before blending.',
  },
  {
    id: 'rose',
    name: 'Rose Fumée',
    line: 'A rose held near a fire.',
    liquid: '#c45a6a',
    glow: '#ff8fa3',
    bg: ['#1a0b10', '#3d1622'],
    notes: { top: ['Saffron', 'Lychee'], heart: ['Turkish rose', 'Geranium'], base: ['Birch tar', 'Patchouli', 'Musk'] },
    story: 'Two roses — one fresh, one smoked over birch — layered so neither wins.',
  },
  {
    id: 'vetiver',
    name: 'Vétiver Pluie',
    line: 'Wet earth after a summer storm.',
    liquid: '#7c9a5b',
    glow: '#b9e08a',
    bg: ['#0b120c', '#17281a'],
    notes: { top: ['Grapefruit', 'Petitgrain'], heart: ['Vetiver', 'Clary sage'], base: ['Cedar', 'Oakmoss', 'Ambrette'] },
    story: 'Haitian vetiver, distilled twice, lifted with a green citrus accord.',
  },
]
export const LAYERS = ['top', 'heart', 'base'] as const
export type Layer = (typeof LAYERS)[number]
