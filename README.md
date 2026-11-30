# Valtière — Engineered for Time

A cinematic, fully interactive 3D concept site for a fictional luxury watch maison. The watch is built procedurally in Three.js, so there are no model files to download. Every part is real geometry: case, fluted bezel, sapphire crystal, sunburst dial, hands that keep live time, crown, gear train, balance wheel, rotor, mainplate and strap.

**Stack:** Next.js 15 (App Router), TypeScript, React Three Fiber and Drei, GSAP with ScrollTrigger, Tailwind CSS v4.

## Run locally

```bash
npm install
npm run dev        # http://localhost:3000
npm run typecheck
npm run build && npm start
```

Requires Node 20 or newer.

## Deploy to Vercel

1. Push this folder to a GitHub repository.
2. In Vercel, choose **Add New → Project** and import the repository. Vercel detects Next.js automatically and needs no settings or environment variables.
3. Click **Deploy**.

## How it works

| Piece | File |
| --- | --- |
| Procedural watch, explode offsets, hover highlights, finish changes | `components/three/Watch.tsx` |
| Geometry helpers and canvas textures (sunburst dial, Côtes de Genève, leather) | `components/three/geometry.ts` |
| Materials and the colors each finish moves toward | `components/three/materials.ts` |
| Scroll → camera and watch choreography, idle spin, cursor parallax, drag | `components/three/Rig.tsx`, `lib/choreography.ts` |
| Canvas, studio lighting (no HDR download), particles, pointer input | `components/three/Scene.tsx` |
| Part names and descriptions, explode distances | `lib/parts.ts` |
| Finishes, straps and specs | `lib/variants.ts` |
| Page sections | `components/sections/*` |

**Scroll choreography.** Each section carries a `data-scene` key. `lib/choreography.ts` lists "stops" for each key: watch position, rotation, scale, explode amount, camera distance and so on, with separate values for mobile. As you scroll, the rig eases between stops and damps toward them every frame, so scrolling plays like a camera move. To change a shot, edit a stop.

**Exploded view.** The Movement section is four screens tall. Its stops take `explode` from 0 to 1 and back to 0. Each part slides along its own offset in `lib/parts.ts`, staggered so the crystal leaves first and the caseback last. Callout labels fade in when the watch is fully exploded. Hovering any part highlights it in gold and shows a tooltip.

**Accessibility and performance.**
- `prefers-reduced-motion` turns off idle spin, parallax, particle drift and the finish-change spin, and snaps scroll transitions.
- Rendering resolution adapts to frame rate through `PerformanceMonitor` and `AdaptiveDpr`.
- If WebGL isn't available, a static gradient replaces the scene and the page still works.
- All text is real HTML on top of the canvas.

## CI

`.github/workflows/ci.yml` runs on every push: install, typecheck, production build, then a headless Chromium smoke test (`scripts/screens.mjs`). The smoke test fails on any page error and saves screenshots of each section on desktop and mobile.

---

Valtière, Orbis and Calibre VT-01 are invented names. This is a concept website, not a real product.
