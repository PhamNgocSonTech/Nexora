import { HORN_COOLDOWN, isWater, nearestWater, SPEED, type ClientMessage, type HarborBoat, type Point } from '../../shared/utils/harbor'

const NAMES = [
  'Cá Nục', 'Cá Cơm', 'Cá Thu', 'Cá Ngừ', 'Cá Bống', 'Cá Chuồn', 'Cá Mòi', 'Cá Hồng', 'Cá Đuối', 'Cá Heo',
  'Mực Ống', 'Mực Lá', 'Bạch Tuộc', 'Tôm Hùm', 'Tôm Tít', 'Cua Gạch', 'Ghẹ Xanh', 'Sao Biển', 'Rùa Biển', 'Ốc Hương',
  'Sò Điệp', 'Hải Âu', 'San Hô', 'Cá Ngựa',
]
const COLORS = ['#f472b6', '#facc15', '#4ade80', '#fb923c', '#c084fc', '#f87171', '#22d3ee', '#e2e8f0']
// Open water that no building hides, so newcomers can spot their boat.
const BERTHS: Point[] = [[5, 21], [21, 5], [-4, -20], [-20, -4], [17, -2], [-2, 17], [2, -17], [-17, 2]]

export const CAPACITY = 40
export const SILENCE_LIMIT = 70_000
const MAX_MESSAGE = 200
const MESSAGES_PER_SECOND = 25

type Sailor = HarborBoat & { movedAt: number; heardAt: number; hornAt: number; windowAt: number; count: number }

const round = (n: number) => Math.round(n * 100) / 100
const publicBoat = ({ id, name, color, x, y, h }: Sailor): HarborBoat => ({ id, name, color, x, y, h })

export function parseMessage(text: string): ClientMessage | null {
  if (text.length > MAX_MESSAGE) return null
  try {
    const m = JSON.parse(text)
    if (m?.t === 'ping' || m?.t === 'horn') return { t: m.t }
    if (m?.t === 'move' && [m.x, m.y, m.h].every(Number.isFinite)) return { t: 'move', x: m.x, y: m.y, h: m.h }
  } catch {
    return null
  }
  return null
}

// Every boat afloat, kept in memory only. Nothing here identifies a visitor.
export class Harbor {
  private boats = new Map<string, Sailor>()

  get size() {
    return this.boats.size
  }

  list = () => [...this.boats.values()].map(publicBoat)

  join(id: string, now: number, pick = Math.random): HarborBoat | null {
    if (this.boats.size >= CAPACITY) return null
    const taken = new Set([...this.boats.values()].map((b) => b.name))
    const free = NAMES.filter((n) => !taken.has(n))
    const base = free.length ? free : NAMES.map((n) => `${n} ${this.boats.size + 1}`)
    const choose = <T>(from: T[]) => from[Math.floor(pick() * from.length)]!
    const [bx, by] = choose(BERTHS)
    const [x, y] = nearestWater([bx + (pick() - 0.5) * 2, by + (pick() - 0.5) * 2])
    const boat: Sailor = {
      id, name: choose(base), color: choose(COLORS), x: round(x), y: round(y), h: round(pick() * Math.PI * 2),
      movedAt: now, heardAt: now, hornAt: 0, windowAt: now, count: 0,
    }
    this.boats.set(id, boat)
    return publicBoat(boat)
  }

  // Returns the message to pass on to the others, or null when there is nothing to tell them.
  receive(id: string, message: ClientMessage, now: number) {
    const boat = this.boats.get(id)
    if (!boat) return null
    if (now - boat.windowAt >= 1000) [boat.windowAt, boat.count] = [now, 0]
    if (++boat.count > MESSAGES_PER_SECOND) return null
    boat.heardAt = now

    if (message.t === 'horn') {
      if (now - boat.hornAt < HORN_COOLDOWN) return null
      boat.hornAt = now
      return { t: 'horn' as const, id }
    }
    if (message.t !== 'move') return null

    // Allow for messages that bunch up on a slow connection, but not for teleporting.
    const reach = (SPEED * Math.min(now - boat.movedAt, 5000)) / 1000 + 2
    if (!isWater(message.x, message.y) || Math.hypot(message.x - boat.x, message.y - boat.y) > reach) return null
    boat.x = round(message.x)
    boat.y = round(message.y)
    boat.h = round(message.h % (Math.PI * 2))
    boat.movedAt = now
    return { t: 'move' as const, id, x: boat.x, y: boat.y, h: boat.h }
  }

  leave = (id: string) => this.boats.delete(id)

  silent = (now: number) => [...this.boats.values()].filter((b) => now - b.heardAt > SILENCE_LIMIT).map((b) => b.id)
}
