import { describe, it, expect } from 'vitest'
import { CORE, ISLANDS } from '~/utils/islands'
import { PAST } from '~/utils/past'
import { findRoute, isWater, nearestWater, step, type Point } from '../shared/utils/harbor'
import { CAPACITY, Harbor, parseMessage, SILENCE_LIMIT } from '../server/utils/harbor'

const T = 1_000_000

describe('sea map', () => {
  it('puts every island on land', () => {
    for (const i of [CORE, ...ISLANDS]) expect(isWater(i.x, i.y), i.key).toBe(false)
    for (const p of PAST) expect(isWater(...p.rest), p.slug).toBe(false)
  })

  it('finds a way by water between any two sides', () => {
    const corners: Point[] = [[6.2, -6.2], [6.2, 6.2], [-6.2, 6.2], [-6.2, -6.2], [17.5, 8], [-16.5, -6.5], [13.5, -5.5], [-5.5, 13.5]]
    for (const from of corners)
      for (const to of corners) {
        let here = from
        for (const next of findRoute(from, to)) {
          for (let k = 0; k <= 1; k += 0.05)
            expect(isWater(here[0] + (next[0] - here[0]) * k, here[1] + (next[1] - here[1]) * k)).toBe(true)
          here = next
        }
        expect(here).toEqual(to)
      }
  })

  it('stops at the shore when asked to sail onto land', () => {
    const end = findRoute([6.2, -6.2], [12, 0]).at(-1)!
    expect(isWater(...end)).toBe(true)
    expect(Math.hypot(end[0] - 12, end[1])).toBeLessThan(6.5)
  })

  it('slides along a shore instead of crossing it', () => {
    let boat: Point = [6.2, 0]
    for (let i = 0; i < 200; i++) boat = step(boat, -0.1, 0.05)
    expect(isWater(...boat)).toBe(true)
    expect(nearestWater(boat)).toBe(boat)
  })
})

describe('Harbor', () => {
  const afloat = () => {
    const harbor = new Harbor()
    const boat = harbor.join('a', T, () => 0)!
    return { harbor, boat }
  }

  it('gives each boat its own name and a spot on the water', () => {
    const harbor = new Harbor()
    const boats = Array.from({ length: 24 }, (_, i) => harbor.join(String(i), T)!)
    expect(new Set(boats.map((b) => b.name)).size).toBe(24)
    for (const b of boats) expect(isWater(b.x, b.y)).toBe(true)
  })

  it('turns boats away when full, and frees the spot when one leaves', () => {
    const harbor = new Harbor()
    for (let i = 0; i < CAPACITY; i++) harbor.join(String(i), T)
    expect(harbor.join('late', T)).toBeNull()
    harbor.leave('0')
    expect(harbor.join('late', T)).not.toBeNull()
  })

  it('passes on a fair move and rejects teleporting or landing', () => {
    const { harbor, boat } = afloat()
    expect(harbor.receive('a', { t: 'move', x: boat.x + 0.4, y: boat.y, h: 1 }, T + 100)).toMatchObject({ t: 'move', id: 'a' })
    expect(harbor.receive('a', { t: 'move', x: -6.2, y: -6.2, h: 0 }, T + 200)).toBeNull()
    expect(harbor.receive('a', { t: 'move', x: 0, y: 0, h: 0 }, T + 60_000)).toBeNull()
    expect(harbor.receive('ghost', { t: 'horn' }, T)).toBeNull()
  })

  it('limits the horn and floods of messages', () => {
    const { harbor, boat } = afloat()
    expect(harbor.receive('a', { t: 'horn' }, T)).not.toBeNull()
    expect(harbor.receive('a', { t: 'horn' }, T + 1000)).toBeNull()
    expect(harbor.receive('a', { t: 'horn' }, T + 3100)).not.toBeNull()
    const sent = Array.from({ length: 100 }, () => harbor.receive('a', { t: 'move', x: boat.x, y: boat.y, h: 0 }, T + 5000))
    expect(sent.filter(Boolean).length).toBeLessThanOrEqual(25)
  })

  it('notices boats that went silent', () => {
    const { harbor } = afloat()
    expect(harbor.silent(T + SILENCE_LIMIT)).toEqual([])
    expect(harbor.silent(T + SILENCE_LIMIT + 1)).toEqual(['a'])
  })
})

describe('parseMessage', () => {
  it('accepts only well-formed messages', () => {
    expect(parseMessage('{"t":"move","x":1,"y":2,"h":0,"name":"x"}')).toEqual({ t: 'move', x: 1, y: 2, h: 0 })
    for (const bad of ['', 'null', '[]', '{"t":"move","x":"1","y":2,"h":0}', '{"t":"move","x":1e999,"y":0,"h":0}', '{"t":"nope"}', `{"t":"horn","p":"${'a'.repeat(300)}"}`])
      expect(parseMessage(bad), bad).toBeNull()
  })
})
