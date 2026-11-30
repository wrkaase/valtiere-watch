import * as THREE from 'three'

/* Procedural geometry and textures for the watch. Units: case radius ≈ 1. +Z faces the viewer. */

/** Lathe a 2D profile (x = radius, y = height) around the Z axis. */
export function latheZ(profile: [number, number][], segments = 128) {
  const g = new THREE.LatheGeometry(
    profile.map(([r, h]) => new THREE.Vector2(r, h)),
    segments,
  )
  g.rotateX(Math.PI / 2)
  g.computeVertexNormals()
  return g
}

/** A toothed gear with spoke windows, extruded along Z. */
export function gearGeometry(teeth: number, rOuter: number, depth = 0.03, spokes = 5) {
  const shape = new THREE.Shape()
  const toothH = Math.min(0.045, rOuter * 0.14)
  const rRoot = rOuter - toothH
  const step = (Math.PI * 2) / teeth
  for (let i = 0; i < teeth; i++) {
    const a = i * step
    const pts: [number, number][] = [
      [rRoot, a],
      [rOuter, a + step * 0.18],
      [rOuter, a + step * 0.46],
      [rRoot, a + step * 0.64],
    ]
    pts.forEach(([r, ang], j) => {
      const x = Math.cos(ang) * r
      const y = Math.sin(ang) * r
      if (i === 0 && j === 0) shape.moveTo(x, y)
      else shape.lineTo(x, y)
    })
  }
  shape.closePath()

  const hub = new THREE.Path()
  hub.absarc(0, 0, rOuter * 0.09, 0, Math.PI * 2, true)
  shape.holes.push(hub)

  if (rOuter > 0.16) {
    const rIn = rOuter * 0.28
    const rOut = rRoot * 0.78
    for (let s = 0; s < spokes; s++) {
      const a0 = (s / spokes) * Math.PI * 2 + 0.14
      const a1 = ((s + 1) / spokes) * Math.PI * 2 - 0.14
      const w = new THREE.Path()
      w.absarc(0, 0, rOut, a0, a1, false)
      w.absarc(0, 0, rIn, a1, a0, true)
      w.closePath()
      shape.holes.push(w)
    }
  }

  const g = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.004,
    bevelSize: 0.004,
    bevelSegments: 1,
    curveSegments: 6,
  })
  g.translate(0, 0, -depth / 2)
  return g
}

/** Ring sector (used for the winding rotor). */
export function sectorGeometry(rIn: number, rOut: number, a0: number, a1: number, depth: number) {
  const s = new THREE.Shape()
  s.absarc(0, 0, rOut, a0, a1, false)
  s.absarc(0, 0, rIn, a1, a0, true)
  s.closePath()
  const g = new THREE.ExtrudeGeometry(s, {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.006,
    bevelSize: 0.006,
    bevelSegments: 2,
    curveSegments: 48,
  })
  g.translate(0, 0, -depth / 2)
  return g
}

/** A capsule-shaped movement bridge from (x0,y0) to (x1,y1). */
export function bridgeGeometry(x0: number, y0: number, x1: number, y1: number, r: number, depth: number) {
  const ang = Math.atan2(y1 - y0, x1 - x0)
  const s = new THREE.Shape()
  s.absarc(x1, y1, r, ang - Math.PI / 2, ang + Math.PI / 2, false)
  s.absarc(x0, y0, r, ang + Math.PI / 2, ang + (3 * Math.PI) / 2, false)
  s.closePath()
  const g = new THREE.ExtrudeGeometry(s, {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.006,
    bevelSize: 0.008,
    bevelSegments: 2,
    curveSegments: 18,
  })
  g.translate(0, 0, -depth / 2)
  return g
}

/** Tapered, faceted dauphine-style hand pointing along +Y. */
export function handGeometry(length: number, width: number, tail = 0.12) {
  const s = new THREE.Shape()
  s.moveTo(0, -tail)
  s.lineTo(width / 2, length * 0.18)
  s.lineTo(0, length)
  s.lineTo(-width / 2, length * 0.18)
  s.closePath()
  const g = new THREE.ExtrudeGeometry(s, {
    depth: 0.012,
    bevelEnabled: true,
    bevelThickness: 0.008,
    bevelSize: 0.006,
    bevelSegments: 1,
  })
  return g
}

/**
 * A strap as a swept, rounded rectangle along a curve.
 * The strap's width runs along X; it bends in the YZ plane.
 */
export function strapGeometry(curve: THREE.Curve<THREE.Vector3>, width: number, thickness: number, segments = 64, taper = 0.82) {
  const rows = segments + 1
  const ring = 12 // vertices around the cross-section
  const positions: number[] = []
  const uvs: number[] = []
  const indices: number[] = []
  const X = new THREE.Vector3(1, 0, 0)
  const T = new THREE.Vector3()
  const N = new THREE.Vector3()
  const P = new THREE.Vector3()

  for (let i = 0; i < rows; i++) {
    const t = i / segments
    curve.getPointAt(t, P)
    curve.getTangentAt(t, T)
    N.crossVectors(X, T).normalize() // thickness direction
    const w = (width / 2) * (1 - (1 - taper) * t)
    const h = thickness / 2
    for (let j = 0; j < ring; j++) {
      const a = (j / ring) * Math.PI * 2
      // superellipse cross-section: flat faces, rounded edges
      const c = Math.cos(a)
      const s = Math.sin(a)
      const cx = Math.sign(c) * Math.pow(Math.abs(c), 0.25) * w
      const cy = Math.sign(s) * Math.pow(Math.abs(s), 0.25) * h
      positions.push(P.x + X.x * cx + N.x * cy, P.y + X.y * cx + N.y * cy, P.z + X.z * cx + N.z * cy)
      uvs.push(j / ring, t * 6)
    }
  }
  for (let i = 0; i < segments; i++) {
    for (let j = 0; j < ring; j++) {
      const a = i * ring + j
      const b = i * ring + ((j + 1) % ring)
      const c = (i + 1) * ring + j
      const d = (i + 1) * ring + ((j + 1) % ring)
      indices.push(a, c, b, b, c, d)
    }
  }
  // cap the far end
  const endCenter = positions.length / 3
  curve.getPointAt(1, P)
  positions.push(P.x, P.y, P.z)
  uvs.push(0.5, 6)
  for (let j = 0; j < ring; j++) {
    indices.push(endCenter, segments * ring + j, segments * ring + ((j + 1) % ring))
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2))
  g.setIndex(indices)
  g.computeVertexNormals()
  return g
}

/** The path one strap follows from the lug, curving back as if around a wrist. */
export function strapCurve(dir: 1 | -1) {
  return new THREE.CatmullRomCurve3(
    [
      new THREE.Vector3(0, dir * 1.02, -0.12),
      new THREE.Vector3(0, dir * 1.45, -0.24),
      new THREE.Vector3(0, dir * 1.95, -0.6),
      new THREE.Vector3(0, dir * 2.3, -1.25),
      new THREE.Vector3(0, dir * 2.42, -2.0),
    ],
    false,
    'centripetal',
  )
}

/* ── Canvas textures (client only) ─────────────────────────────── */

function canvas(size: number) {
  const c = document.createElement('canvas')
  c.width = c.height = size
  const ctx = c.getContext('2d') as CanvasRenderingContext2D
  return { c, ctx }
}

export type DialColors = { base: string; sunburst: string; print: string; accent: string }

/** Sunburst dial with minute track and brand printing. */
export function dialTexture(colors: DialColors, size = 1024) {
  const { c, ctx } = canvas(size)
  const R = size / 2
  ctx.translate(R, R)

  // base
  ctx.fillStyle = colors.base
  ctx.beginPath()
  ctx.arc(0, 0, R, 0, Math.PI * 2)
  ctx.fill()

  // sunburst: hundreds of faint radial lines with varying light
  for (let i = 0; i < 720; i++) {
    const a = (i / 720) * Math.PI * 2
    const light = 0.5 + 0.5 * Math.cos(a * 2 - 0.6)
    ctx.strokeStyle = colors.sunburst
    ctx.globalAlpha = 0.05 + light * 0.22
    ctx.lineWidth = 1.4
    ctx.beginPath()
    ctx.moveTo(Math.cos(a) * R * 0.02, Math.sin(a) * R * 0.02)
    ctx.lineTo(Math.cos(a) * R, Math.sin(a) * R)
    ctx.stroke()
  }
  ctx.globalAlpha = 1

  // soft vignette toward the edge
  const v = ctx.createRadialGradient(0, 0, R * 0.55, 0, 0, R)
  v.addColorStop(0, 'rgba(0,0,0,0)')
  v.addColorStop(1, 'rgba(0,0,0,0.28)')
  ctx.fillStyle = v
  ctx.beginPath()
  ctx.arc(0, 0, R, 0, Math.PI * 2)
  ctx.fill()

  // minute track
  ctx.strokeStyle = colors.print
  for (let i = 0; i < 60; i++) {
    const a = (i / 60) * Math.PI * 2
    const major = i % 5 === 0
    ctx.lineWidth = major ? 3 : 1.6
    const r0 = R * (major ? 0.885 : 0.905)
    const r1 = R * 0.95
    ctx.beginPath()
    ctx.moveTo(Math.sin(a) * r0, -Math.cos(a) * r0)
    ctx.lineTo(Math.sin(a) * r1, -Math.cos(a) * r1)
    ctx.stroke()
  }
  ctx.lineWidth = 1.2
  ctx.beginPath()
  ctx.arc(0, 0, R * 0.955, 0, Math.PI * 2)
  ctx.stroke()

  // printing
  ctx.fillStyle = colors.print
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.font = `500 ${Math.round(R * 0.1)}px Georgia, 'Times New Roman', serif`
  spaced(ctx, 'VALTIÈRE', 0, -R * 0.36, R * 0.026)
  ctx.font = `400 ${Math.round(R * 0.036)}px Georgia, serif`
  spaced(ctx, 'GENÈVE', 0, -R * 0.26, R * 0.02)

  ctx.fillStyle = colors.accent
  ctx.font = `italic 400 ${Math.round(R * 0.05)}px Georgia, serif`
  ctx.fillText('Automatique', 0, R * 0.3)
  ctx.fillStyle = colors.print
  ctx.font = `400 ${Math.round(R * 0.03)}px Georgia, serif`
  spaced(ctx, 'CALIBRE VT-01', 0, R * 0.39, R * 0.014)
  ctx.font = `400 ${Math.round(R * 0.024)}px Georgia, serif`
  spaced(ctx, 'SWISS MADE', 0, R * 0.8, R * 0.012)

  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 8
  return tex
}

function spaced(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, tracking: number) {
  const widths = [...text].map((ch) => ctx.measureText(ch).width)
  const total = widths.reduce((a, b) => a + b, 0) + tracking * (text.length - 1)
  let cx = x - total / 2
  ;[...text].forEach((ch, i) => {
    ctx.fillText(ch, cx + widths[i] / 2, y)
    cx += widths[i] + tracking
  })
}

/** Côtes de Genève stripes for the movement bridges (used as a bump/roughness map). */
export function stripesTexture(size = 512) {
  const { c, ctx } = canvas(size)
  const stripes = 9
  for (let i = 0; i < stripes; i++) {
    const g = ctx.createLinearGradient(0, (i / stripes) * size, 0, ((i + 1) / stripes) * size)
    g.addColorStop(0, '#6a6a6a')
    g.addColorStop(0.5, '#e6e6e6')
    g.addColorStop(1, '#6a6a6a')
    ctx.fillStyle = g
    ctx.fillRect(0, (i / stripes) * size, size, size / stripes)
  }
  const tex = new THREE.CanvasTexture(c)
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping
  tex.rotation = Math.PI / 5
  return tex
}

/** Fine directional brushing for metal surfaces (roughness map). */
export function brushedTexture(size = 512) {
  const { c, ctx } = canvas(size)
  ctx.fillStyle = '#808080'
  ctx.fillRect(0, 0, size, size)
  for (let i = 0; i < 2600; i++) {
    const y = Math.random() * size
    const l = 40 + Math.random() * 220
    const x = Math.random() * size
    const v = 100 + Math.random() * 80
    ctx.strokeStyle = `rgba(${v},${v},${v},0.35)`
    ctx.lineWidth = Math.random() < 0.8 ? 1 : 2
    ctx.beginPath()
    ctx.moveTo(x, y)
    ctx.lineTo(x + l, y)
    ctx.stroke()
  }
  const tex = new THREE.CanvasTexture(c)
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping
  return tex
}

/** Leather grain + stitching for the strap (bump map). */
export function leatherTexture(size = 512) {
  const { c, ctx } = canvas(size)
  ctx.fillStyle = '#7a7a7a'
  ctx.fillRect(0, 0, size, size)
  for (let i = 0; i < 9000; i++) {
    const v = 90 + Math.random() * 70
    ctx.fillStyle = `rgba(${v},${v},${v},0.5)`
    const r = 0.6 + Math.random() * 1.8
    ctx.beginPath()
    ctx.arc(Math.random() * size, Math.random() * size, r, 0, Math.PI * 2)
    ctx.fill()
  }
  // stitches near both edges (u = 0.05 and 0.45 of the cross-section unwrap)
  ctx.fillStyle = '#d8d8d8'
  for (const u of [0.07, 0.43, 0.57, 0.93]) {
    for (let y = 0; y < size; y += 22) ctx.fillRect(u * size - 1.5, y, 3, 12)
  }
  const tex = new THREE.CanvasTexture(c)
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping
  return tex
}
