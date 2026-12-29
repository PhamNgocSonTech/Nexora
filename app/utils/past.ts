import { blob, box, circle, cyl, floor, lamp, lit, loft, palm, poly, roundRect, scale, shade, slab, tree, wallL, type Face, type P2 } from './iso'
import type { Layer } from './islands'

// Earlier projects. In their own time they stand on the main sites; today they are islets at the edge.
export type PastIsland = {
  slug: string
  to: string
  color: string
  ground: string
  slot: P2
  rest: P2
  art: (color: string) => Layer[]
}

export const PAST_RISE = 0.6
export const PAST_COAST = blob(0, 0, 4.1, [0.03, 0.02])

const CREAM = '#f4ede1'
const SAND = '#f0d3a2'
const PINE = '#2fae7f'
const INK = '#334155'

const land = (ground: string): Layer => ({
  faces: [
    ...loft(PAST_COAST, -PAST_RISE, PAST_RISE, SAND, 0.96),
    floor(scale(PAST_COAST, 0.86), 0, ground),
  ],
})
const disc = (cx: number, cz: number, r: number, y: number, d: number, c: string) => slab(circle(cx, cz, r, 20), y, d, c)
const card = (x: number, y: number, c: string): Face[] => [...box(x, y, 0, 1.1, 1.1, 0.14, c), floor(circle(x + 0.55, y + 0.55, 0.28), 0.14, shade(c, 1.5))]

function browser(x: number, y: number, w: number, h: number, c: string): Face[] {
  const f = y + 0.22
  return [
    ...slab(roundRect(x, 0.12, w, h, 0.16), y, 0.22, CREAM),
    wallL(f, x + 0.12, h - 0.32, w - 0.24, 0.3, c),
    wallL(f, x + 0.25, h * 0.38, w * 0.4, h * 0.36, shade(c, 1.35)),
    wallL(f, x + w * 0.58, h * 0.62, w * 0.3, 0.12, INK),
    wallL(f, x + w * 0.58, h * 0.48, w * 0.24, 0.12, '#94a3b8'),
    wallL(f, x + 0.25, 0.36, w * 0.24, 0.24, c),
  ]
}

function bubble(x: number, z: number, w: number, h: number, y: number, c: string, dot: string): Face[] {
  const f = y + 0.45
  return [
    ...slab(roundRect(x, z, w, h, 0.5), y, 0.45, c),
    poly([[x + 0.5, f, z + 0.1], [x + 1.2, f, z + 0.1], [x + 0.4, f, z - 0.55]], shade(c, 0.82)),
    ...[0.25, 0.5, 0.75].map((k) => poly(circle(x + w * k, z + h / 2, 0.17, 12).map(([a, b]) => [a, f, b]), dot)),
  ]
}

export const PAST: PastIsland[] = [
  {
    slug: 'onstagrams',
    to: '/portfolio/onstagrams',
    color: '#f9a8d4',
    ground: '#c65a8a',
    slot: [-12, 0],
    rest: [-19.5, -2],
    art: () => [
      {
        faces: [
          ...tree(-2.9, -1.6, 0.8, PINE),
          ...box(-2.1, -1.3, 0, 4.2, 1.9, 2.5, '#f472b6'),
          ...box(-2.1, -1.3, 2.5, 4.2, 1.9, 0.4, '#fb923c'),
          ...box(-1.6, -0.9, 2.9, 1, 1, 0.4, CREAM),
          ...box(1, -0.8, 2.9, 0.6, 0.6, 0.22, '#ef4444'),
          ...disc(0, 1.3, 1, 0.6, 0.45, CREAM),
          ...disc(0, 1.3, 0.76, 1.05, 0.3, INK),
          ...disc(0, 1.3, 0.46, 1.35, 0.02, '#38bdf8'),
          ...box(-2.6, 1.6, 0, 1.4, 1.2, 0.1, CREAM),
          floor([[-2.45, 1.75], [-1.35, 1.75], [-1.35, 2.5], [-2.45, 2.5]], 0.1, '#60a5fa'),
          ...box(1.3, 1.7, 0, 1.3, 1.1, 0.1, CREAM),
          floor([[1.45, 1.85], [2.45, 1.85], [2.45, 2.5], [1.45, 2.5]], 0.1, '#fbbf24'),
        ],
      },
      { cls: 'blink', faces: lit([wallL(0.6, -1.7, 2, 0.6, 0.3, '#fde68a')]) },
    ],
  },
  {
    slug: 'pokemon-flip-card',
    to: '/portfolio/pokemon-flip-card',
    color: '#fca5a5',
    ground: '#4d8f6a',
    slot: [0, -12],
    rest: [-2, -19.5],
    art: () => [
      {
        faces: [-1, 0, 1].flatMap((r) =>
          [-1, 0, 1].flatMap((c) => (r === 0 && c === 0 ? [] : card(c * 1.45 - 0.55, r * 1.45 - 0.55, (r + c) % 2 ? '#ef4444' : '#f59e0b'))),
        ),
      },
      {
        cls: 'float',
        faces: [
          ...slab(roundRect(-0.7, 0.5, 1.4, 1.9, 0.2), -0.1, 0.16, CREAM),
          poly(circle(0, 1.45, 0.45, 16).map(([a, b]) => [a, 0.06, b]), '#34d399'),
        ],
      },
    ],
  },
  {
    slug: 'chit-chat',
    to: '/portfolio/chit-chat',
    color: '#86efac',
    ground: '#3f7f8f',
    slot: [12, 0],
    rest: [19.5, 2],
    art: () => [
      { faces: [...cyl(0, 0, 2.6, 0, 0.3, '#2b6273'), ...tree(2.8, -1.8, 0.8, PINE)] },
      { cls: 'float', faces: bubble(-2.6, 1.7, 3.5, 1.9, -1.1, '#4ade80', '#14532d') },
      { cls: 'float late', faces: bubble(-0.4, 0.75, 3, 1.5, 0.7, CREAM, '#64748b') },
    ],
  },
  {
    slug: 'dream-diary',
    to: '/portfolio/dream-diary',
    color: '#c4b5fd',
    ground: '#6b5aa8',
    slot: [0, 12],
    rest: [2, 19.5],
    art: () => [
      { glow: [[-2.4, 2.2, 1.5]] },
      {
        faces: [
          ...box(-2.7, -1.8, 0, 5.4, 3.6, 0.3, '#7c3aed'),
          ...box(-2.5, -1.6, 0.3, 2.42, 3.2, 0.4, CREAM),
          ...box(0.08, -1.6, 0.3, 2.42, 3.2, 0.4, CREAM),
          ...[-1.1, -0.5, 0.1, 0.7].flatMap((y) => [
            floor([[-2.1, y], [-0.4, y], [-0.4, y + 0.14], [-2.1, y + 0.14]], 0.7, '#a78bfa'),
            floor([[0.5, y], [2.1, y], [2.1, y + 0.14], [0.5, y + 0.14]], 0.7, '#a78bfa'),
          ]),
          ...lamp(-2.5, 2.3),
          ...palm(2.7, 2, 1.6),
        ],
      },
      { cls: 'float', faces: lit(disc(0.6, 3.6, 0.75, -1.2, 0.2, '#fef3c7')) },
    ],
  },
  {
    slug: 'landing',
    to: '/portfolio?loai=landing#du-an',
    color: '#93c5fd',
    ground: '#5a86a8',
    slot: [12, 12],
    rest: [9.75, -9.75],
    art: () => [
      {
        faces: [
          ...browser(-0.2, -2.3, 2.9, 2.9, '#5b7cff'),
          ...browser(-2.9, -0.8, 2.9, 2.5, '#f59e0b'),
          ...browser(-0.7, 1.1, 2.9, 2.1, '#14b8a6'),
          ...tree(-2.7, 1.9, 0.8, PINE),
        ],
      },
    ],
  },
  {
    slug: 'portfolio-v2',
    to: '/portfolio/portfolio-v2',
    color: '#a5b4fc',
    ground: '#5f63b8',
    slot: [-12, -12],
    rest: [-9.75, 9.75],
    art: () => {
      const f = -0.6
      return [
        {
          faces: [
            ...slab(roundRect(-2.7, 0.12, 5.4, 3.6, 0.25), -0.9, 0.3, CREAM),
            wallL(f, -2.5, 3.2, 5, 0.34, '#6d28d9'),
            poly(circle(-1.4, 2.3, 0.62, 20).map(([a, b]) => [a, f, b]), '#a78bfa'),
            wallL(f, -0.4, 2.5, 2.4, 0.2, INK),
            wallL(f, -0.4, 2.1, 1.7, 0.16, '#94a3b8'),
            ...[-2.3, -0.65, 1].map((x, i) => wallL(f, x, 0.5, 1.35, 1, ['#c4b5fd', '#93c5fd', '#fcd34d'][i]!)),
            ...lamp(2.6, 1.4),
            ...tree(-2.4, 1.6, 0.9, PINE),
            ...tree(-1.5, 2.4, 0.7, PINE),
          ],
        },
      ]
    },
  },
]

export const pastLayers = (p: PastIsland): Layer[] => [land(p.ground), ...p.art(p.color)]
