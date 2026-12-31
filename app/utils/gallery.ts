import { box, floor, iso, lamp, lit, loft, palm, shade, tree, UNIT, wallL, wallR, type Face, type P2, type P3 } from './iso'

// The room inside the Portfolio island: one folded wall, each fold a corner. The camera sees both
// walls of every corner, so nothing ever hangs out of sight.
const WALL = 7
const TALL = 5.4
const KX = UNIT * 0.866

// 'l' rises towards the corner, 'r' falls away from it.
export type Side = 'l' | 'r'
export type Live = 'boats' | 'posts' | 'nexora'

export type Hanging = {
  key: string
  // A project of the portfolio. Left out when it is not published.
  slug?: string
  to: string
  // Only for work that is not a project of its own.
  title?: string
  year?: number
  note: string
  live?: Live
  side: Side
  // Distance from the wall's left edge and from the floor, then size, in floor units.
  u: number
  z: number
  w: number
  h: number
}

export type Corner = { key: string; name: string; title: string; text: string; wall: string; thread?: boolean; hangings: Hanging[] }

const project = (slug: string, note: string, side: Side, u: number, z: number, w: number, h: number, live?: Live): Hanging => ({
  key: slug, slug, to: `/portfolio/${slug}`, note, side, u, z, w, h, live,
})

export const CORNERS: Corner[] = [
  {
    key: 'live',
    name: 'Nhiều người cùng lúc',
    title: 'Nhiều người, cùng một lúc',
    text: 'Người này làm gì thì người kia phải thấy ngay. Năm 2023 đó là tin nhắn trong phòng chat, bây giờ là những con thuyền trên biển.',
    wall: '#2f6d6a',
    thread: true,
    hangings: [
      project('chit-chat', 'Phòng chat nhóm, tin nhắn đi qua Socket.io.', 'l', 0.8, 1.35, 5, 3.3),
      {
        key: 'boats', to: '/', title: 'Thuyền ở Nexora', year: 2026, live: 'boats',
        note: 'Mỗi khách ghé trang chủ là một chiếc thuyền, thấy nhau qua WebSocket.',
        side: 'r', u: 1.2, z: 1.35, w: 5, h: 3.3,
      },
    ],
  },
  {
    key: 'writing',
    name: 'Viết và đăng bài',
    title: 'Có chỗ để viết',
    text: 'Trước đây Firebase lo giúp phần dữ liệu và đăng nhập. Lần này bài viết nằm trong PostgreSQL do tôi tự dựng.',
    wall: '#7a5273',
    thread: true,
    hangings: [
      project('dream-diary', 'Blog có tài khoản và trang quản trị, dùng Firebase.', 'l', 0.8, 1.35, 5, 3.3),
      {
        key: 'posts', to: '/blog', title: 'Blog Nexora', year: 2026, live: 'posts',
        note: 'Bài viết lưu trong PostgreSQL, dựng sẵn trên server.',
        side: 'r', u: 1.2, z: 1.35, w: 5, h: 3.3,
      },
    ],
  },
  {
    key: 'self',
    name: 'Giới thiệu bản thân',
    title: 'Tự giới thiệu, lần nữa',
    text: 'Bản trước là một trang portfolio. Bản này là cả một quần đảo, và bạn đang đứng trong một đảo của nó.',
    wall: '#9a6238',
    thread: true,
    hangings: [
      project('portfolio-v2', 'Trang portfolio trước Nexora, viết bằng Vue 3.', 'l', 0.8, 1.35, 5, 3.3),
      project('nexora', 'Nuxt 4, PostgreSQL và rất nhiều SVG.', 'r', 1.2, 1.35, 5, 3.3, 'nexora'),
    ],
  },
  {
    key: 'practice',
    name: 'Góc luyện tay',
    title: 'Góc luyện tay',
    text: 'Làm chung với nhóm, viết game, dựng trang từ Figma. Trên bệ là Buddio, app Windows tôi đang làm.',
    wall: '#4f5f93',
    hangings: [
      project('onstagrams', 'Mạng xã hội chia sẻ ảnh, làm theo nhóm bằng React.', 'l', 0.6, 1.7, 3.3, 2.1),
      project('pokemon-flip-card', 'Game lật thẻ tìm cặp.', 'l', 4.4, 1.9, 2, 1.4),
      project('real-estate', 'Trang giới thiệu công ty bất động sản.', 'r', 0.6, 3.05, 2.6, 1.7),
      project('elearning', 'Trang giới thiệu nền tảng học trực tuyến.', 'r', 3.7, 3.05, 2.6, 1.7),
      project('lesson', 'Trang giới thiệu khóa học.', 'r', 0.6, 0.85, 2.6, 1.7),
      project('personal-portfolio', 'Trang giới thiệu cho một nhà thiết kế.', 'r', 3.7, 0.85, 2.6, 1.7),
    ],
  },
]

// Stands on the plinth in the last corner: an app for Windows has no page to hang.
export const PLINTH = { slug: 'buddio', to: '/portfolio/buddio', note: 'App Windows cho tai nghe Sony, viết bằng Rust.' }

// Stands where the visitor comes in: a table with the CV on it.
export const DESK = { key: 'cv', to: '/cv' }
export const deskSheet = () => {
  const [x, y] = iso(4.1, 4.15, 0.95 + 1.9)
  return { left: units(x - STAGE.x), top: units(y - STAGE.y), width: units(1.4 * UNIT), height: units(1.9 * UNIT), transform: 'matrix(0.866, 0.5, 0, 1, 0, 0)' }
}
const deskFaces = (): Face[] => [
  ...box(3.3, 3.5, 0, 0.35, 1.5, 0.8, '#5b4636'),
  ...box(5.75, 3.5, 0, 0.35, 1.5, 0.8, '#5b4636'),
  ...box(3.1, 3.4, 0.8, 3.2, 1.7, 0.15, '#a9774f'),
  ...box(3.35, 4.0, 0.95, 0.42, 0.42, 0.08, '#475569'),
  ...box(3.52, 4.17, 1.03, 0.08, 0.08, 0.85, '#475569'),
  ...lit(box(3.36, 4.01, 1.88, 0.4, 0.4, 0.24, '#fef3c7')),
]

// What the stage shows, in the units of iso(). Everything placed on it is measured in hundredths of
// an em, so its font size alone decides how big the room is drawn.
export const STAGE = { x: -140, y: -132, w: 2 * WALL * KX * (CORNERS.length - 1) + 280, h: 350 }
export function units(n: number) {
  return `${+(n / 100).toFixed(4)}em`
}
export const cornerX = (n: number) => 2 * WALL * KX * n - STAGE.x

const corner = (n: number): P2 => [n * WALL, -n * WALL]
const onWall = (n: number, side: Side, u: number): P2 => {
  const [x, y] = corner(n)
  return side === 'l' ? [x, y + WALL - u] : [x + u, y]
}

// Lays a flat rectangle on a wall. Lengths along the wall and up it are both UNIT long.
export function hang(n: number, side: Side, u: number, z: number, w: number, h: number) {
  const [x, y] = iso(...onWall(n, side, u), z + h)
  return {
    left: units(x - STAGE.x),
    top: units(y - STAGE.y),
    width: units(w * UNIT),
    height: units(h * UNIT),
    transform: `matrix(0.866, ${side === 'l' ? -0.5 : 0.5}, 0, 1, 0, 0)`,
  }
}

const path = (pts: P3[]) => pts.map((p) => iso(...p).join(',')).join(' ')

// From the old work, over the corner, into the new one.
export const threadOf = (n: number) => {
  const [x, y] = corner(n)
  return {
    line: path([[x, y + 1.05, 3], [x, y, 3], [x + 0.85, y, 3]]),
    tip: path([[x + 0.72, y, 3.26], [x + 1.08, y, 3], [x + 0.72, y, 2.74]]),
  }
}

export const spotOf = (n: number, side: Side) => {
  const at = (u: number, z: number): P3 => [...onWall(n, side, u), z]
  return path([at(3.1, TALL), at(3.9, TALL), at(6.3, 0.5), at(0.7, 0.5)])
}

export const PLINTH_AT: P2 = [corner(CORNERS.length - 1)[0] + 4.3, corner(CORNERS.length - 1)[1] + 4.3]
const PLINTH_TOP = 1.2
export const plinthTop = () => {
  const [x, y] = iso(...PLINTH_AT, PLINTH_TOP)
  return { left: units(x - STAGE.x), top: units(y - STAGE.y) }
}

// s runs towards the viewer, d along the wall, both straight on screen.
const along = (s: number, d: number): P2 => [(s + d) / 2, (s - d) / 2]
const RISE = 1.2
export function shore(grow = 0): P2[] {
  const a = -WALL
  const b = 2 * WALL * CORNERS.length - WALL
  const g = grow
  return [
    along(3, a - 1.6 - g), along(8, a - 3 - g), along(12.6 + g, a - 1.8 - g * 0.7), along(15 + g, a + 2.4),
    along(15 + g, b - 2.4), along(12.6 + g, b + 1.8 + g * 0.7), along(8, b + 3 + g), along(3, b + 1.6 + g),
  ]
}
export const shoreline = (grow: number) => floor(shore(grow), -RISE, '').p

const WOOD = '#c99a63'
const TRIM = '#f4ede1'

function cornerFaces(n: number, wall: string): Face[] {
  const [x, y] = corner(n)
  const plank = (i: number): Face => floor([[x + i, y], [x + i + 0.04, y], [x + i + 0.04, y + WALL], [x + i, y + WALL]], 0, shade(WOOD, 0.86))
  return [
    floor([[x, y], [x + WALL, y], [x + WALL, y + WALL], [x, y + WALL]], 0, WOOD),
    ...[1, 2, 3, 4, 5, 6].map(plank),
    wallR(x, y, 0, WALL, TALL, shade(wall, 0.84)),
    wallL(y, x, 0, WALL, TALL, wall),
    wallR(x, y, 0, WALL, 0.28, shade(TRIM, 0.84)),
    wallL(y, x, 0, WALL, 0.28, TRIM),
    floor([[x - 0.4, y - 0.4], [x, y], [x, y + WALL], [x - 0.4, y + WALL - 0.4]], TALL, shade(TRIM, 0.94)),
    floor([[x - 0.4, y - 0.4], [x + WALL - 0.4, y - 0.4], [x + WALL, y], [x, y]], TALL, TRIM),
  ]
}

const bench = (n: number): Face[] => {
  const [x, y] = corner(n)
  return [...box(x + 3.6, y + 3.7, 0, 0.3, 0.8, 0.32, '#5b4636'), ...box(x + 5, y + 3.7, 0, 0.3, 0.8, 0.32, '#5b4636'), ...box(x + 3.4, y + 3.6, 0.32, 2.1, 1, 0.16, '#a9774f')]
}

export function roomFaces(): Face[] {
  const last = CORNERS.length - 1
  const outer = 2 * WALL * CORNERS.length - WALL
  const joint = (n: number) => along(12.6, 2 * WALL * n - WALL)
  return [
    ...loft(shore(), -RISE, RISE, '#f0d3a2', 1),
    floor(shore(-0.5), 0, '#c98a2b'),
    ...CORNERS.flatMap((c, n) => cornerFaces(n, c.wall)),
    ...deskFaces(),
    ...CORNERS.slice(1, last).flatMap((_, n) => bench(n + 1)),
    ...box(PLINTH_AT[0] - 1.15, PLINTH_AT[1] - 1.15, 0, 2.3, 2.3, PLINTH_TOP, TRIM),
    ...palm(...along(8.4, -WALL - 1.1), 2.2),
    ...tree(...along(8.6, outer + 1.2), 1.1, '#2fae7f'),
    ...Array.from({ length: last }, (_, i) => lamp(...joint(i + 1))).flat(),
  ]
}

export const lampGlows = () => CORNERS.slice(1).map((_, i) => along(12.6, 2 * WALL * (i + 1) - WALL))

export const cornerOf = (slug: string | null | undefined) => {
  if (!slug) return -1
  if (slug === DESK.key) return 0
  return slug === PLINTH.slug ? CORNERS.length - 1 : CORNERS.findIndex((c) => c.hangings.some((h) => h.slug === slug))
}
