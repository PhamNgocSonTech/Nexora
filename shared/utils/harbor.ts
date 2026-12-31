// The sea around the islands, in the same ground units as app/utils/iso.ts. Shared so that the
// server can check moves against the same map the browser sails on.
export type Point = [number, number]

export const SPEED = 5
export const HORN_COOLDOWN = 3000
export const SEND_EVERY = 100

const OUTER: Point[] = [[0, -12], [12, 0], [0, 12], [-12, 0], [12, 12], [-12, -12]]
const OUTER_RADIUS = 5.1
// The school is smaller, which leaves a way past it on both sides.
const SCHOOL: Point = [10.4, -10.4]
const SCHOOL_RADIUS = 4.4
// Islets of earlier projects, at the edge of the scene.
const ISLETS: Point[] = [[-19.5, -2], [-2, -19.5], [19.5, 2], [2, 19.5], [17.4, -6], [-9.75, 9.75]]
const ISLET_RADIUS = 2
const HARBOR_HALF = 5.3

// Scene edges on screen: x runs along (x - y), y along (x + y).
const inView = (x: number, y: number) => x - y >= -20 && x - y <= 25 && x + y >= -34 && x + y <= 36

export const isWater = (x: number, y: number) =>
  Number.isFinite(x) &&
  Number.isFinite(y) &&
  inView(x, y) &&
  !(Math.abs(x) < HARBOR_HALF && Math.abs(y) < HARBOR_HALF) &&
  OUTER.every(([ox, oy]) => Math.hypot(x - ox, y - oy) >= OUTER_RADIUS) &&
  Math.hypot(x - SCHOOL[0], y - SCHOOL[1]) >= SCHOOL_RADIUS &&
  ISLETS.every(([ox, oy]) => Math.hypot(x - ox, y - oy) >= ISLET_RADIUS)

const CELL = 0.6
const N = 95
const HALF = (N - 1) / 2
const at = (i: number): Point => [((i % N) - HALF) * CELL, (Math.floor(i / N) - HALF) * CELL]

// Routes keep a little off the shore, so a straight hop between two cells never clips an island.
const CLEARANCE = 0.3
const roomy = (x: number, y: number) =>
  [-CLEARANCE, CLEARANCE].every((d) => isWater(x + d, y) && isWater(x, y + d))

let grid: boolean[] | undefined
const water = () => (grid ??= Array.from({ length: N * N }, (_, i) => roomy(...at(i))))

function nearestCell([x, y]: Point): number {
  let best = -1
  let bestDistance = Infinity
  water().forEach((wet, i) => {
    if (!wet) return
    const [cx, cy] = at(i)
    const d = (cx - x) ** 2 + (cy - y) ** 2
    if (d < bestDistance) [best, bestDistance] = [i, d]
  })
  return best
}

export const nearestWater = (p: Point): Point => (isWater(...p) ? p : at(nearestCell(p)))

function clearLine(a: Point, b: Point) {
  const steps = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.2)
  for (let i = 1; i < steps; i++) {
    const k = i / steps
    if (!isWater(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k)) return false
  }
  return true
}

// Shortest way by water, as waypoints after `from`. A destination on land becomes the nearest shore.
export function findRoute(from: Point, to: Point): Point[] {
  const goal = nearestWater(to)
  if (clearLine(from, goal)) return [goal]

  const wet = water()
  const start = nearestCell(from)
  const end = nearestCell(goal)
  const [ex, ey] = at(end)
  const guess = (i: number) => Math.hypot(at(i)[0] - ex, at(i)[1] - ey)
  const cost = new Map([[start, 0]])
  const parent = new Map<number, number>()
  const open = new Map([[start, guess(start)]])

  while (open.size) {
    let current = -1
    let lowest = Infinity
    for (const [i, f] of open) if (f < lowest) [current, lowest] = [i, f]
    if (current === end) break
    open.delete(current)
    const col = current % N
    for (const dy of [-1, 0, 1])
      for (const dx of [-1, 0, 1]) {
        const next = current + dy * N + dx
        if ((!dx && !dy) || col + dx < 0 || col + dx >= N || !wet[next]) continue
        const g = cost.get(current)! + Math.hypot(dx, dy) * CELL
        if (g >= (cost.get(next) ?? Infinity)) continue
        cost.set(next, g)
        parent.set(next, current)
        open.set(next, g + guess(next))
      }
  }

  const cells: Point[] = [goal]
  for (let i: number | undefined = end; i !== undefined; i = parent.get(i)) cells.unshift(at(i))

  const route: Point[] = []
  let here = from
  let i = 0
  while (i < cells.length) {
    let far = i
    while (far + 1 < cells.length && clearLine(here, cells[far + 1]!)) far++
    here = cells[far]!
    route.push(here)
    i = far + 1
  }
  return route
}

// Moves as far as the shore allows, sliding along it instead of stopping dead.
export function step([x, y]: Point, dx: number, dy: number): Point {
  if (isWater(x + dx, y + dy)) return [x + dx, y + dy]
  if (isWater(x + dx, y)) return [x + dx, y]
  if (isWater(x, y + dy)) return [x, y + dy]
  return [x, y]
}

export type HarborBoat = { id: string; name: string; color: string; x: number; y: number; h: number }

export type ServerMessage =
  | { t: 'hi'; you: string; boats: HarborBoat[] }
  | { t: 'full' }
  | { t: 'join'; boat: HarborBoat }
  | { t: 'move'; id: string; x: number; y: number; h: number }
  | { t: 'horn'; id: string }
  | { t: 'leave'; id: string }

export type ClientMessage = { t: 'move'; x: number; y: number; h: number } | { t: 'horn' } | { t: 'ping' }
