import type { Rank } from '#shared/utils/timeline'
import {
  blob, box, circle, cyl, floor, kind, lamp, lit, loft, palm, poly, pyramid, roundRect, scale, shade, slab, tree, wallL, wallR, worker,
  type Face, type P2,
} from './iso'

export type IslandKey = 'core' | 'portfolio' | 'blog' | 'learn' | 'buddio' | 'playground' | 'tools' | 'crm'

export type Island = {
  key: IslandKey
  name: string
  tagline: string
  state: 'live' | 'beta' | 'building'
  to?: string
  color: string
  ground: string
  // Height of the ground above the sea.
  rise: number
  // Building islands only: 0 to 1, how much of the structure stands.
  progress?: number
  x: number
  y: number
}

export const CORE: Island = {
  key: 'core',
  name: 'Nexora',
  tagline: 'Bến cảng nối mọi đảo. Vào xem trang này chạy thế nào.',
  state: 'live',
  to: '/how-it-works',
  color: '#34d399',
  ground: '#1f8f6d',
  rise: 1.3,
  x: 0,
  y: 0,
}

export const ISLANDS: Island[] = [
  {
    key: 'portfolio',
    name: 'Portfolio',
    tagline: 'Những dự án tôi đã làm, kể cả cái đã dừng.',
    state: 'live',
    to: '/portfolio',
    color: '#fbbf24',
    ground: '#c98a2b',
    rise: 0.9,
    x: 0,
    y: -12,
  },
  {
    key: 'blog',
    name: 'Blog',
    tagline: 'Ghi chép khi dựng Nexora: chọn gì, đánh đổi gì.',
    state: 'live',
    to: '/blog',
    color: '#38bdf8',
    ground: '#2b86b8',
    rise: 1.5,
    x: 12,
    y: 0,
  },
  {
    key: 'learn',
    name: 'Academy',
    tagline: 'Lộ trình Vue rồi tới Nuxt, kèm so sánh các phiên bản.',
    state: 'live',
    to: '/learn',
    color: '#fb923c',
    ground: '#5f9e6e',
    rise: 0.7,
    x: 10.4,
    y: -10.4,
  },
  {
    key: 'buddio',
    name: 'Buddio',
    tagline: 'App Windows cho tai nghe Sony: pin, chống ồn, điều khiển nhạc.',
    state: 'beta',
    to: '/portfolio/buddio',
    color: '#fb7185',
    ground: '#c2516a',
    rise: 0.5,
    x: 0,
    y: 12,
  },
  {
    key: 'playground',
    name: 'Playground',
    tagline: 'Chỗ thử ý tưởng, hỏng cũng không sao.',
    state: 'building',
    color: '#f0abfc',
    ground: '#a07a58',
    rise: 0.8,
    progress: 0.1,
    x: -12,
    y: 0,
  },
  {
    key: 'tools',
    name: 'Tools',
    tagline: 'Công cụ nhỏ tôi tự dùng hằng ngày.',
    state: 'building',
    color: '#a3e635',
    ground: '#8f98a8',
    rise: 1.1,
    progress: 0.1,
    x: 12,
    y: 12,
  },
  {
    key: 'crm',
    name: 'CRM',
    tagline: 'Quản lý khách hàng, chỉ mình tôi vào được.',
    state: 'building',
    color: '#818cf8',
    ground: '#a07a58',
    rise: 0.9,
    progress: 0.1,
    x: -12,
    y: -12,
  },
]

export const STATE_LABEL: Record<Island['state'], string> = {
  live: 'Đang chạy',
  beta: 'Bản beta',
  building: 'Đang xây',
}

export type World = {
  posts: number
  latestPostAt: string | null
  commits: { nexora: number | null; buddio: number | null }
  // How far the harbour in the middle has grown. Leave out for today's.
  rank?: Rank
}

export const QUIET_WORLD: World = { posts: 2, latestPostAt: null, commits: { nexora: 4, buddio: null } }

const PHASES = ['Mới dọn đất', 'Đang dựng khung', 'Đang xây tường', 'Sắp xong']

export function islandFact(i: Island, w: World): string {
  if (i.progress !== undefined) return PHASES[Math.min(3, Math.floor(i.progress * 4))]!
  if (i.key === 'blog') {
    const latest = w.latestPostAt
      ? `, mới nhất ${new Date(w.latestPostAt).toLocaleDateString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh', day: 'numeric', month: 'numeric' })}`
      : ''
    return `${w.posts} bài${latest}`
  }
  if (i.key === 'portfolio') return i.tagline
  if (i.key === 'learn') return '19 chương và 3 bài so sánh, từ JavaScript tới Nuxt'
  const commits = i.key === 'core' ? w.commits.nexora : w.commits.buddio
  if (commits === null) return i.key === 'core' ? 'Nơi mọi đảo kết nối' : 'App Windows cho tai nghe Sony'
  return `${commits} commit trong 30 ngày qua`
}

export type Layer =
  | { cls?: string; faces: Face[] }
  | { slot: 'beam' | 'jib' | 'buds' | 'crest'; fast?: boolean }
  | { glow: [number, number, number][] }

const CREAM = '#f4ede1'
const STEEL = '#94a3b8'
const PINE = '#2fae7f'
const SAND = '#f0d3a2'
const ROCK = '#6f809c'
const WOOD = '#a9774f'
const PATH = '#efe0c4'
const YELLOW = '#fbbf24'

const post = (x: number, y: number, h: number, c: string, z = 0) => box(x, y, z, 0.16, 0.16, h, c)
const window = (f: Face): Face => ({ ...f, lit: true })

export const COASTS: Record<IslandKey, P2[]> = {
  core: roundRect(-4.7, -4.7, 9.4, 9.4, 0.9),
  portfolio: roundRect(-4.2, -4.1, 8.4, 8.2, 2.7),
  blog: blob(0, 0, 4.25, [0.035, 0.02]),
  learn: blob(0, 0, 3.6, [0.03, 0.025]),
  buddio: circle(0, 0, 4.35, 30),
  playground: blob(0, 0, 4.2, [-0.04, 0.018]),
  tools: roundRect(-4, -4, 8, 8, 1.5, 1),
  crm: roundRect(-4, -3.9, 8, 7.8, 1.9),
}

const TODAY: Rank = 4
const HARBOR_COASTS: Record<Rank, P2[]> = {
  0: blob(0, 0, 2.3, [0.05, 0.03]),
  1: blob(0, 0, 3.4, [0.03, 0.02]),
  2: roundRect(-4, -4, 8, 8, 1.4),
  3: COASTS.core,
  4: COASTS.core,
}
const HARBOR_RISE: Record<Rank, number> = { 0: 0.35, 1: 0.5, 2: 0.9, 3: 1.3, 4: 1.5 }

// Where the lamps stand. Each occasion hangs something on them.
export const LAMPS: Record<IslandKey, P2[]> = {
  core: [[3.8, -3.6], [-3.7, 3.7], [3.8, 3.7]],
  portfolio: [[2.95, 0.7], [-1.5, 1.6]],
  blog: [[-2, 1], [1.3, 2.7]],
  learn: [[2.3, 1.1]],
  buddio: [[2.9, 1.9]],
  playground: [[2.8, -1.5]],
  tools: [[3, -2.8], [0.4, 3]],
  crm: [[-3.1, 2.3]],
}

export const coastOf = (i: Island, w: World = QUIET_WORLD) => (i.key === 'core' ? HARBOR_COASTS[w.rank ?? TODAY] : COASTS[i.key])
export const riseOf = (i: Island, w: World = QUIET_WORLD) => (i.key === 'core' ? HARBOR_RISE[w.rank ?? TODAY] : i.rise)

function pier(side: 'x+' | 'x-' | 'y+' | 'y-', edge: number, rise: number): Face[] {
  const z = 0.22 - rise
  const at = side.endsWith('+') ? edge - 0.3 : -edge - 0.75
  const deck = side.startsWith('x') ? box(at, -0.55, z, 1.05, 1.1, 0.16, WOOD) : box(-0.55, at, z, 1.1, 1.05, 0.16, WOOD)
  return deck
}

function land(i: Island): Face[] {
  const coast = COASTS[i.key]
  const h = i.rise
  const top = (k: number, c: string): Face => ({ ...floor(scale(coast, k), 0, c), kind: 'ground' })
  if (i.key === 'blog')
    return [
      ...pier('x-', 4.1, h),
      ...loft(coast, -h, h * 0.55, ROCK, 0.97),
      ...loft(scale(coast, 0.94), -h * 0.45, h * 0.45, shade(ROCK, 1.12), 0.96),
      top(0.89, i.ground),
    ]
  if (i.key === 'buddio')
    return [
      ...pier('y-', 4.1, h),
      ...loft(coast, -h, h, SAND, 0.95),
      ...kind('ground', cyl(0, 0, 3.45, 0, 0.14, i.ground)),
    ]
  const rim = i.state === 'building' ? (i.key === 'tools' ? STEEL : '#80603f') : SAND
  return [
    ...loft(coast, -h, h, rim, 0.97),
    top(0.9, i.ground),
    ...(i.key === 'portfolio' ? pier('y+', 4.1, h) : []),
    ...(i.key === 'learn' ? pier('y+', 3.45, h) : []),
  ]
}

// Half of the gallery's flat roof. Snow lies on its top only.
const slabRoof = (x: number, c: string): Face[] => {
  const faces = box(x, -3.2, 2.7, 2.9, 3.8, 0.4, c)
  return [...faces.slice(0, -1), ...kind('roof', faces.slice(-1))]
}

// What shows through the open roof: two walls with paintings and a lit floor.
const hall = (): Face[] => [
  floor([[-2.9, -2.9], [2.3, -2.9], [2.3, 0.3], [-2.9, 0.3]], 0.9, '#d9a86c'),
  wallR(-2.72, -2.72, 0.9, 2.84, 1.8, '#2f6d6a'),
  wallL(-2.72, -2.72, 0.9, 4.84, 1.8, '#7a5273'),
  wallR(-2.72, -2, 1.5, 1.4, 0.9, '#f8fafc'),
  wallL(-2.72, -2.1, 1.5, 1.3, 0.9, '#7dd3fc'),
  wallL(-2.72, 0.2, 1.5, 1.3, 0.9, '#fda4af'),
]
const rim = (x: number, y: number, w: number, d: number, t: number, z: number, c: string): Face[] => [
  floor([[x, y], [x + w, y], [x + w, y + t], [x, y + t]], z, c),
  floor([[x, y], [x + t, y], [x + t, y + d], [x, y + d]], z, c),
  floor([[x + w - t, y], [x + w, y], [x + w, y + d], [x + w - t, y + d]], z, c),
  floor([[x, y + d - t], [x + w, y + d - t], [x + w, y + d], [x, y + d]], z, c),
]

const GOLD = '#fbbf24'
const MARBLE = '#f3effc'

function harborLand(rank: Rank, ground: string): Face[] {
  const coast = HARBOR_COASTS[rank]
  const h = HARBOR_RISE[rank]
  const top = (k: number, c: string): Face => ({ ...floor(scale(coast, k), 0, c), kind: 'ground' })
  if (rank === 0) return [...loft(coast, -h, h, SAND, 0.94), top(0.7, '#8fae6a')]
  if (rank === 1) return [...pier('x+', 3.2, h), ...loft(coast, -h, h, SAND, 0.96), top(0.86, '#6fa56c'), ...pier('y+', 3.2, h)]
  const edge = rank === 2 ? 4 : 4.7
  const back = [...pier('x-', edge, h), ...pier('y-', edge, h)]
  const front = [...pier('x+', edge, h), ...pier('y+', edge, h)]
  if (rank === 2) return [...back, ...loft(coast, -h, h, '#9a8c7a'), top(0.92, '#4f9a74'), ...front]
  const yard: Face = { ...floor(roundRect(-4, 0.2, 8, 3.7, 0.4), 0, shade(ground, rank === 4 ? 0.72 : 0.8)), kind: 'ground' }
  if (rank === 3) return [...back, ...loft(coast, -h, h, '#a3b1c6'), top(0.93, ground), yard, ...front]
  return [
    ...back,
    ...loft(coast, -h, h * 0.62, '#b9aede'),
    ...loft(scale(coast, 1.012), -h * 0.38, h * 0.16, GOLD),
    ...loft(coast, -h * 0.22, h * 0.22, MARBLE),
    floor(scale(coast, 0.95), 0, GOLD),
    top(0.925, '#149a70'),
    floor(roundRect(-4.08, 0.12, 8.16, 3.86, 0.45), 0, GOLD),
    yard,
    ...front,
  ]
}

function container(x: number, y: number, z: number, w: number, c: string): Face[] {
  const ribs = Math.round(w / 0.4)
  return [
    ...box(x, y, z, w, 1, 0.95, c),
    ...Array.from({ length: ribs }, (_, i) => wallL(y + 1, x + 0.12 + i * 0.4, z + 0.12, 0.13, 0.7, shade(c, 0.66))),
    wallR(x + w, y + 0.48, z + 0.1, 0.05, 0.75, shade(c, 0.36)),
  ]
}

function scaffold(x: number, y: number, w: number, d: number, h: number, c: string): Face[] {
  return [
    ...post(x, y, h, c),
    ...post(x + w, y, h, c),
    ...post(x, y + d, h, c),
    ...box(x, y, h, w + 0.16, 0.14, 0.14, c),
    ...box(x, y, h, 0.14, d + 0.16, 0.14, c),
    ...post(x + w, y + d, h, c),
    ...box(x, y + d, h / 2, w, 0.12, 0.12, c),
    ...box(x + w, y, h / 2, 0.12, d, 0.12, c),
    ...box(x, y + d, h, w + 0.16, 0.14, 0.14, c),
    ...box(x + w, y, h, 0.14, d + 0.16, 0.14, c),
  ]
}

// Concrete shell that grows with progress; windows appear once the walls are high enough.
function shell(x: number, y: number, w: number, d: number, full: number, progress: number, c: string): Face[] {
  const h = 0.3 + full * progress
  return [
    ...box(x - 0.35, y - 0.35, 0, w + 0.7, d + 0.7, 0.25, STEEL),
    ...box(x, y, 0.25, w, d, h, c),
    floor([[x + 0.3, y + 0.3], [x + w - 0.3, y + 0.3], [x + w - 0.3, y + d - 0.3], [x + 0.3, y + d - 0.3]], 0.25 + h, shade(c, 0.72)),
    ...(h > 1.2 ? [0.5, 1.9].map((o) => window(wallL(y + d, x + o, 0.75, 0.8, 0.6, '#334155'))) : []),
  ]
}

const pile = (x: number, y: number, c: string): Face[] => [
  ...box(x, y, 0, 1.3, 0.3, 0.2, c),
  ...box(x, y + 0.34, 0, 1.3, 0.3, 0.2, c),
  ...box(x + 0.05, y + 0.17, 0.2, 1.3, 0.3, 0.2, c),
]

const CARGO = [YELLOW, '#34d399', '#38bdf8', '#fb7185', '#f4ede1', '#a78bfa']
// Back to front, bottom to top, so any number of containers stacks correctly.
const BERTHS: [number, number, number][] = [
  [-3.7, 0.5, 0], [-1.2, 0.5, 0], [-3.7, 0.5, 0.95], [-1.2, 0.5, 0.95],
  [-3.7, 1.75, 0], [-1.2, 1.75, 0], [-3.7, 1.75, 0.95],
  [1.3, 1.75, 0], [1.3, 1.75, 0.95],
]
const BERTH_ORDER = [4, 7, 5, 0, 1, 6, 8, 2, 3]

function cargo(commits: number): Face[] {
  const used = new Set(BERTH_ORDER.slice(0, commits))
  return BERTHS.flatMap(([x, y, z], i) => (used.has(i) ? container(x, y, z, 2.3, CARGO[i % CARGO.length]!) : []))
}

function house(x: number, y: number, roof: string, z = 0): Face[] {
  return [
    ...box(x, y, z, 1.25, 1.1, 0.8, CREAM),
    window(wallL(y + 1.1, x + 0.15, z + 0.25, 0.4, 0.36, '#fde68a')),
    wallL(y + 1.1, x + 0.75, z, 0.32, 0.58, '#5b4632'),
    window(wallR(x + 1.25, y + 0.35, z + 0.25, 0.4, 0.36, '#fde68a')),
    ...kind('roof', pyramid(x - 0.14, y - 0.14, z + 0.8, 1.53, 1.38, 0.72, roof)),
  ]
}

const PLOTS: [number, number, string][] = [
  [1.55, -1.7, '#f43f5e'], [1.75, 0.3, '#fb923c'], [-3.1, 1.2, '#38bdf8'], [-0.3, 1.75, '#f43f5e'], [-1.75, 1.9, '#a78bfa'],
]
const PLOT_ORDER = [3, 1, 0, 2, 4]

const camp = (): Layer[] => [
  { glow: [[0.7, 0.8, 1.3]] },
  {
    faces: [
      ...palm(-1.1, -0.9, 1.7),
      ...loft([[-0.7, -0.9], [0.9, -0.9], [0.9, 0.5], [-0.7, 0.5]], 0, 1.15, '#e2b07a', 0),
      ...box(0.5, 0.95, 0, 0.55, 0.14, 0.1, WOOD),
      ...box(0.7, 0.75, 0, 0.14, 0.55, 0.12, WOOD),
    ],
  },
  { cls: 'blink', faces: lit(loft(circle(0.77, 1, 0.2, 6), 0.12, 0.5, '#fb923c', 0)) },
]

const hamlet = (): Layer[] => [
  { glow: [[1.9, 1.7, 1.5]] },
  {
    faces: [
      ...tree(-2.2, -1.4, 0.9, PINE),
      ...tree(1.9, -1.9, 0.8, PINE),
      ...house(-1.3, -1.6, '#d97757'),
      ...house(0.6, -0.3, '#c98a4b'),
      floor([[-0.7, -0.4], [-0.1, -0.4], [0.5, 2.7], [-0.2, 2.7]], 0, PATH),
      ...box(-2.1, 0.7, 0, 0.9, 0.9, 0.7, WOOD),
      ...box(-1.9, 1.7, 0, 0.7, 0.7, 0.5, shade(WOOD, 1.2)),
      ...lamp(1.8, 1.8),
    ],
  },
]

// Top of the terrace the palace stands on.
const BASE = 1.27

const spire = (x: number, y: number, h: number, roof: string): Face[] => [
  ...cyl(x, y, 0.55, BASE, h, MARBLE),
  ...cyl(x, y, 0.66, BASE + h, 0.16, GOLD),
  ...kind('roof', loft(circle(x, y, 0.64), BASE + 0.16 + h, 1.35, roof, 0)),
  ...lit(cyl(x, y, 0.1, BASE + 1.5 + h, 0.22, '#fde68a')),
]

function palace(x: number, y: number): Face[] {
  const z = BASE
  const front = y + 2.5
  return [
    ...box(x, y, z, 2.7, 2.5, 2.4, MARBLE),
    ...lit([0.3, 1.8].map((o) => wallL(front, x + o, z + 1.1, 0.6, 0.85, '#fde68a'))),
    wallL(front, x + 1.05, z, 0.6, 1.15, '#7c3aed'),
    ...lit([0.35, 1.45].map((o) => wallR(x + 2.7, y + o, z + 1.1, 0.6, 0.85, '#fde68a'))),
    ...box(x - 0.12, y - 0.12, z + 2.4, 2.94, 2.74, 0.2, GOLD),
    ...box(x + 0.4, y + 0.35, z + 2.6, 1.9, 1.8, 1.3, MARBLE),
    ...lit([wallL(y + 2.15, x + 0.95, z + 2.95, 0.8, 0.65, '#fde68a'), wallR(x + 2.3, y + 0.85, z + 2.95, 0.8, 0.65, '#fde68a')]),
    ...box(x + 0.3, y + 0.25, z + 3.9, 2.1, 2, 0.18, GOLD),
    ...kind('roof', loft([[x + 0.45, y + 0.4], [x + 2.25, y + 0.4], [x + 2.25, y + 2.1], [x + 0.45, y + 2.1]], z + 4.08, 1.1, '#7c3aed', 0.18)),
    ...box(x + 1.18, y + 1.08, z + 5.18, 0.34, 0.34, 0.12, GOLD),
  ]
}

const RECENT = 7 * 86_400_000

const art: Record<IslandKey, (i: Island, w: World) => Layer[]> = {
  core: ({ color: c }, w) => {
    const rank = w.rank ?? TODAY
    if (rank === 0) return camp()
    if (rank === 1) return hamlet()
    const royal = rank === 4
    const rack = (x: number, y: number, h: number) => [
      ...box(x, y, 0, 1.7, 1.7, h, '#64748b'),
      ...Array.from({ length: Math.floor((h - 0.4) / 0.55) }, (_, i) =>
        wallL(y + 1.7, x + 0.2, 0.3 + i * 0.55, 1.3, 0.34, '#1e293b'),
      ),
    ]
    const leds = (x: number, y: number, h: number, odd: number) =>
      lit(
        Array.from({ length: Math.floor((h - 0.4) / 0.55) }, (_, i) => i)
          .filter((i) => i % 2 === odd)
          .map((i) => wallL(y + 1.7, x + 0.32 + (i % 3) * 0.3, 0.39 + i * 0.55, 0.3, 0.16, '#6ee7b7')),
      ).map((f) => ({ ...f, lit: false }))
    const store = (x: number, y: number, tiers: number, ring: string) =>
      Array.from({ length: tiers }, (_, i) => [
        ...cyl(x, y, 1.2, i * 0.9, 0.68, CREAM),
        ...(i < tiers - 1 || royal ? cyl(x, y, royal ? 1.24 : 1, i * 0.9 + 0.68, royal ? 0.12 : 0.22, ring) : []),
      ]).flat()
    if (rank === 2)
      return [
        { glow: [[2.9, -2.6, 1.6], [-2.9, 3, 1.6]] },
        { faces: [...rack(-2.9, -2.9, 3), ...house(0.2, -2.6, '#fb923c'), ...lamp(3, -2.8)] },
        { cls: 'blink', faces: leds(-2.9, -2.9, 3, 0) },
        { faces: [...store(1.9, 0, 2, c), ...cargo(2), ...lamp(-3, 3.1), ...tree(2.8, 2.4, 0.8, PINE)] },
      ]
    if (royal)
      return [
        { glow: [[-3.6, 3.6, 2], [3.7, -3.4, 2], [3.7, 3.6, 2], [-0.9, -0.9, 2.6]] },
        {
          faces: [
            ...loft(roundRect(-4.3, -4.3, 6.9, 4.3, 0.5), 0, 0.55, '#cfc4f0'),
            ...loft(roundRect(-4.3, -4.3, 6.9, 4.3, 0.5), 0.55, 0.12, GOLD),
            ...loft(roundRect(-4.1, -4.1, 6.5, 3.9, 0.45), 0.67, 0.5, MARBLE),
            ...loft(roundRect(-4.1, -4.1, 6.5, 3.9, 0.45), 1.17, 0.1, GOLD),
            ...spire(-3.4, -3.3, 2.6, '#7c3aed'),
            ...palace(-2.55, -3.75),
            ...spire(1.55, -3.3, 2.6, '#7c3aed'),
            ...spire(-3.4, -0.95, 1.5, '#7c3aed'),
            ...spire(1.55, -0.95, 1.5, '#7c3aed'),
            ...lamp(3.8, -3.6),
          ],
        },
        { slot: 'crest' },
        {
          faces: [
            ...store(3.1, -1.3, 2, GOLD),
            ...cargo(w.commits.nexora ?? 3),
            ...lamp(-3.7, 3.7),
            ...lamp(3.8, 3.7),
          ],
        },
      ]
    return [
      { glow: [[-3.6, 3.6, 1.7], [3.7, -3.4, 1.7], [3.7, 3.6, 1.7]] },
      { faces: [...rack(-3.5, -3.5, 4.8), ...rack(-1.4, -3.5, 3.6), ...lamp(3.8, -3.6)] },
      { cls: 'blink', faces: [...leds(-3.5, -3.5, 4.8, 0), ...leds(-1.4, -3.5, 3.6, 1)] },
      { cls: 'blink blink-b', faces: [...leds(-3.5, -3.5, 4.8, 1), ...leds(-1.4, -3.5, 3.6, 0)] },
      {
        faces: [
          ...[0, 1, 2].flatMap((i) => [
            ...cyl(2.2, -1.7, 1.2, i * 0.9, 0.68, CREAM),
            ...(i < 2 ? cyl(2.2, -1.7, 1, i * 0.9 + 0.68, 0.22, c) : []),
          ]),
          ...cargo(w.commits.nexora ?? 3),
          ...lamp(-3.7, 3.7),
          ...lamp(3.8, 3.7),
        ],
      },
    ]
  },

  portfolio: ({ color: c }) => [
    { glow: [[-0.75, 1.7, 1.5], [2.9, 0.9, 1.5]] },
    {
      faces: [
        floor([[-1.4, 0.3], [-0.2, 0.3], [0.5, 3.8], [-0.6, 3.8]], 0, PATH),
        floor(circle(2, 2, 1.25, 20), 0, PATH),
        ...tree(3.1, -2.6, 1.1, PINE),
        ...tree(-3.4, -2, 0.9, PINE),
        ...hall(),
        // All of the building but its flat top, which would close the hall.
        ...box(-2.9, -2.9, 0, 5.2, 3.2, 2.7, CREAM).slice(0, -1),
        ...rim(-2.9, -2.9, 5.2, 3.2, 0.18, 2.7, CREAM),
        wallL(0.3, -2.6, 0.6, 1.3, 1.6, '#fb7185'),
        wallL(0.3, -2.4, 0.8, 0.9, 0.7, '#fecdd3'),
        wallL(0.3, -1, 0, 0.9, 1.8, '#5b4632'),
        window(wallL(0.3, 0.25, 0.6, 1.7, 1.6, '#fde68a')),
        wallL(0.3, 1, 0.6, 0.1, 1.6, '#8a6a4a'),
        window(wallR(2.3, -2.4, 0.7, 0.9, 1.4, '#fde68a')),
        window(wallR(2.3, -1.1, 0.7, 0.9, 1.4, '#fde68a')),
      ],
    },
    // Two halves, so the roof can slide open when someone comes in.
    { cls: 'roof roof-l', faces: [...slabRoof(-3.2, c), ...lit(box(-2.1, -2.2, 3.1, 1.5, 1.5, 0.4, '#fef3c7'))] },
    { cls: 'roof roof-r', faces: [...slabRoof(-0.3, c), ...lit(box(0, -2.2, 3.1, 1.5, 1.5, 0.4, '#fef3c7'))] },
    {
      faces: [
        ...lamp(2.95, 0.7),
        ...lamp(-1.5, 1.6),
        ...tree(-2.9, 2.1, 0.95, PINE),
        ...tree(-2, 2.8, 0.75, PINE),
        ...box(1.4, 1.4, 0, 1.2, 1.2, 0.7, CREAM),
      ],
    },
    {
      cls: 'float',
      faces: [
        ...loft(circle(2, 2, 0.68, 4), 1.05, 0.68, '#fb7185', 1, 0),
        ...loft(circle(2, 2, 0.68, 4), 1.73, 0.68, '#fda4af', 0),
      ],
    },
  ],

  blog: ({ color: c, ground }, w) => {
    const used = new Set(PLOT_ORDER.slice(0, w.posts))
    const homes = (from: number, to: number) =>
      PLOTS.slice(from, to).flatMap(([x, y, roof], i) => (used.has(from + i) ? house(x, y, roof) : []))
    const fresh = w.latestPostAt !== null && Date.now() - Date.parse(w.latestPostAt) < RECENT
    const B = 1.1
    return [
      { glow: [[1.1, 2.6, 1.6], [-2.3, 0.9, 1.4]] },
      {
        faces: [
          ...loft(blob(-1.1, -1.2, 2.25, [0.03, 0.03], 18), 0, B, ROCK, 0.9),
          { ...floor(blob(-1.1, -1.2, 1.95, [0.03, 0.03], 18), B, shade(ground, 1.12)), kind: 'ground' },
          ...cyl(-1.1, -1.2, 1.35, B, 0.25, STEEL),
          ...cyl(-1.1, -1.2, 1.15, B + 0.25, 1.15, CREAM, 1.05),
          ...cyl(-1.1, -1.2, 1.05, B + 1.4, 1.05, c, 0.95),
          ...cyl(-1.1, -1.2, 0.95, B + 2.45, 1.05, CREAM, 0.86),
          ...cyl(-1.1, -1.2, 0.86, B + 3.5, 0.95, c, 0.78),
          ...cyl(-1.1, -1.2, 1.12, B + 4.45, 0.2, '#e2e8f0'),
        ],
      },
      { slot: 'beam', fast: fresh },
      {
        faces: [
          ...lit(cyl(-1.1, -1.2, 0.55, B + 4.65, 0.7, '#fef08a')),
          ...loft(circle(-1.1, -1.2, 0.82), B + 5.35, 0.8, '#f43f5e', 0),
          ...tree(2.6, -2.2, 0.75, PINE),
          ...homes(0, 2),
          ...tree(3.1, 0.1, 0.7, PINE),
          ...homes(2, 3),
          ...lamp(-2, 1),
          ...homes(3, 5),
          ...lamp(1.3, 2.7),
          ...tree(2.3, 2.3, 0.85, PINE),
        ],
      },
    ]
  },

  learn: ({ color: c }) => {
    // One page of the open book: low at the spine, high at the outer edge.
    const page = (side: 1 | -1): Face[] => {
      const at = (k: number, y: number, up = 0): [number, number, number] => [0.15 + side * 1.25 * k, y, 0.62 + 0.38 * k + up]
      return [
        poly([at(0, 2.35), at(1, 2.35), at(1, 2.35, -0.14), at(0, 2.35, -0.14)], shade(c, 0.8)),
        poly([at(0, 0.75), at(1, 0.75), at(1, 2.35), at(0, 2.35)], side < 0 ? '#ffffff' : '#ece5d8'),
        ...[1.05, 1.4, 1.75].map((y) => poly([at(0.2, y), at(0.82, y), at(0.82, y + 0.12), at(0.2, y + 0.12)], '#94a3b8')),
      ]
    }
    return [
      { glow: [[2.3, 1.5, 1.4]] },
      {
        faces: [
          ...tree(-2.7, -1.6, 0.8, PINE),
          ...tree(2.5, -1.8, 0.8, PINE),
          ...box(-2.1, -2.2, 0, 4.2, 1.9, 1.5, CREAM),
          ...kind('roof', pyramid(-2.3, -2.4, 1.5, 4.6, 2.3, 1.15, c)),
          ...[-1.8, 1].map((x) => window(wallL(-0.3, x, 0.55, 0.75, 0.6, '#fde68a'))),
          window(wallR(2.1, -1.6, 0.55, 0.75, 0.6, '#fde68a')),
          // The bell tower, with the door at its foot.
          ...box(-0.6, -0.9, 0, 1.2, 1, 2.7, shade(CREAM, 1.3)),
          wallL(0.1, -0.3, 0, 0.6, 0.95, '#7a4a2b'),
          ...lit([wallL(0.1, -0.24, 1.85, 0.48, 0.55, '#fef3c7')]),
          ...kind('roof', pyramid(-0.75, -1.05, 2.7, 1.5, 1.3, 1.1, c)),
          ...lamp(2.3, 1.1),
          ...box(-0.95, 0.85, 0, 2.2, 1.4, 0.46, STEEL),
          ...page(1),
          ...page(-1),
          ...tree(-2.3, 1.5, 0.65, PINE),
        ],
      },
    ]
  },

  buddio: ({ color: c }) => [
    { glow: [[2.6, 1.9, 1.5]] },
    {
      faces: [
        ...palm(-3.2, -1.7, 1.9),
        ...palm(2.7, -2.7, 2.3),
        ...loft(roundRect(-2.8, -1.7, 5.6, 4.2, 1.5), 0.14, 0.3, c),
      ],
    },
    {
      cls: 'lid-up',
      faces: [
        ...slab(roundRect(-2.3, 1.55, 4.6, 2.1, 0.9), -1.1, 0.5, CREAM),
        slab(roundRect(-1.95, 1.85, 3.9, 1.45, 0.6), -0.6, 0, '#6b6470').at(-1)!,
      ],
    },
    {
      faces: [
        ...loft(roundRect(-2.3, -0.6, 4.6, 2.6, 1.2), 0.44, 1.5, CREAM),
        floor(roundRect(-1.95, -0.3, 3.9, 2, 0.95), 1.94, '#6b6470'),
        floor(circle(-1, 0.7, 0.6), 1.94, '#2b2833'),
        floor(circle(1, 0.7, 0.6), 1.94, '#2b2833'),
      ],
    },
    { cls: 'blink', faces: [wallL(2, -0.25, 1.05, 0.5, 0.16, '#34d399')] },
    { slot: 'buds' },
    { cls: 'lid-down', faces: loft(roundRect(-2.3, -0.6, 4.6, 2.6, 1.2), 1.94, 0.8, shade(CREAM, 1.2), 0.9) },
    { faces: [...lamp(2.9, 1.9), ...palm(-2.6, 2.6, 1.5)] },
  ],

  playground: ({ color: c, progress = 0 }) => [
    { glow: [[2.7, -1.3, 1.6]] },
    {
      faces: [
        { ...floor(blob(-0.4, -0.5, 2.9, [0.03, 0.02], 22), 0, '#7a5b8c'), kind: 'ground' },
        ...tree(-3.3, -1.1, 0.8, PINE),
        ...lamp(2.8, -1.5),
        ...box(-2.4, -2.4, 0, 1.8, 1.8, 1.8, c),
        ...box(-0.4, -2.4, 0, 1.8, 1.8, 1.8, YELLOW),
      ],
    },
    {
      cls: 'site',
      faces: [
        ...box(-2.4, 0.2, 0, 1.5, 1.5, 1.5, '#38bdf8'),
        ...(progress > 0.4 ? box(-2.3, 0.3, 1.5, 1.3, 1.3, 1.3, '#fb7185') : []),
        ...cyl(1.2, 0.9, 0.95, 0, 0.8, '#fb7185'),
        ...cyl(1.2, 0.9, 0.62, 0.8, 0.6, CREAM),
        ...worker(-0.3, 1.5),
        ...pile(-0.9, 2.7, WOOD),
        ...worker(2.6, 2.1),
      ],
    },
    // Last, because it may come down in front of everything else.
    { cls: 'drop', faces: box(-1.5, -2.3, 1.8, 1.6, 1.6, 1.6, '#34d399') },
  ],

  tools: ({ color: c, progress = 0 }) => [
    { glow: [[2.9, -2.6, 1.6], [-0.6, 3, 1.5]] },
    {
      faces: [
        ...box(-3.1, -3.1, 0, 1.2, 1.2, 0.35, STEEL),
        ...box(-2.75, -2.75, 0.35, 0.5, 0.5, 4.3, c),
        ...Array.from({ length: 6 }, (_, i) => wallL(-2.25, -2.75, 0.6 + i * 0.68, 0.5, 0.2, shade(c, 0.5))),
        ...lamp(3, -2.8),
      ],
    },
    { slot: 'jib' },
    {
      faces: [
        ...shell(-1, -1.3, 3.4, 2.6, 2.6, progress, CREAM),
        ...scaffold(-1.3, -1.6, 4, 3.2, 2.7, YELLOW),
        ...container(-3.4, 0.6, 0, 1.5, c),
        ...worker(-2.6, 2.4),
        ...pile(-1.6, 2.6, WOOD),
        ...lamp(0.4, 3),
        ...worker(1.7, 2.7),
      ],
    },
  ],

  crm: ({ color: c, progress = 0 }) => [
    { glow: [[-3, 2.4, 1.6]] },
    {
      faces: [
        ...tree(3.1, -2.7, 0.8, PINE),
        ...shell(-2.1, -2.2, 4.2, 3.4, 3, progress, CREAM),
        ...(progress < 0.5 ? box(-1.6, -1.8, 0.58, 1.6, 1.4, 0.9, c) : []),
        ...scaffold(-2.4, -2.5, 4.8, 4, 3, YELLOW),
        ...lamp(-3.1, 2.3),
        ...box(1.5, 2.6, 0, 1.5, 0.22, 0.45, YELLOW),
        ...pile(-1.9, 2.5, WOOD),
        ...worker(0.4, 2.6),
      ],
    },
  ],
}

export const islandLayers = (i: Island, w: World = QUIET_WORLD): Layer[] => [
  { faces: i.key === 'core' ? harborLand(w.rank ?? TODAY, i.ground) : land(i) },
  ...art[i.key](i, w),
]
