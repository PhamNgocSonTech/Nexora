// The drawings of each occasion, as SVG markup. Everything is drawn from the blocks in iso.ts.
// Only the components in app/components/season/ use this file, and they load when an occasion is on.
// Generic pictures only: no emblem, trophy or mascot of a tournament, and no national flags.
import { box, circle, cyl, floor, iso, loft, poly, roundRect, shade, wallL, wallR, type Face, type P2 } from './iso'
import { LAMPS, type IslandKey } from './islands'

const faces = (fs: Face[], cls = 'season-tone') => fs.map((f) => `<polygon class="${cls}" points="${f.p}" style="--f:${f.f}"/>`).join('')
// Keeps its colour at night, for what gives light.
const glow = (fs: Face[]) => faces(fs, 'bright')
// Three flat rings, far cheaper to draw than a blur.
const ring = (cx: number, cy: number, r: number, c: string) =>
  `<g class="season-glow" fill="${c}">${[1, 0.72, 0.46].map((k) => `<circle cx="${cx}" cy="${cy}" r="${Math.round(r * k * 10) / 10}"/>`).join('')}</g>`
const halo = (x: number, y: number, z: number, r: number, c: string) => ring(...iso(x, y, z), r, c)
const bulb = (x: number, y: number, z: number, r: number, h: number, c: string, n = 10) => [
  ...loft(circle(x, y, r, n), z, h / 2, c, 1, 0.6),
  ...loft(circle(x, y, r, n), z + h / 2, h / 2, shade(c, 1.1), 0.6, 1),
]
const lantern = (x: number, y: number, z: number, k = 1) =>
  halo(x, y, z + 0.4 * k, 30 * k, '#ff5a3c') +
  glow([
    ...box(x - 0.05 * k, y - 0.05 * k, z - 0.35 * k, 0.1 * k, 0.1 * k, 0.35 * k, '#fbbf24'),
    ...cyl(x, y, 0.22 * k, z, 0.08 * k, '#fbbf24'),
    ...bulb(x, y, z + 0.08 * k, 0.46 * k, 0.74 * k, '#ef3b2f'),
    ...cyl(x, y, 0.24 * k, z + 0.82 * k, 0.1 * k, '#fbbf24'),
  ])
const star2d = (cx: number, cy: number, R: number, a: string, b: string) =>
  Array.from({ length: 10 }, (_, i) => {
    const at = (j: number) => {
      const r = j % 2 ? R * 0.42 : R
      const t = (j / 10) * 2 * Math.PI - Math.PI / 2
      return [(cx + Math.cos(t) * r).toFixed(1), (cy + Math.sin(t) * r).toFixed(1)].join(',')
    }
    return `<polygon class="bright" points="${cx},${cy} ${at(i)} ${at(i + 1)}" style="--f:${i % 2 ? a : b}"/>`
  }).join('')
const starLamp = (x: number, y: number, z: number, R: number) => {
  const [a, b] = iso(x, y, z)
  return (
    `${ring(a, b, R * 2, '#ffb347')}<circle cx="${a}" cy="${b}" r="${R * 0.98}" fill="none" stroke="#fcd34d" stroke-width="${R * 0.09}"/>` +
    star2d(a, b, R, '#ef4444', '#fb7a52')
  )
}
const pumpkin = (x: number, y: number, r: number, lit = true) => {
  const parts: string[] = [glow(bulbWide(x, y, 0, r, r * 1.35, '#f9802b'))]
  const z = r * 0.5,
    w = r
  if (lit) {
    const eye = (o: number) => {
      const a = iso(x + o * w, y + r * 0.86, z + r * 0.42),
        s = r * 7
      return `<path class="bright" style="--f:#ffe27a" d="M${a[0]} ${a[1] - s} l${s * 0.8} ${s * 1.5} l${-s * 1.6} ${-s * 0.3}z"/>`
    }
    const m = iso(x + 0.12 * w, y + r * 0.9, z - r * 0.02),
      s = r * 22
    parts.push(
      eye(-0.38),
      eye(0.38),
      `<path class="bright" style="--f:#ffe27a" d="M${m[0] - s * 0.55} ${m[1] - s * 0.32} q${s * 0.4} ${s * 0.62} ${s * 1.05} ${s * 0.42} q${-s * 0.5} ${-s * 0.02} ${-s * 1.05} ${-s * 0.42}z"/>`,
    )
  }
  parts.push(faces(box(x - 0.07, y - 0.07, r * 1.32, 0.14, 0.14, r * 0.35, '#4d7c3a')))
  return parts.join('')
}
function bulbWide(x: number, y: number, z: number, r: number, h: number, c: string) {
  return [
    ...loft(circle(x, y, r, 12), z, h * 0.3, c, 1, 0.72),
    ...loft(circle(x, y, r, 12), z + h * 0.3, h * 0.4, c, 1, 1),
    ...loft(circle(x, y, r, 12), z + h * 0.7, h * 0.3, shade(c, 1.08), 0.6, 1),
  ]
}
const soften = (a: string, b: string) =>
  '#' +
  [1, 3, 5]
    .map((i) =>
      Math.round(parseInt(a.slice(i, i + 2), 16) * 0.5 + parseInt(b.slice(i, i + 2), 16) * 0.5)
        .toString(16)
        .padStart(2, '0'),
    )
    .join('')
// The same numbers on the server and in the browser.
const random = (seed: number) => () => ((seed = (seed * 16807) % 2147483647), seed / 2147483647)
const blossom = (x: number, y: number, s: number, c: string, dot: string, seed = 1) => {
  const t = [
    ...box(x - 0.13 * s, y - 0.13 * s, 0, 0.26 * s, 0.26 * s, 0.9 * s, '#6b4634'),
    ...box(x - 0.05 * s, y - 0.2 * s, 0.85 * s, 0.2 * s, 0.2 * s, 0.7 * s, '#7c5340'),
  ]
  const puff: [number, number, number, number][] = [
    [-0.5, -0.35, 1.25, 0.56],
    [0.45, -0.5, 1.3, 0.55],
    [0, 0, 1.75, 0.66],
    [-0.45, 0.45, 1.15, 0.52],
    [0.55, 0.35, 1.2, 0.52],
  ]
  const clouds = puff
    .flatMap(([a, b, z, r], i) => bulb(x + a * s, y + b * s, z * s, r * s, r * 1.5 * s, shade(c, 1 - (i % 2) * 0.06), 9))
    .map((f) => ({ ...f, f: soften(f.f, c) }))
  const rnd = random(seed * 7919)
  const dots = puff
    .flatMap(([a, b, z, r]) =>
      Array.from({ length: 5 }, () => {
        const [px, py] = iso(x + a * s, y + b * s, (z + r * 0.75) * s)
        return `<circle class="bright" style="--f:${dot}" cx="${(px + (rnd() - 0.5) * r * 34 * s).toFixed(1)}" cy="${(py + (rnd() - 0.5) * r * 26 * s).toFixed(1)}" r="${(1.5 * Math.sqrt(s) + rnd()).toFixed(1)}"/>`
      }),
    )
    .join('')
  return faces(t) + faces(clouds, 'season-tone soft') + dots
}
const ball2d = (cx: number, cy: number, R: number) => {
  const p = (r: number, a: number) => [cx + Math.cos(a) * r, cy + Math.sin(a) * r]
  const pent = (r: number, a0: number, n = 5) =>
    Array.from({ length: n }, (_, i) =>
      p(r, a0 + (i / n) * 2 * Math.PI)
        .map((v) => v.toFixed(1))
        .join(','),
    ).join(' ')
  const a0 = -Math.PI / 2
  let o = `<circle class="season-tone" style="--f:#f8fafc" cx="${cx}" cy="${cy}" r="${R}"/><path d="M${cx - R} ${cy} a${R} ${R} 0 0 0 ${2 * R} 0 a${R} ${R * 0.55} 0 0 1 ${-2 * R} 0z" fill="#0b1a52" opacity=".13"/><polygon points="${pent(R * 0.36, a0)}" fill="#1e293b"/>`
  for (let i = 0; i < 5; i++) {
    const a = a0 + (i / 5) * 2 * Math.PI
    const [x1, y1] = p(R * 0.36, a),
      [x2, y2] = p(R * 0.68, a),
      l = p(R * 0.8, a - 0.34),
      r = p(R * 0.8, a + 0.34),
      lo = p(R, a - 0.27),
      ro = p(R, a + 0.27)
    const nx = p(R * 0.8, a + (2 * Math.PI) / 5 - 0.34)
    o += `<path d="M${x1} ${y1}L${x2} ${y2}M${r}L${nx}" stroke="#1e293b" stroke-width="${R * 0.05}"/><path d="M${x2} ${y2}L${l}L${lo}A${R} ${R} 0 0 1 ${ro}L${r}z" fill="#1e293b"/>`
  }
  return o
}
const gift = (x: number, y: number, s: number, c: string, r: string) =>
  faces([
    ...box(x, y, 0, s, s, s * 0.8, c),
    wallL(y + s, x + s * 0.4, 0, s * 0.2, s * 0.8, r),
    wallR(x + s, y + s * 0.4, 0, s * 0.2, s * 0.8, r),
    floor(
      [
        [x + s * 0.4, y],
        [x + s * 0.6, y],
        [x + s * 0.6, y + s],
        [x + s * 0.4, y + s],
      ],
      s * 0.8,
      r,
    ),
    floor(
      [
        [x, y + s * 0.4],
        [x + s, y + s * 0.4],
        [x + s, y + s * 0.6],
        [x, y + s * 0.6],
      ],
      s * 0.8,
      r,
    ),
  ])
const snowPine = (x: number, y: number, s: number) => {
  let o = faces(box(x - 0.16 * s, y - 0.16 * s, 0, 0.32 * s, 0.32 * s, 0.5 * s, '#7c5a43'))
  const tiers = [
    [0.45, 1.15, 1.25],
    [1.15, 0.92, 1.15],
    [1.8, 0.66, 1.1],
  ]
  tiers.forEach(([z, r, h], i) => {
    o +=
      faces([...loft(circle(x, y, r! * s, 10), z! * s, h! * s, '#23916a', 0)]) +
      faces(loft(circle(x, y, r! * 0.52 * s, 10), (z! + h! * 0.48) * s, h! * 0.52 * s, '#f1f8ff', 0))
    const cols = ['#ef4444', '#fbbf24', '#38bdf8']
    for (let k = 0; k < 4; k++) {
      const a = -0.45 + k * 0.72 + i * 0.3
      const [a1, b1] = iso(x + Math.cos(a) * r! * 0.92 * s, y + Math.sin(a) * r! * 0.92 * s, (z! + 0.1) * s)
      o += `<circle class="bright" style="--f:${cols[(k + i) % 3]}" cx="${a1}" cy="${b1}" r="${2.6 * s}"/>`
    }
  })
  const [tx, ty] = iso(x, y, 2.95 * s)
  return o + `${ring(tx, ty, 20 * s, '#ffe08a')}` + star2d(tx, ty, 8.5 * s, '#fbbf24', '#fde68a')
}
const goat = (x: number, y: number) =>
  faces(
    [
      ...[
        [0, 0],
        [0.85, 0],
        [0, 0.35],
        [0.85, 0.35],
      ].flatMap(([a, b]) => box(x + a!, y + b!, 0, 0.17, 0.17, 0.5, '#d8c9b4')),
      ...box(x - 0.05, y - 0.05, 0.45, 1.15, 0.65, 0.62, '#fbf5ea'),
      ...box(x - 0.14, y + 0.17, 0.85, 0.12, 0.2, 0.22, '#fbf5ea'),
      ...box(x + 0.9, y + 0.06, 0.85, 0.5, 0.42, 0.55, '#fffdf7'),
      ...box(x + 1.3, y + 0.12, 0.85, 0.2, 0.3, 0.28, '#f3d9c4'),
      ...box(x + 1.12, y + 0.2, 0.66, 0.1, 0.14, 0.2, '#e7dccb'),
      ...box(x + 0.9, y + 0.1, 1.4, 0.3, 0.1, 0.1, '#a07a4f'),
      ...box(x + 0.9, y + 0.34, 1.4, 0.3, 0.1, 0.1, '#a07a4f'),
      ...box(x + 0.82, y + 0.1, 1.44, 0.1, 0.1, 0.24, '#8a6742'),
      ...box(x + 0.82, y + 0.34, 1.44, 0.1, 0.1, 0.24, '#8a6742'),
      wallL(y + 0.48, x + 1.12, 1.12, 0.1, 0.12, '#1e293b'),
      ...box(x + 0.84, y + 0.04, 0.72, 0.14, 0.5, 0.14, '#ef4444'),
    ],
    'season-tone soft',
  )
const chung = (x: number, y: number, z = 0) =>
  faces([
    ...box(x, y, z, 0.75, 0.75, 0.34, '#3f8f4f'),
    wallL(y + 0.75, x + 0.33, z, 0.08, 0.34, '#f4e3b0'),
    wallR(x + 0.75, y + 0.33, z, 0.08, 0.34, '#f4e3b0'),
    floor(
      [
        [x + 0.33, y],
        [x + 0.41, y],
        [x + 0.41, y + 0.75],
        [x + 0.33, y + 0.75],
      ],
      z + 0.34,
      '#f4e3b0',
    ),
    floor(
      [
        [x, y + 0.33],
        [x + 0.75, y + 0.33],
        [x + 0.75, y + 0.41],
        [x, y + 0.41],
      ],
      z + 0.34,
      '#f4e3b0',
    ),
  ])
// Digits built from cubes, three wide and five high.
const GLYPH = [
  '111101101101111',
  '010110010010111',
  '111001111100111',
  '111001111001111',
  '101101111001001',
  '111100111001111',
  '111100111101111',
  '111001001001001',
  '111101111101111',
  '111101111001111',
]
const digits = (txt: string, x0: number, y: number, u: number, c: string[]) =>
  [...txt]
    .map((ch, i) => {
      const g = GLYPH[Number(ch)]!
      const out: Face[] = []
      for (let col = 0; col < 3; col++)
        for (let row = 4; row >= 0; row--)
          if (g[row * 3 + col] === '1') out.push(...box(x0 + i * 3.7 * u + col * u, y, 0.35 + (4 - row) * u, u, u * 1.1, u, c[i % c.length]!))
      return faces(out, 'season-tone soft')
    })
    .join('')
// A plain pennant: one colour, so it belongs to nobody.
const pennant = (x: number, y: number, c: string, h = 2.5) =>
  faces(box(x - 0.05, y - 0.05, 0, 0.1, 0.1, h, '#e2e8f0')) +
  glow([
    poly(
      [
        [x, y, h],
        [x + 1.15, y + 0.1, h - 0.4],
        [x, y, h - 0.8],
      ],
      c,
    ),
    poly(
      [
        [x, y, h - 0.3],
        [x + 0.72, y + 0.06, h - 0.4],
        [x, y, h - 0.5],
      ],
      '#fff',
    ),
  ])
const FLAGS = ['#ef4444', '#38bdf8', '#fbbf24', '#34d399', '#a78bfa']
const SCARF: [string, string][] = [
  ['#2563eb', '#fff'],
  ['#dc2626', '#fff'],
  ['#16a34a', '#fde047'],
  ['#1e3a8a', '#fbbf24'],
  ['#0f766e', '#fff'],
]
const scarfPole = (x: number, y: number, n: number) => {
  const [a, b] = SCARF[n % 5]!
  const w = 0.34
  return (
    faces([...box(x - 0.05, y - 0.05, 0, 0.1, 0.1, 2.3, '#e2e8f0'), ...box(x - 0.1, y - 0.05, 2.25, 1.1, 0.1, 0.1, '#e2e8f0')]) +
    glow(
      [0, 1].flatMap((i) =>
        Array.from({ length: 5 }, (_, j) => wallL(y + 0.06, x + 0.12 + i * 0.44, 2.2 - (j + 1) * 0.28 - i * 0.1, w, 0.28, j % 2 ? a! : b!)),
      ),
    )
  )
}
const disc = (cx: number, cy: number, R: number, c: string, d: string) =>
  `<circle class="bright" style="--f:${d}" cx="${cx}" cy="${cy + R * 0.1}" r="${R}"/><circle class="bright" style="--f:${c}" cx="${cx}" cy="${cy}" r="${R * 0.94}"/><circle cx="${cx}" cy="${cy}" r="${R * 0.7}" fill="none" stroke="${d}" stroke-width="${R * 0.1}"/>` +
  star2d(cx, cy, R * 0.52, d, d)
const METAL: [string, string][] = [
  ['#fcd34d', '#c98a10'],
  ['#e2e8f0', '#8b99ad'],
  ['#e0975c', '#96532a'],
]
const medalLamp = (x: number, y: number, n: number) => {
  const [a, b] = iso(x, y, 1.5),
    [c, d] = METAL[n % 3]!
  return (
    `${ring(a, b, 24, c)}<path class="bright" style="--f:${['#0ea5a4', '#ea580c', '#4f46e5'][n % 3]}" d="M${a - 9} ${b - 27}h7l4 15h-5zM${a + 9} ${b - 27}h-7l-4 15h5z"/>` +
    disc(a, b, 12, c!, d!)
  )
}
const hoopBall = (cx: number, cy: number, R: number) =>
  `<circle class="bright" style="--f:#f2842f" cx="${cx}" cy="${cy}" r="${R}"/><path d="M${cx - R} ${cy}h${2 * R}M${cx} ${cy - R}v${2 * R}M${cx - R * 0.72} ${cy - R * 0.7}q${R * 0.62} ${R * 0.7} 0 ${R * 1.4}M${cx + R * 0.72} ${cy - R * 0.7}q${-R * 0.62} ${R * 0.7} 0 ${R * 1.4}" fill="none" stroke="#7a3208" stroke-width="${R * 0.1}"/>`
const tennis = (cx: number, cy: number, R: number) =>
  `<circle class="bright" style="--f:#cfe83c" cx="${cx}" cy="${cy}" r="${R}"/><path d="M${cx - R * 0.75} ${cy - R * 0.66}q${R * 0.75} ${R * 0.66} 0 ${R * 1.32}M${cx + R * 0.75} ${cy - R * 0.66}q${-R * 0.75} ${R * 0.66} 0 ${R * 1.32}" fill="none" stroke="#fff" stroke-width="${R * 0.16}"/>`
const volley = (cx: number, cy: number, R: number) =>
  `<circle class="bright" style="--f:#fff" cx="${cx}" cy="${cy}" r="${R}"/><path d="M${cx} ${cy}Q${cx - R * 0.2} ${cy - R * 0.7} ${cx + R * 0.35} ${cy - R * 0.93}A${R} ${R} 0 0 1 ${cx + R} ${cy}Q${cx + R * 0.5} ${cy - R * 0.3} ${cx} ${cy}z" fill="#2563eb"/><path d="M${cx} ${cy}Q${cx + R * 0.35} ${cy + R * 0.55} ${cx + R * 0.2} ${cy + R * 0.97}A${R} ${R} 0 0 1 ${cx - R * 0.87} ${cy + R * 0.5}Q${cx - R * 0.3} ${cy + R * 0.45} ${cx} ${cy}z" fill="#fbbf24"/><circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="#94a3b8" stroke-width="${R * 0.07}"/>`
const globe = (cx: number, cy: number, R: number, id: string) =>
  `<circle class="bright" style="--f:#2b8fe0" cx="${cx}" cy="${cy}" r="${R}"/><clipPath id="${id}"><circle cx="${cx}" cy="${cy}" r="${R}"/></clipPath><g clip-path="url(#${id})"><g transform="translate(${cx} ${cy}) scale(${R / 50})" fill="#3fbf6b"><path d="M-40-34Q-22-46-8-38L-12-26-22-20-20-10-30-4-38-14-50-12z"/><path d="M-24 2Q-8 0-4 12L-12 26-16 42-26 30-30 12z"/><path d="M6-36Q20-46 36-38L48-24 44-10 32-12 24-20 12-20z"/><path d="M8-12Q22-18 30-6L36 4 28 12 24 28 14 30 10 12 2 2z"/><path d="M36 20q10-6 16 2l-6 12-12-2z"/></g><path d="M${cx - R} ${cy + R * 0.25}A${R} ${R} 0 0 0 ${cx + R} ${cy + R * 0.25}V${cy + R}H${cx - R}z" fill="#081a4a" opacity=".16"/></g><ellipse cx="${cx - R * 0.38}" cy="${cy - R * 0.55}" rx="${R * 0.24}" ry="${R * 0.12}" fill="#fff" opacity=".55" transform="rotate(-32 ${cx - R * 0.38} ${cy - R * 0.55})"/>`
const worldArt = (id: string) => {
  const [a, b] = iso(0, -0.2, 2.55)
  const back: [number, number][] = [
      [-2.9, -1.9],
      [-1.5, -1.9],
      [0, -1.9],
      [1.5, -1.9],
      [2.7, -1.9],
    ],
    front: [number, number][] = [
      [-2.9, 0],
      [-2.9, 1.7],
    ]
  return (
    faces([
      floor(
        [
          [-3.1, -2],
          [3.1, -2],
          [3.1, 2],
          [-3.1, 2],
        ],
        0.02,
        '#2f9a52',
      ),
      floor(
        [
          [-3.1, -0.7],
          [3.1, -0.7],
          [3.1, 0.7],
          [-3.1, 0.7],
        ],
        0.03,
        '#3cb065',
      ),
    ]) +
    back.map(([x, y], i) => pennant(x, y, FLAGS[i]!, 2.3 + (i % 2) * 0.3)).join('') +
    faces([...cyl(0, -0.2, 1, 0, 0.3, '#fbbf24'), ...cyl(0, -0.2, 0.7, 0.3, 0.3, '#fde68a')]) +
    `${ring(a, b, 62, '#fde047')}` +
    globe(a, b, 42, id) +
    front.map(([x, y], i) => pennant(x, y, FLAGS[(i + 1) % 5]!, 2.2)).join('') +
    (() => {
      const [c, d] = iso(1.7, 1, 0)
      return `<ellipse cx="${c}" cy="${d}" rx="18" ry="8" fill="#06122a" opacity=".3"/><g>${ball2d(c!, d! - 19, 20)}</g>`
    })()
  )
}
const planeStr = (x: number, y: number, z: number) => {
  const [a, b] = iso(x, y, z)
  return `matrix(19.05 11 -19.05 11 ${a} ${b})`
}
const stadium = () => {
  const o = roundRect(-2.9, -1.9, 5.8, 3.8, 1.5),
    cut = (k: number, kk: number): P2[] => o.map(([x, y]) => [x * k, y * kk])
  const mast = (x: number, y: number) =>
    halo(x, y, 3.5, 30, '#dbeafe') +
    faces(box(x - 0.07, y - 0.07, 0, 0.14, 0.14, 3.1, '#cbd5e1')) +
    faces(box(x - 0.42, y - 0.06, 3.05, 0.84, 0.16, 0.56, '#64748b')) +
    glow([0, 1, 2].flatMap((i) => [0, 1].map((j) => wallL(y + 0.1, x - 0.36 + i * 0.26, 3.11 + j * 0.25, 0.19, 0.18, '#fefce8'))))
  const crowd = Array.from({ length: 64 }, (_, i) => {
    const t = (i * 0.618) % 1,
      a = (i / 64) * 2 * Math.PI,
      k = 0.79 + t * 0.14
    const [x, y] = iso(Math.cos(a) * 2.9 * k, Math.sin(a) * 1.9 * k, 1.02)
    return `<circle class="bright" style="--f:${['#fff', '#fbbf24', '#ef4444', '#7dd3fc'][i % 4]}" cx="${x}" cy="${y}" r="1.5"/>`
  }).join('')
  const inner = cut(0.68, 0.64)
  return (
    mast(-2.95, -2) +
    mast(2.95, -2) +
    faces([...loft(o, 0, 0.5, '#e8eefb'), ...loft(o, 0.5, 0.5, '#2f5fe0'), floor(o, 1, '#f8fafc'), floor(cut(0.95, 0.94), 1.01, '#274bb8')]) +
    crowd +
    faces([
      floor(inner, 1.02, '#173487'),
      floor(
        inner.map(([x, y]) => [x * 0.94, y * 0.93]),
        1.03,
        '#35a35a',
      ),
      floor(
        [
          [-0.5, -1.05],
          [0.5, -1.05],
          [0.5, 1.05],
          [-0.5, 1.05],
        ],
        1.04,
        '#43b86b',
      ),
    ]) +
    `<g transform="${planeStr(0, 0, 1.05)}" fill="none" stroke="#fff" stroke-width=".05"><circle r=".42"/><path d="M0-1.08V1.08M-1.75-1.05h3.5v2.1h-3.5z"/></g>` +
    mast(-2.95, 2.05) +
    mast(2.95, 2.05) +
    (() => {
      const [c, d] = iso(0.4, 2.35, 0)
      return `<g>${ball2d(c!, d! - 15, 17)}</g>`
    })()
  )
}
const podium = () => {
  const track = Array.from({ length: 5 }, (_, i) =>
    floor(
      [
        [-3.35, 0.55 + i * 0.36],
        [3.35, 0.55 + i * 0.36],
        [3.35, 0.6 + i * 0.36],
        [-3.35, 0.6 + i * 0.36],
      ],
      0.03,
      '#fff',
    ),
  )
  const step = (x: number, h: number, m: number, t: string) => {
    const [a, b] = iso(x + 0.62, 0, h - 0.48)
    return (
      faces(box(x, -1.15, 0, 1.24, 1.15, h, '#f8fafc')) +
      faces([
        floor(
          [
            [x, -1.15],
            [x + 1.24, -1.15],
            [x + 1.24, 0],
            [x, 0],
          ],
          h + 0.01,
          METAL[m]![0]!,
        ),
      ]) +
      `<text transform="matrix(.866 .5 0 1 ${a} ${b})" text-anchor="middle" font-family="Outfit,Inter" font-weight="600" font-size="17" fill="#0f5d63" y="6">${t}</text>` +
      (() => {
        const [c, d] = iso(x + 0.62, -0.55, h + 0.75)
        return `${ring(c, d, 22, METAL[m]![0])}` + disc(c!, d!, 11.5, METAL[m]![0]!, METAL[m]![1]!)
      })()
    )
  }
  const at = (x: number, y: number, R: number, f: (a: number, b: number, c: number) => string) => {
    const [a, b] = iso(x, y, 0)
    return `<ellipse cx="${a}" cy="${b}" rx="${R * 0.9}" ry="${R * 0.4}" fill="#06122a" opacity=".28"/>` + f(a!, b! - R * 0.92, R)
  }
  return (
    faces([
      floor(
        [
          [-3.35, 0.5],
          [3.35, 0.5],
          [3.35, 2.05],
          [-3.35, 2.05],
        ],
        0.02,
        '#d2552f',
      ),
      ...track,
    ]) +
    step(-1.9, 1.05, 1, '2') +
    step(-0.62, 1.55, 0, '1') +
    step(0.66, 0.75, 2, '3') +
    at(-2.75, -0.5, 15, hoopBall) +
    at(2.75, -0.9, 14, volley) +
    at(-1.7, 1.35, 14, (a, b, c) => ball2d(a, b, c)) +
    at(1.9, 1.5, 9, tennis)
  )
}
const deck = (w: number, d: number) => {
  const ring = (k: number) =>
    floor(
      [
        [(-w / 2) * k - 0.3, (-d / 2) * k - 0.3],
        [(w / 2) * k + 0.3, (-d / 2) * k - 0.3],
        [(w / 2) * k + 0.3, (d / 2) * k + 0.3],
        [(-w / 2) * k - 0.3, (d / 2) * k + 0.3],
      ],
      -0.35,
      '',
    ).p
  return (
    `<polygon points="${ring(1.16)}" fill="var(--shelf)" opacity=".3"/><polygon points="${ring(1.06)}" fill="none" stroke="var(--foam)" stroke-width="2"/>` +
    faces([
      ...box(-w / 2, -d / 2, -0.35, w, d, 0.35, '#b98556'),
      ...Array.from({ length: Math.round(w / 0.75) - 1 }, (_, i) =>
        floor(
          [
            [-w / 2 + (i + 1) * 0.75, -d / 2],
            [-w / 2 + (i + 1) * 0.75 + 0.06, -d / 2],
            [-w / 2 + (i + 1) * 0.75 + 0.06, d / 2],
            [-w / 2 + (i + 1) * 0.75, d / 2],
          ],
          0,
          '#8f6340',
        ),
      ),
    ])
  )
}
const cake = (x: number, y: number, r = 0.42) =>
  faces([...cyl(x, y, r, 0, 0.34, '#d08a3c'), floor(circle(x, y, r * 0.72, 8), 0.345, '#e9b063'), floor(circle(x, y, r * 0.3, 6), 0.35, '#b8722c')])
// Each burst is one picture that grows and fades, so the browser never redraws its rays.
const burst = (x: number, y: number, size: number, color: string, delay: number) => {
  const rays = Array.from({ length: 16 }, (_, i) => {
    const at = (r: number) => `${(Math.cos((i / 8) * Math.PI) * r).toFixed(1)} ${(Math.sin((i / 8) * Math.PI) * r).toFixed(1)}`
    const end = i % 2 ? 63 : 90
    return `M${at(end * 0.5)}L${at(end)}M${at(end * 1.1)}h.01`
  }).join('')
  return `<svg class="burst" viewBox="-104 -104 208 208" style="left:${x}%;top:${y}%;width:${size}%;--d:${delay}s;color:${color}"><path d="${rays}"/></svg>`
}
const bat =
  '<svg viewBox="-16 -8 32 16"><path d="M0-3l2-3 1 3c4-4 8-4 13-2-3 1-4 4-4 6-3-2-5-1-6 1-2-1-4 0-6 4-2-4-4-5-6-4-1-2-3-3-6-1 0-2-1-5-4-6 5-2 9-2 13 2l1-3z" fill="currentColor"/></svg>'
const moon = (c: string, c2: string) =>
  `<svg class="moon" viewBox="-110 -110 220 220"><circle r="105" fill="${c}" opacity=".12"/><circle r="84" fill="${c}" opacity=".16"/><circle r="66" fill="${c}"/><g fill="${c2}" opacity=".5"><circle cx="-22" cy="-20" r="13"/><circle cx="20" cy="8" r="17"/><circle cx="-16" cy="30" r="9"/><circle cx="26" cy="-34" r="7"/></g></svg>`
const floatLamp = (i: number, x: number, y: number) =>
  `<svg class="afloat" style="left:${x}%;top:${y}%;--d:${Math.round(-i * 9) / 10}s" viewBox="-20 -26 40 40">${ring(0, -4, 20, '#ffb347')}<path d="M-13 4L-8 9H8L13 4 7 2 0 5-7 2Z" fill="#f472b6"/><path d="M-6 3V-8H6V3L0 5Z" fill="#ffd27a"/><path d="M0 5V-8H6V3Z" fill="#f59e42"/></svg>`
const bunting = `<svg class="bunting" viewBox="0 0 1000 120" preserveAspectRatio="none">${[0, 1]
  .map((r) => {
    const y = (t: number) => 4 + r * 10 + Math.sin(t * Math.PI) * (58 - r * 26)
    return (
      `<path d="M0 ${y(0)}${Array.from({ length: 41 }, (_, i) => `L${i * 25} ${y(i / 40).toFixed(1)}`).join('')}" fill="none" stroke="#e2e8f0" stroke-width="1.5" opacity=".7"/>` +
      Array.from({ length: 24 }, (_, i) => {
        const t = (i + 0.5) / 24,
          x = t * 1000
        return `<path d="M${x - 13} ${y(t - 0.013).toFixed(1)}L${x + 13} ${y(t + 0.013).toFixed(1)}L${x} ${(y(t) + 26).toFixed(1)}Z" fill="${FLAGS[(i + r * 2) % 5]}"/>`
      }).join('')
    )
  })
  .slice(0, 1)
  .join('')}</svg>`
const starBig = () => {
  const [a, b] = iso(0, -0.2, 2.5)
  return (
    faces([...box(-0.7, -0.6, 0, 1.4, 1, 0.3, '#ef4444'), ...box(-0.06, -0.25, 0.3, 0.12, 0.12, 1.2, '#a9774f')]) +
    `<g>${starLamp(0, -0.2, 2.5, 40)}</g>`
  )
}
const ICON: Record<SeasonKey, string> = {
  newyear: `<g stroke-width="2" stroke-linecap="round">${Array.from({ length: 8 }, (_, i) => {
    const a = (i * Math.PI) / 4
    const c = ['#fbbf24', '#f472b6', '#38bdf8', '#34d399'][i % 4]
    return `<path stroke="${c}" d="M${(12 + Math.cos(a) * 4).toFixed(1)} ${(12 + Math.sin(a) * 4).toFixed(1)}L${(12 + Math.cos(a) * (i % 2 ? 8 : 10)).toFixed(1)} ${(12 + Math.sin(a) * (i % 2 ? 8 : 10)).toFixed(1)}"/>`
  }).join('')}</g><circle cx="12" cy="12" r="1.8" fill="#fde68a"/>`,
  tet: `${Array.from({ length: 5 }, (_, i) => `<ellipse cx="12" cy="6.3" rx="4" ry="4.6" fill="${i % 2 ? '#fbbf24' : '#fcc93a'}" stroke="#d9930a" stroke-width=".5" transform="rotate(${i * 72} 12 12)"/>`).join('')}<circle cx="12" cy="12" r="2.4" fill="#dc2626"/><g fill="#fff3b0">${Array.from({ length: 5 }, (_, i) => `<circle cx="12" cy="8.6" r=".7" transform="rotate(${36 + i * 72} 12 12)"/>`).join('')}</g>`,
  midautumn: `<circle cx="12" cy="12" r="10.4" fill="none" stroke="#fbbf24" stroke-width="1.3"/>${star2d(12, 12, 10.4, '#dc2626', '#f97352')
    .replace(/class="bright"/g, '')
    .replace(/style="--f:([^"]+)"/g, 'fill="$1"')}`,
  halloween: `<path d="M12 7V3.5c1 0 2-.4 2.6-1.2" stroke="#4d7c3a" stroke-width="2" fill="none" stroke-linecap="round"/><ellipse cx="7.4" cy="14" rx="5" ry="6.6" fill="#ea6f1e"/><ellipse cx="16.6" cy="14" rx="5" ry="6.6" fill="#ea6f1e"/><ellipse cx="12" cy="14" rx="5.4" ry="7" fill="#f98a35"/><path d="M7 11.8l2.6 2.4H5.8zM17 11.8l-2.6 2.4h3.8zM6.6 16.4c3 1.8 7.8 1.8 10.8 0-1 4-9.8 4-10.8 0z" fill="#3b1a06"/>`,
  christmas: `<path d="M10.600 19h2.800v3.500h-2.8z" fill="#8a5a3b"/><path d="M12 10l8 9.5H4z" fill="#15803d"/><path d="M12 6l6.300 8H5.700z" fill="#22a05a"/><path d="M12 2.5l4.600 6.3H7.400z" fill="#34c474"/><circle cx="9.5" cy="12.4" r="1.2" fill="#f87171"/><circle cx="14.3" cy="15.8" r="1.2" fill="#fbbf24"/><circle cx="8.3" cy="17.3" r="1.2" fill="#7dd3fc"/><path d="M12 .2l.9 1.7 1.9.3-1.3 1.4.300 1.9L12 4.7l-1.8.8.3-1.9L9.200 2.2l1.900-.3z" fill="#fbbf24"/>`,
  worldcup: `<circle cx="12" cy="12" r="10.5" fill="#2b8fe0"/><path d="M3 8Q6 2.5 11 2.5l-1 4-3 1.5.5 3-3 1zM7 13q4-.5 4 3l-2 5-3-3zM14 3.5q5 1 7.5 6l-3 .5-3-2-2-2zM14 10q4-1 5 2l-1 5-3 1-1.5-5z" fill="#3fbf6b"/><circle cx="17" cy="17" r="6.8" fill="#0b1020"/>${ball2d(17, 17, 6).replace(/class="season-tone" style="--f:#f8fafc"/, 'fill="#f8fafc"')}`,
  euro: `<path d="M3 3h18v5.500H3z" fill="#2563eb"/><path d="M6 3h3v5.500H6zM12 3h3v5.500h-3zM18 3h3v5.500h-3z" fill="#fff"/><path d="M3 8.5h5V21H3z" fill="#2563eb"/><path d="M3 11h5v2.500H3zM3 16h5v2.500H3z" fill="#fff"/><path d="M3.500 21v2M5.500 21v2M7.500 21v2" stroke="#93c5fd"/>${ball2d(15.5, 15.5, 6.5).replace(/class="season-tone" style="--f:#f8fafc"/, 'fill="#f8fafc" stroke="#64748b" stroke-width=".7"')}`,
  olympic: `<path d="M5 1.5h5l3.500 9H9zM19 1.5h-5l-3.5 9H15z" fill="#14b8a6"/><path d="M14 1.5h5l-2 5.2h-5z" fill="#0d9488"/><circle cx="12" cy="15.5" r="7.3" fill="#c98a10"/><circle cx="12" cy="15.2" r="6.7" fill="#fcd34d"/><path d="M12 11l1.300 2.7 3 .4-2.2 2.1.5 3L12 17.8l-2.6 1.4.5-3-2.2-2.1 3-.4z" fill="#c98a10"/>`,
}
const HANG: Record<SeasonKey, string[]> = {
  newyear: ['#fbbf24', '#f472b6', '#38bdf8', '#34d399'].map(
    (c) =>
      `<path d="M0 0v7" stroke="#64748b"/>${ring(0, 13, 15, c)}<circle cy="13" r="6" fill="${c}"/><rect x="-2.5" y="4.5" width="5" height="4" rx="1" fill="#94a3b8"/>`,
  ),
  tet: [0, 1].flatMap((i) => [
    `<path d="M0 0v8" stroke="#fbbf24"/>${ring(0, 20, 24, '#ff5a3c')}<rect x="-5" y="8" width="10" height="3" fill="#fbbf24"/><ellipse cy="20" rx="12" ry="9.5" fill="#e5352b"/><ellipse cy="20" rx="6" ry="9.5" fill="none" stroke="#ff9f7a" stroke-width="1"/><path d="M0 10.5v19" stroke="#ff9f7a"/><rect x="-5" y="29" width="10" height="3" fill="#fbbf24"/><path d="M-3 32v8M0 32v11M3 32v8" stroke="#fbbf24" stroke-width="1.3"/>`,
    `<path d="M0 0v5" stroke="#fbbf24"/><g transform="translate(-9 3) scale(.75)">${i ? ICON.tet.replace(/#fbbf24|#fcc93a/g, '#f9a8c9').replace(/#d9930a/g, '#db5b93') : ICON.tet}</g>`,
  ]),
  midautumn: [0, 1].flatMap(() => [
    `<path d="M0 0v6" stroke="#fbbf24"/>${ring(0, 18, 24, '#ffb347')}<g transform="translate(-13 5) scale(1.08)">${ICON.midautumn}</g>`,
    `<path d="M0 0v6" stroke="#fbbf24"/>${ring(0, 13, 14, '#ffd76a')}<circle cy="13" r="6" fill="#ffe08a"/>`,
  ]),
  halloween: [0, 1].flatMap(() => [
    `<path d="M0 0v6" stroke="#f98a35"/>${ring(0, 18, 22, '#ff8a2b')}<g transform="translate(-12 4)">${ICON.halloween}</g>`,
    `<path d="M0 0v6" stroke="#64748b"/><g transform="translate(0 14) scale(.9)" color="#8b7bd8">${bat.replace(/<\/?svg[^>]*>/g, '')}</g>`,
  ]),
  christmas: ['#ef4444', '#fbbf24', '#22c55e', '#38bdf8'].map(
    (c) =>
      `<path d="M0 0v7" stroke="#86a894"/><rect x="-2.5" y="6" width="5" height="4" fill="#fde68a"/>${ring(0, 18, 18, c)}<circle cy="18" r="8.5" fill="${c}"/><path d="M-4.5 14.5a6 6 0 0 1 4-2.5" stroke="#fff" stroke-width="1.8" fill="none" stroke-linecap="round" opacity=".8"/>`,
  ),
  worldcup: FLAGS.slice(0, 4).map(
    (c, i) =>
      `<path d="M0 0v4" stroke="#e2e8f0"/>` +
      (i % 2 ? ball2d(0, 13, 9) : `<path d="M-13 3h26L0 30z" fill="${c}"/><path d="M-13 3h26l-2.9 6h-20.2z" fill="#fff" opacity=".4"/>`),
  ),
  euro: SCARF.slice(0, 4).map(
    ([a, b]) =>
      `<path d="M-9-1h7v26h-7zM2-1h7v30H2z" fill="${a}"/><path d="M-9 4h7v4h-7zM-9 12h7v4h-7zM-9 20h7v3h-7zM2 5h7v4H2zM2 13h7v4H2zM2 21h7v4H2z" fill="${b}"/><path d="M-8 25v4M-5.5 25v4M-3 25v4M3 29v4M5.500 29v4M8 29v4" stroke="${a}"/>`,
  ),
  olympic: [0, 1, 2, 3].map((i) =>
    i === 1
      ? `<path d="M0 0v5" stroke="#5eead4"/>${hoopBall(0, 14, 9)}`
      : i === 3
        ? `<path d="M0 0v5" stroke="#5eead4"/>${volley(0, 14, 9)}`
        : `<path d="M-5 0l5 14L5 0" stroke="${i ? '#fb923c' : '#2dd4bf'}" stroke-width="4" fill="none"/>${disc(0, 20, 9, METAL[i ? 1 : 0]![0]!, METAL[i ? 1 : 0]![1]!)}`,
  ),
}
const onLamp: Record<SeasonKey, (x: number, y: number, n: number) => string> = {
  newyear: (x, y, n) => halo(x, y, 1.5, 26, '#ffd76a') + glow(bulb(x, y, 1.05, 0.52, 0.98, ['#fbbf24', '#f472b6', '#38bdf8'][n % 3]!)),
  tet: (x, y) => lantern(x, y, 1.35),
  midautumn: (x, y) => starLamp(x, y, 1.7, 18),
  halloween: (x, y) => halo(x, y, 1.35, 26, '#ff8a2b') + pumpkin(x + 0.05, y + 0.1, 0.6),
  christmas: (x, y, n) =>
    halo(x, y, 1.5, 24, '#ffe08a') + glow(bulb(x, y, 1.05, 0.5, 0.92, n % 2 ? '#22c55e' : '#ef4444')) + glow(cyl(x, y, 0.15, 1.95, 0.14, '#fde68a')),
  worldcup: (x, y, n) => pennant(x, y, FLAGS[n % 5]!, 2.7),
  euro: (x, y, n) => scarfPole(x, y, n),
  olympic: (x, y, n) => medalLamp(x, y, n),
}
const EXTRA: Partial<Record<SeasonKey, () => Partial<Record<IslandKey, string>>>> = {
  tet: () => ({
    portfolio: blossom(-2.75, 2.25, 1.5, '#fbbf24', '#fff3b0', 2) + blossom(2.9, -2.4, 1.3, '#f472a6', '#ffe4ef', 9),
    learn: blossom(2.4, -1.7, 1.1, '#fbbf24', '#fff3b0', 8) + blossom(-2.3, 1.5, 1.3, '#f472a6', '#ffe4ef', 3),
    blog: blossom(3, 0.2, 1, '#fbbf24', '#fff3b0', 7) + blossom(2.4, 2.1, 1.15, '#f472a6', '#ffe4ef', 4),
    crm: blossom(3, -2.5, 0.9, '#fbbf24', '#fff3b0', 5),
    playground: blossom(-3.2, -0.9, 0.9, '#f472a6', '#ffe4ef', 6),
    core: blossom(3.1, 1.2, 1.1, '#fbbf24', '#fff3b0', 11) + blossom(-3.6, 0, 1.05, '#f472a6', '#ffe4ef', 12),
  }),
  halloween: () => ({
    portfolio: pumpkin(-0.9, 3.2, 0.5) + pumpkin(0.9, 3.3, 0.36),
    blog: pumpkin(0.2, 3.3, 0.45),
    learn: pumpkin(0.9, 2.75, 0.42),
    core: pumpkin(2, 3.3, 0.5),
    buddio: pumpkin(0.4, 3.1, 0.46),
    tools: pumpkin(3.2, 2.9, 0.42),
  }),
  christmas: () => ({
    portfolio: gift(-0.9, 3, 0.55, '#ef4444', '#fde68a'),
    learn: gift(1.2, 2.3, 0.5, '#38bdf8', '#fff'),
    blog: gift(-0.2, 3.1, 0.5, '#ef4444', '#fff'),
    core: gift(1.6, 3.1, 0.6, '#a78bfa', '#fde68a') + gift(2.5, 3.2, 0.45, '#ef4444', '#fff'),
    buddio: gift(0.2, 2.9, 0.5, '#22c55e', '#fde68a'),
  }),
}
// The raft beside the islands, and again in the footer. `id` keeps the two apart.
const RAFT: Record<SeasonKey, (year: number, id: string) => string> = {
  newyear: (year, id) => deck(6.6, 1.9) + digits(String(year), -3, -0.3, 0.42, ['#fbbf24', '#f472b6', '#38bdf8', '#34d399']),
  tet: (year, id) =>
    deck(6.2, 3.2) +
    faces(box(0.75, -1.35, 0, 0.1, 0.1, 1.3, '#7c5a43')) +
    lantern(0.8, -1.3, 1.3, 0.95) +
    faces(cyl(-1.5, -0.3, 0.72, 0, 0.55, '#c2410c', 0.85)) +
    blossom(-1.5, -0.3, 1.75, '#fbbf24', '#fff6c2', 1) +
    chung(-0.75, 0.75) +
    chung(0.1, 0.75) +
    chung(-0.35, 0.75, 0.34) +
    // 2027 is a year of the goat.
    (year % 12 === 11 ? goat(1.35, 0.1) : ''),
  midautumn: (year, id) => deck(5, 3) + starBig() + cake(-1.5, 0.7) + cake(-0.55, 0.95) + cake(1.3, 0.75, 0.5) + lantern(2.05, -0.9, 0.35, 0.7),
  halloween: (year, id) => deck(5.4, 3) + pumpkin(-1.5, -0.5, 0.75) + pumpkin(0.35, -0.2, 1.05) + pumpkin(1.9, 0.5, 0.58) + pumpkin(-0.9, 0.9, 0.42),
  christmas: (year, id) =>
    deck(5.4, 3.2) +
    gift(-2, -0.8, 0.8, '#ef4444', '#fde68a') +
    snowPine(0, -0.3, 1.55) +
    gift(-1.5, 0.5, 0.7, '#38bdf8', '#fff') +
    gift(1.2, 0.3, 0.85, '#a78bfa', '#fde68a') +
    gift(0.3, 0.9, 0.5, '#22c55e', '#fff'),
  worldcup: (year, id) => deck(6.6, 4.4) + worldArt(id),
  euro: (year, id) => deck(6.8, 4.6) + stadium(),
  olympic: (year, id) => deck(7, 4.2) + podium(),
}

const CORD: Record<SeasonKey, string> = {
  newyear: '#f5c451',
  tet: '#f5c451',
  midautumn: '#f5c451',
  halloween: '#a98bd8',
  christmas: '#3fae72',
  worldcup: '#e2e8f0',
  euro: '#93c5fd',
  olympic: '#5eead4',
}

export const seasonIcon = (key: SeasonKey) => ICON[key]

export const islandDeco = (key: SeasonKey, island: IslandKey) => {
  const before = Object.keys(LAMPS).indexOf(island)
  return LAMPS[island].map(([x, y], i) => onLamp[key](x, y, before + i)).join('') + (EXTRA[key]?.()[island] ?? '')
}

export const seasonRaft = (key: SeasonKey, year: number, id: string) => RAFT[key](year, id)

// Cords from the castle to the other islands, in the units of VIEW.
const CORDS: [P2, P2, number][] = [
  [iso(-3.4, -3.3, 5.3), iso(-10.6, 0.4, 3.6), 30],
  [iso(1.55, -3.3, 5.3), iso(-3, -11.5, 4.2), 22],
  [iso(2.6, -11.5, 4.4), iso(9.9, -11, 4.6), 22],
  [iso(1.55, -0.95, 5.9), iso(10.9, -1.2, 9.3), 40],
  [iso(11.9, -1.2, 8.4), iso(10.6, -9, 3.2), 34],
  [iso(-3.7, 3.7, 3.2), iso(-1.8, 10.9, 5.5), 30],
  [iso(9.6, 9.6, 6.3), iso(2.6, 11.5, 5), 36],
  [iso(9.9, 9.5, 6.3), iso(12.4, 2, 3.4), 30],
]
export const seasonCords = (key: SeasonKey) =>
  CORDS.map(([a, b, dip], c) => {
    const count = Math.max(3, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 34))
    const things = Array.from({ length: count }, (_, i) => {
      const t = (i + 0.5) / count
      const x = a[0] + (b[0] - a[0]) * t
      const y = a[1] + (b[1] - a[1]) * t + 4 * dip * t * (1 - t)
      return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(.62)">${HANG[key][(i + c) % HANG[key].length]}</g>`
    }).join('')
    const middle = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 2 * dip].map((n) => n.toFixed(1)).join(' ')
    return `<path d="M${a.join(' ')}Q${middle} ${b.join(' ')}" fill="none" stroke="${CORD[key]}" stroke-width="${key === 'christmas' ? 2.6 : 1.5}"/>${things}`
  }).join('')

// Large pieces hanging from the header, at the two edges of the sea.
const DROPS = [
  { x: 2.6, length: 90, size: 2.1, item: 0 },
  { x: 5.6, length: 34, size: 1.5, item: 1 },
  { x: 87, length: 44, size: 1.5, item: 2 },
  { x: 92.5, length: 120, size: 2.4, item: 0 },
  { x: 97.5, length: 20, size: 1.7, item: 3 },
]
export const seasonDrops = (key: SeasonKey) =>
  DROPS.map(({ x, length, size, item }, i) => {
    const cord = (length / size).toFixed(1)
    return {
      x,
      size,
      key: i,
      art: `<path d="M0 0V${cord}" stroke="${CORD[key]}"/><g transform="translate(0 ${cord})">${HANG[key][item % HANG[key].length]}</g>`,
    }
  })

// One arc of the garland over the footer, 260 by 62.
export const seasonSwag = (key: SeasonKey) =>
  `<path d="M0 4Q130 40 260 4" fill="none" stroke="${CORD[key]}" stroke-width="${key === 'christmas' ? 5 : 2}"/>` +
  [32, 97, 163, 228]
    .map(
      (x, i) =>
        `<g transform="translate(${x} ${(4 + Math.sin((x / 260) * Math.PI) * 18).toFixed(1)})"><g class="sway" style="--n:${i}">${HANG[key][i % HANG[key].length]}</g></g>`,
    )
    .join('')

const fireworks = `<div class="fireworks">${burst(56, 13, 14, '#fde68a', 0)}${burst(91, 16, 20, '#f9a8d4', 1.1)}${burst(96, 50, 13, '#7dd3fc', 2.2)}${burst(85, 34, 10, '#86efac', 2.9)}${burst(76, 12, 13, '#fca5a5', 1.8)}</div>`
const petals = () => {
  const rnd = random(3)
  const colors = ['#fbbf24', '#f9a8d4', '#fde047', '#f472b6']
  return `<div class="petals">${Array.from({ length: 26 }, (_, i) => `<i style="left:${(rnd() * 100).toFixed(1)}%;--t:${(11 + rnd() * 10).toFixed(1)}s;--d:${(-rnd() * 20).toFixed(1)}s;--x:${(rnd() * 160 - 60).toFixed(0)}px;--z:${(0.6 + rnd() * 0.7).toFixed(2)};color:${colors[i % 4]}"><svg viewBox="0 0 12 12"><path d="M6 0C10 3 11 8 6 12 1 8 2 3 6 0Z" fill="currentColor"/></svg></i>`).join('')}</div>`
}
const bats = [
  [84, 10, 1],
  [90, 24, 0.8],
  [79, 21, 0.65],
  [93, 62, 0.9],
  [45, 20, 0.7],
]
  .map(([x, y, z], i) => `<i class="bat" style="left:${x}%;top:${y}%;--z:${z};--d:${(-i * 1.3).toFixed(1)}s">${bat}</i>`)
  .join('')
const waterLamps = [
  [42, 14],
  [47, 62],
  [90, 48],
  [94, 12],
  [55, 78],
  [44, 38],
]
  .map(([x, y], i) => floatLamp(i, x!, y!))
  .join('')

// What fills the sea and the air around the islands. `back` lies under them.
export const seasonSky: Record<SeasonKey, () => { back?: string; front?: string }> = {
  newyear: () => ({ back: fireworks }),
  tet: () => ({ back: fireworks, front: petals() }),
  midautumn: () => ({ back: moon('#ffe9a8', '#e8c877'), front: waterLamps }),
  halloween: () => ({ back: moon('#ffb765', '#d98a3a'), front: bats }),
  christmas: () => ({ front: '<div class="snowfall"><span class="snow"></span><span class="snow near"></span></div>' }),
  worldcup: () => ({ back: fireworks + bunting }),
  euro: () => ({}),
  olympic: () => ({ back: fireworks }),
}
