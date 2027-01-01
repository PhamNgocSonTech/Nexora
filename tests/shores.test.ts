import { describe, expect, it } from 'vitest'
import { COASTS, ISLANDS, QUIET_WORLD, coastOf, type IslandKey } from '../app/utils/islands'
import { PAST_COAST } from '../app/utils/past'
import { MAX_SHORES, packShores } from '../app/utils/waterGl'
import { PAST } from '../app/utils/past'
import { fromShore, isletShore, landing, shoreOf, sunk } from '../app/utils/shores'

describe('the coastline the painted sea uses', () => {
  it.each(Object.keys(COASTS) as IslandKey[])('follows the drawn coast of %s', (key) => {
    const s = shoreOf(key, QUIET_WORLD)
    for (const [x, y] of COASTS[key]) expect(Math.abs(fromShore(s, s.x + x, s.y + y))).toBeLessThan(0.3)
  })

  it('follows the harbour at every size', () => {
    for (const rank of [0, 1, 2, 3, 4] as const) {
      const world = { ...QUIET_WORLD, rank }
      const s = shoreOf('core', world)
      for (const [x, y] of coastOf({ key: 'core' } as never, world)) expect(Math.abs(fromShore(s, x, y)), `rank ${rank}`).toBeLessThan(0.3)
    }
  })

  it('follows the islets of earlier projects, small or full size', () => {
    for (const size of [1, 0.42]) for (const [x, y] of PAST_COAST) expect(Math.abs(fromShore(isletShore('a', [3, 4], size), 3 + x * size, 4 + y * size))).toBeLessThan(0.3)
  })

  it('has room for every island, and hides the ones not there yet', () => {
    expect(1 + ISLANDS.length + PAST.length).toBeLessThanOrEqual(MAX_SHORES)
    const out = new Float32Array(MAX_SHORES * 4)
    packShores([sunk(shoreOf('blog', QUIET_WORLD))], out)
    expect(out[3]).toBeLessThan(0)
    expect(out[4]).toBe(999)
  })
})

it('drops flakes on the land, or says they fell in the water', () => {
  const s = shoreOf('portfolio', QUIET_WORLD)
  const spots = Array.from({ length: 300 }, () => landing(s, 1.3))
  expect(spots.some((p) => p.wet)).toBe(true)
  expect(spots.filter((p) => !p.wet).length).toBeGreaterThan(100)
  for (const p of Array.from({ length: 100 }, () => landing(s, 0.6))) expect(p.wet).toBe(false)
})
