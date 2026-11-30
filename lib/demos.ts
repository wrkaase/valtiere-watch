// Registry of concept demos in this app. `path` is the route; on its own subdomain
// (<path>.northstarwebstudio.com) the middleware serves the same route at "/".
export type DemoEntry = { path: string; brand: string; industry: string; ready: boolean }

export const DEMOS: DemoEntry[] = [
  { path: 'watches', brand: 'Valtière', industry: 'Luxury watchmaking', ready: true },
  { path: 'automotive', brand: 'Halden', industry: 'Electric grand tourer', ready: true },
  { path: 'realestate', brand: 'Linden & Vale', industry: 'Luxury real estate', ready: true },
  { path: 'architecture', brand: 'Atelier Varde', industry: 'Architecture & interiors', ready: true },
  { path: 'fragrance', brand: 'Solenne', industry: 'Fragrance', ready: true },
  { path: 'outdoors', brand: 'Altvik', industry: 'Outdoor equipment', ready: true },
  { path: 'restaurant', brand: 'Brasa & Sal', industry: 'Restaurant', ready: true },
  { path: 'fashion', brand: 'OSTRA', industry: 'Fashion', ready: true },
  { path: 'technology', brand: 'VOLL', industry: 'Consumer technology', ready: true },
  { path: 'hotel', brand: 'Kalla', industry: 'Boutique hotel', ready: true },
  { path: 'landscaping', brand: 'Fernway', industry: 'Landscaping', ready: true },
  { path: 'homebuilder', brand: 'Harrow & Pine', industry: 'Custom home builder', ready: true },
  { path: 'apex', brand: 'Apex Auto Detailing', industry: 'Auto detailing', ready: true },
  { path: 'ember', brand: 'Ember Coffee Co.', industry: 'Café', ready: true },
]

export const DEMO_PATHS = DEMOS.map((d) => d.path)
