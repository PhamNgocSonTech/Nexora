// `lit` faces are windows and lamps: their colour follows the time of day instead of `f`.
// `kind` lets an occasion repaint what it covers: snow on the ground and roofs, autumn in the trees.
export type Face = { p: string; f: string; lit?: boolean; kind?: 'leaf' | 'ground' | 'roof' }
export type P2 = [number, number]
export type P3 = [number, number, number]

export const UNIT = 22
const KX = UNIT * 0.866
const KY = UNIT * 0.5

// The part of the sea on screen, in the units of iso().
export const VIEW = { x: -410, y: -440, w: 910, h: 880 }

const r1 = (n: number) => Math.round(n * 10) / 10

export function iso(x: number, y: number, z = 0): P2 {
  return [r1((x - y) * KX), r1((x + y) * KY - z * UNIT)]
}

// Lays a group flat on the ground plane at height z, so circles and rotations read as isometric.
export const planeAt = (x: number, y: number, z: number) => {
  const [tx, ty] = iso(x, y, z)
  return `matrix(${r1(KX)} ${KY} ${-r1(KX)} ${KY} ${tx} ${ty})`
}

export function shade(hex: string, light: number): string {
  const n = parseInt(hex.slice(1), 16)
  const to = light < 1 ? [6, 12, 34] : [255, 255, 255]
  const k = Math.abs(1 - light)
  return (
    '#' +
    [n >> 16, (n >> 8) & 255, n & 255]
      .map((c, i) => Math.round(c + (to[i]! - c) * k).toString(16).padStart(2, '0'))
      .join('')
  )
}

export const poly = (pts: P3[], f: string): Face => ({
  p: pts.map((p) => iso(...p).join(',')).join(' '),
  f,
})

// Light comes from the lower left: +y faces are lit, +x faces are in shade.
const sideLight = (nx: number, ny: number) => 0.69 + 0.13 * (ny - nx)

export function circle(cx: number, cy: number, r: number, seg = 16): P2[] {
  return Array.from({ length: seg }, (_, i) => {
    const a = ((i + 0.5) / seg) * Math.PI * 2
    return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]
  })
}

export function roundRect(x: number, y: number, w: number, d: number, r: number, seg = 4): P2[] {
  const corners: [number, number, number][] = [
    [x + w - r, y + d - r, 0],
    [x + r, y + d - r, 1],
    [x + r, y + r, 2],
    [x + w - r, y + r, 3],
  ]
  return corners.flatMap(([cx, cy, q]) =>
    Array.from({ length: seg + 1 }, (_, i): P2 => {
      const a = ((q + i / seg) * Math.PI) / 2
      return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]
    }),
  )
}

// Extrudes a convex footprint between two scales; top scale 0 makes a cone.
export function loft(base: P2[], z: number, h: number, color: string, topScale = 1, botScale = 1): Face[] {
  const cx = base.reduce((s, p) => s + p[0], 0) / base.length
  const cy = base.reduce((s, p) => s + p[1], 0) / base.length
  const at = (p: P2, k: number, zz: number): P3 => [cx + (p[0] - cx) * k, cy + (p[1] - cy) * k, zz]
  const sides = base
    .map((a, i) => {
      const b = base[(i + 1) % base.length]!
      const mx = (a[0] + b[0]) / 2 - cx
      const my = (a[1] + b[1]) / 2 - cy
      let nx = b[1] - a[1]
      let ny = a[0] - b[0]
      const len = Math.hypot(nx, ny) || 1
      const s = nx * mx + ny * my < 0 ? -1 : 1
      nx = (nx / len) * s
      ny = (ny / len) * s
      // Rounded, because Node and browsers disagree on the last digit of sin and cos, and faces at
      // equal depth would then be drawn in a different order on each.
      return { a, b, nx, ny, depth: Math.round((mx + my) * 1e6) }
    })
    .filter((e) => topScale !== botScale || e.nx + e.ny > 0.001)
    .sort((p, q) => p.depth - q.depth)
    .map((e) =>
      poly(
        [at(e.a, topScale, z + h), at(e.b, topScale, z + h), at(e.b, botScale, z), at(e.a, botScale, z)],
        shade(color, sideLight(e.nx, e.ny)),
      ),
    )
  return topScale > 0 ? [...sides, poly(base.map((p) => at(p, topScale, z + h)), color)] : sides
}

export const box = (x: number, y: number, z: number, w: number, d: number, h: number, c: string) =>
  loft([[x, y], [x + w, y], [x + w, y + d], [x, y + d]], z, h, c)

export const cyl = (cx: number, cy: number, r: number, z: number, h: number, c: string, topR = r) =>
  loft(circle(cx, cy, r), z, h, c, topR / r)

// Flat panels on the two visible walls.
export const wallL = (y: number, x: number, z: number, w: number, h: number, c: string): Face =>
  poly([[x, y, z + h], [x + w, y, z + h], [x + w, y, z], [x, y, z]], c)
export const wallR = (x: number, y: number, z: number, d: number, h: number, c: string): Face =>
  poly([[x, y, z + h], [x, y + d, z + h], [x, y + d, z], [x, y, z]], c)
export const floor = (pts: P2[], z: number, c: string): Face => poly(pts.map(([x, y]): P3 => [x, y, z]), c)

// Upright slab: an x-z outline extruded towards the viewer along y.
export function slab(outline: P2[], y: number, d: number, c: string): Face[] {
  const cx = outline.reduce((s, p) => s + p[0], 0) / outline.length
  const cz = outline.reduce((s, p) => s + p[1], 0) / outline.length
  const sides = outline.flatMap((a, i) => {
    const b = outline[(i + 1) % outline.length]!
    let nx = b[1] - a[1]
    let nz = a[0] - b[0]
    const len = Math.hypot(nx, nz) || 1
    const s = nx * ((a[0] + b[0]) / 2 - cx) + nz * ((a[1] + b[1]) / 2 - cz) < 0 ? -1 : 1
    nx = (nx / len) * s
    nz = (nz / len) * s
    if (nx * 0.5 + nz * 0.7 <= 0.001) return []
    return [
      poly(
        [[a[0], y, a[1]], [b[0], y, b[1]], [b[0], y + d, b[1]], [a[0], y + d, a[1]]],
        shade(c, nz > 0 ? 0.56 + 0.44 * nz : 0.56),
      ),
    ]
  })
  return [...sides, poly(outline.map(([x, z]): P3 => [x, y + d, z]), shade(c, 0.82))]
}

export const kind = (k: Face['kind'], faces: Face[]): Face[] => faces.map((f) => ({ ...f, kind: k }))

export const pyramid = (x: number, y: number, z: number, w: number, d: number, h: number, c: string) =>
  loft([[x, y], [x + w, y], [x + w, y + d], [x, y + d]], z, h, c, 0)

export const tree = (x: number, y: number, s: number, c: string): Face[] => [
  ...box(x - 0.09, y - 0.09, 0, 0.18, 0.18, 0.4 * s, '#7c5a43'),
  ...kind('leaf', loft(circle(x, y, 0.62 * s, 8), 0.35 * s, 1.1 * s, c, 0)),
  ...kind('leaf', loft(circle(x, y, 0.48 * s, 8), 0.95 * s, 1 * s, shade(c, 1.12), 0)),
]

export const lit = (faces: Face[]): Face[] => faces.map((f) => ({ ...f, lit: true }))

// Rounded, slightly uneven outline. Keep |wobble| small: loft() needs a convex footprint.
export const blob = (cx: number, cy: number, r: number, wobble: number[], seg = 28): P2[] =>
  Array.from({ length: seg }, (_, i) => {
    const a = (i / seg) * Math.PI * 2
    const k = wobble.reduce((sum, w, n) => sum + w * Math.cos((n + 2) * a + n * 1.7), 1)
    return [cx + Math.cos(a) * r * k, cy + Math.sin(a) * r * k]
  })

export const scale = (pts: P2[], k: number): P2[] => pts.map(([x, y]) => [x * k, y * k])

export function palm(x: number, y: number, h: number): Face[] {
  const top: P3 = [x + 0.35, y - 0.1, h]
  const leaves = Array.from({ length: 7 }, (_, i) => (i / 7) * Math.PI * 2 + 0.3)
    .sort((a, b) => Math.cos(a) + Math.sin(a) - (Math.cos(b) + Math.sin(b)))
    .map((a, i) => {
      const at = (r: number, side: number, z: number): P3 => [
        top[0] + Math.cos(a) * r - Math.sin(a) * side,
        top[1] + Math.sin(a) * r + Math.cos(a) * side,
        top[2] + z,
      ]
      return poly([at(0, 0, 0), at(0.55, 0.2, 0.2), at(1.15, 0, -0.35), at(0.55, -0.2, 0.1)], i % 2 ? '#2fae7f' : '#23916a')
    })
  return [0, 1, 2, 3].flatMap((i) => box(x - 0.09 + i * 0.09, y - 0.09 - i * 0.02, (i * h) / 4, 0.19, 0.19, h / 4, '#a9825c')).concat(leaves)
}

export const lamp = (x: number, y: number): Face[] => [
  ...box(x - 0.05, y - 0.05, 0, 0.1, 0.1, 1.25, '#475569'),
  ...lit(box(x - 0.14, y - 0.14, 1.25, 0.28, 0.28, 0.26, '#fef3c7')),
]

export const worker = (x: number, y: number): Face[] => [
  ...box(x - 0.12, y - 0.12, 0, 0.24, 0.24, 0.22, '#334155'),
  ...box(x - 0.15, y - 0.15, 0.22, 0.3, 0.3, 0.34, '#fb923c'),
  ...box(x - 0.1, y - 0.1, 0.56, 0.2, 0.2, 0.16, '#e8b792'),
  ...box(x - 0.14, y - 0.14, 0.72, 0.28, 0.28, 0.12, '#fde047'),
]

// Double-ended barge heading along +x or +y (dir 1) or back (dir -1), wheelhouse at the stern.
export function barge(axis: 'x' | 'y', dir: 1 | -1, cargo: string): Face[] {
  const p = (along: number, across: number): P2 => (axis === 'x' ? [along * dir, across] : [across, along * dir])
  const block = (a: number, w: number, half: number, z: number, h: number, c: string) =>
    loft([p(a, -half), p(a + w, -half), p(a + w, half), p(a, half)], z, h, c)
  const hull = [p(-1.05, -0.4), p(0.75, -0.42), p(1.25, 0), p(0.75, 0.42), p(-1.05, 0.4)]
  const house = [...block(-0.95, 0.42, 0.26, 0.32, 0.5, '#f8fafc'), ...block(-1, 0.52, 0.32, 0.82, 0.1, '#f43f5e')]
  const load = block(-0.38, 0.95, 0.3, 0.32, 0.46, cargo)
  return [...loft(hull, 0, 0.32, '#e2e8f0', 1, 0.82), ...(dir === 1 ? [...house, ...load] : [...load, ...house])]
}

// A visitor's boat, drawn for any heading (radians on the ground plane).
export function sailboat(heading: number, color: string): Face[] {
  const cos = Math.cos(heading)
  const sin = Math.sin(heading)
  const p = (along: number, across: number): P2 => [along * cos - across * sin, along * sin + across * cos]
  const up = (along: number, across: number, z: number): P3 => [...p(along, across), z]
  const hull = [p(-0.95, -0.34), p(0.4, -0.4), p(1.15, 0), p(0.4, 0.4), p(-0.95, 0.34)]
  const main = poly([up(0.08, 0, 2.5), up(0.08, 0, 0.62), up(-0.95, 0.22, 0.7)], color)
  const jib = poly([up(0.2, 0, 2.1), up(0.24, 0, 0.58), up(1.05, 0.12, 0.48)], shade(color, 1.45))
  const mast = loft([p(0.08, -0.05), p(0.18, -0.05), p(0.18, 0.05), p(0.08, 0.05)], 0.36, 2.25, '#7c5a43')
  const bowIsFar = cos + sin < 0
  return [
    ...loft(hull, 0, 0.38, '#f8fafc', 1, 0.74),
    floor(scale(hull, 0.72), 0.38, '#c99a6b'),
    ...(bowIsFar ? [jib, ...mast, main] : [main, ...mast, jib]),
  ]
}
