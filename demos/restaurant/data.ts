// Brasa & Sal — a fictional wood-fired restaurant. Menu and prices are invented.
export type Dish = { name: string; desc: string; price: number; tags: ('V' | 'GF' | 'S')[] }
export const MENU: Record<string, Dish[]> = {
  'Small plates': [
    { name: 'Ember bread', desc: 'Sourdough baked in the hearth, cultured butter, smoked salt', price: 9, tags: ['V'] },
    { name: 'Charred leeks', desc: 'Romesco, toasted hazelnut, sherry vinegar', price: 14, tags: ['V', 'GF'] },
    { name: 'Clams a la brasa', desc: 'Fino, garlic, parsley oil, grilled lemon', price: 19, tags: ['GF', 'S'] },
    { name: 'Beef tartare', desc: 'Hand-cut, ash-roasted shallot, egg yolk, crisp potato', price: 18, tags: ['GF'] },
  ],
  'From the fire': [
    { name: 'Whole turbot', desc: 'Grilled over oak, brown butter, capers (for two)', price: 78, tags: ['GF', 'S'] },
    { name: 'Dry-aged ribeye', desc: '45 days, bone marrow, charred onion', price: 64, tags: ['GF'] },
    { name: 'Half chicken', desc: 'Brined, smoked paprika, salsa verde', price: 32, tags: ['GF'] },
    { name: 'Coal-roasted squash', desc: 'Miso, brown butter, sage, pepitas', price: 26, tags: ['V', 'GF'] },
  ],
  Sweets: [
    { name: 'Burnt basque cheesecake', desc: 'Sherry-poached figs', price: 13, tags: ['V'] },
    { name: 'Smoked chocolate', desc: 'Olive oil, sea salt, toasted bread', price: 12, tags: ['V'] },
    { name: 'Grilled peach', desc: 'Honey, thyme, crème fraîche', price: 11, tags: ['V', 'GF'] },
  ],
}
export const TIMES = ['17:30', '18:00', '18:30', '19:00', '19:30', '20:00', '20:30', '21:00', '21:30']
/** Deterministic, fake availability so the demo behaves the same for everyone. */
export function available(dayIndex: number, slot: number, party: number) {
  const h = (dayIndex * 31 + slot * 17 + party * 7) % 11
  return h > (party > 4 ? 5 : 2)
}
