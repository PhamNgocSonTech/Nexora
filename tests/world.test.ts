import { describe, it, expect } from 'vitest'
import { skyAt } from '~/composables/useSky'
import { CORE, ISLANDS, islandFact, islandLayers, QUIET_WORLD, type World } from '~/utils/islands'

const vietnam = (time: string) => Date.parse(`2026-12-29T${time}:00+07:00`)
const island = (key: string) => ISLANDS.find((i) => i.key === key)!
const faces = (i: typeof CORE, w: World) =>
  islandLayers(i, w).reduce((n, l) => n + ('faces' in l ? l.faces.length : 0), 0)

describe('skyAt', () => {
  it.each([
    ['00:00', 'night'], ['04:59', 'night'], ['05:00', 'dusk'], ['06:00', 'day'],
    ['16:59', 'day'], ['17:00', 'dusk'], ['18:29', 'dusk'], ['18:30', 'night'],
  ])('%s in Vietnam is %s', (time, sky) => expect(skyAt(vietnam(time))).toBe(sky))
})

describe('islands follow live data', () => {
  const world: World = { posts: 2, latestPostAt: '2026-11-30T14:30:00.000Z', commits: { nexora: 4, buddio: 17 } }

  it('states real numbers', () => {
    expect(islandFact(island('blog'), world)).toBe('2 bài, mới nhất 30/11')
    expect(islandFact(CORE, world)).toBe('4 commit trong 30 ngày qua')
    expect(islandFact(island('buddio'), world)).toBe('17 commit trong 30 ngày qua')
  })

  it('never invents a number when GitHub is unreachable', () => {
    const offline = { ...world, commits: { nexora: null, buddio: null } }
    expect(islandFact(CORE, offline)).not.toMatch(/\d/)
  })

  it('builds a house per post and a container per commit, up to what fits', () => {
    const blog = (posts: number) => faces(island('blog'), { ...world, posts })
    const port = (nexora: number) => faces(CORE, { ...world, commits: { ...world.commits, nexora } })
    expect(blog(3)).toBeGreaterThan(blog(2))
    expect(blog(50)).toBe(blog(5))
    expect(port(5)).toBeGreaterThan(port(4))
    expect(port(500)).toBe(port(9))
  })

  it('raises unfinished buildings with progress', () => {
    const tools = island('tools')
    expect(islandFact({ ...tools, progress: 0.8 }, QUIET_WORLD)).toBe('Sắp xong')
    expect(islandFact({ ...tools, progress: 1 }, QUIET_WORLD)).toBe('Sắp xong')
  })
})
