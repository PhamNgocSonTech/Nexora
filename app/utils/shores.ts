import type { Rank } from '#shared/utils/timeline'
import { COASTS, CORE, ISLANDS, riseOf, type IslandKey, type World } from './islands'
import { UNIT, iso, type P2 } from './iso'
import { PAST_RISE } from './past'

// Where the water ends, simple enough for a shader: a square with round corners, in ground units.
// With no square left it is a circle.
export type Shore = { id: string; x: number; y: number; half: number; corner: number; lift: number }

const SQUARE: Partial<Record<IslandKey, [half: number, corner: number]>> = { portfolio: [1.45, 2.7], tools: [2.5, 1.5], crm: [2.05, 1.9] }
const HARBOUR: Record<Rank, [half: number, corner: number]> = { 0: [0, 2.3], 1: [0, 3.4], 2: [2.6, 1.4], 3: [3.8, 0.9], 4: [3.8, 0.9] }
const roundness = (coast: P2[]) => coast.reduce((sum, [x, y]) => sum + Math.hypot(x, y), 0) / coast.length

export const shoreOf = (key: IslandKey, world: World): Shore => {
  const island = key === 'core' ? CORE : ISLANDS.find((i) => i.key === key)!
  const [half, corner] = key === 'core' ? HARBOUR[world.rank ?? 4] : (SQUARE[key] ?? [0, roundness(COASTS[key])])
  return { id: key, x: island.x, y: island.y, half, corner, lift: riseOf(island, world) * UNIT }
}
export const isletShore = (id: string, [x, y]: P2, size: number): Shore => ({ id, x, y, half: 0, corner: 4.05 * size, lift: PAST_RISE * UNIT * size })
// Under water: kept in the list so it can rise and sink instead of blinking.
export const sunk = (s: Shore): Shore => ({ ...s, half: 0, corner: -4 })

// How far a point is from the shore; below zero on land.
export const fromShore = (s: Shore, x: number, y: number) =>
  Math.hypot(Math.max(0, Math.abs(x - s.x) - s.half), Math.max(0, Math.abs(y - s.y) - s.half)) - s.corner

// A random spot on the ground of an island (`reach` 1 is the shore), as it looks on screen.
export function landing(s: Shore, reach: number, random = Math.random) {
  const angle = random() * Math.PI * 2
  const r = Math.sqrt(random()) * (s.half + s.corner) * reach
  const [x, y] = [s.x + Math.cos(angle) * r, s.y + Math.sin(angle) * r]
  const wet = fromShore(s, x, y) > 0
  const [sx, sy] = iso(x, y)
  return { x: sx, y: wet ? sy : sy - s.lift, wet }
}
