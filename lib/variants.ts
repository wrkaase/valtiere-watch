// Finishes for the fictional Valtière Orbis. Colors are linear-ish sRGB hex values for three.js materials.

export type VariantId = 'acier' | 'nuit' | 'heritage'
export type StrapId = 'leather' | 'bracelet'

export type Variant = {
  id: VariantId
  name: string
  subtitle: string
  case: { color: string; roughness: number; metalness: number }
  dial: { base: string; sunburst: string; print: string; accent: string }
  hands: string
  leather: string
  swatch: string
}

export const VARIANTS: Variant[] = [
  {
    id: 'acier',
    name: 'Orbis Acier',
    subtitle: 'Brushed steel · Silver sunburst dial',
    case: { color: '#c9cdd2', roughness: 0.28, metalness: 1 },
    dial: { base: '#cfd2d6', sunburst: '#f4f5f7', print: '#16181b', accent: '#9c7a45' },
    hands: '#2b2e33',
    leather: '#141416',
    swatch: 'linear-gradient(135deg,#eef0f2,#9aa0a6)',
  },
  {
    id: 'nuit',
    name: 'Orbis Nuit',
    subtitle: 'Gunmetal titanium · Black lacquer dial',
    case: { color: '#4a4e55', roughness: 0.34, metalness: 1 },
    dial: { base: '#0c0d0f', sunburst: '#2c2f35', print: '#d9dce0', accent: '#c8a46b' },
    hands: '#e6e8eb',
    leather: '#0d0d0e',
    swatch: 'linear-gradient(135deg,#5a5f66,#15171a)',
  },
  {
    id: 'heritage',
    name: 'Orbis Héritage',
    subtitle: '18k warm gold · Ivory grand-feu dial',
    case: { color: '#d4b077', roughness: 0.22, metalness: 1 },
    dial: { base: '#ece4d3', sunburst: '#faf6ee', print: '#3b2a18', accent: '#a5793f' },
    hands: '#6b4a24',
    leather: '#4a2d1b',
    swatch: 'linear-gradient(135deg,#f1d9a8,#9c7440)',
  },
]

export const STRAPS: { id: StrapId; name: string }[] = [
  { id: 'leather', name: 'Hand-stitched leather' },
  { id: 'bracelet', name: 'Five-link bracelet' },
]

export const variantById = (id: VariantId) => VARIANTS.find((v) => v.id === id) ?? VARIANTS[0]

export const SPECS: Record<VariantId, { label: string; value: string }[]> = {
  acier: [
    { label: 'Case', value: '40 mm · 316L steel' },
    { label: 'Thickness', value: '11.2 mm' },
    { label: 'Movement', value: 'Calibre VT-01, automatic' },
    { label: 'Power reserve', value: '72 hours' },
    { label: 'Frequency', value: '28,800 vph · 4 Hz' },
    { label: 'Water resistance', value: '100 m' },
    { label: 'Crystal', value: 'Domed sapphire, AR-coated' },
    { label: 'Strap', value: 'Leather or steel bracelet' },
  ],
  nuit: [
    { label: 'Case', value: '40 mm · Grade 5 titanium' },
    { label: 'Thickness', value: '11.2 mm' },
    { label: 'Movement', value: 'Calibre VT-01, automatic' },
    { label: 'Power reserve', value: '72 hours' },
    { label: 'Frequency', value: '28,800 vph · 4 Hz' },
    { label: 'Water resistance', value: '100 m' },
    { label: 'Crystal', value: 'Domed sapphire, AR-coated' },
    { label: 'Strap', value: 'Leather or titanium bracelet' },
  ],
  heritage: [
    { label: 'Case', value: '40 mm · 18k warm gold' },
    { label: 'Thickness', value: '10.8 mm' },
    { label: 'Movement', value: 'Calibre VT-01, automatic' },
    { label: 'Power reserve', value: '72 hours' },
    { label: 'Frequency', value: '28,800 vph · 4 Hz' },
    { label: 'Water resistance', value: '50 m' },
    { label: 'Crystal', value: 'Domed sapphire, AR-coated' },
    { label: 'Strap', value: 'Alligator-grain leather' },
  ],
}
