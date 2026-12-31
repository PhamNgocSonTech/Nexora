import { describe, it, expect } from 'vitest'
import { mountSuspended } from '@nuxt/test-utils/runtime'
import Gallery from '~/components/portfolio/Gallery.vue'
import Row from '~/components/portfolio/Row.vue'
import { PORTFOLIO } from '../../server/db/portfolio-data'
import { CORNERS, PLINTH, cornerOf } from '~/utils/gallery'
import type { PortfolioItem } from '~/utils/portfolio'

const items = PORTFOLIO.filter((p) => p.status === 'published').map((p) => ({ id: p.slug, highlights: [], ...p })) as unknown as PortfolioItem[]
const hung = CORNERS.flatMap((c) => c.hangings)

describe('gallery', () => {
  it('finds a place for every published project that has a picture', () => {
    const placed = [...hung.map((h) => h.slug), PLINTH.slug]
    for (const p of items) if (p.imageUrl || p.category === 'product') expect(placed, p.slug).toContain(p.slug)
  })

  it('hangs the older work on the left of every thread', () => {
    for (const c of CORNERS.filter((c) => c.thread)) {
      const [before, now] = c.hangings.map((h) => h.year ?? items.find((i) => i.slug === h.slug)?.year ?? 0)
      expect(before, c.key).toBeLessThan(now!)
      expect(c.hangings.map((h) => h.side)).toEqual(['l', 'r'])
    }
  })

  it('knows which corner a project hangs in', () => {
    expect(cornerOf('dream-diary')).toBe(1)
    expect(cornerOf('buddio')).toBe(3)
    expect(cornerOf('hubly-legacy')).toBe(-1)
    expect(cornerOf(null)).toBe(-1)
  })

  it('links every painting, with a name that needs no picture', async () => {
    const wrapper = await mountSuspended(Gallery, { props: { items } })
    const links = wrapper.findAll('a')

    expect(links).toHaveLength(hung.length + 2)
    expect(wrapper.get('a[href="/cv"]').attributes('aria-label')).toContain('CV')
    for (const a of links.filter((a) => a.attributes('href') !== '/cv')) expect(a.attributes('aria-label'), a.attributes('href')).toMatch(/\d{4}\. .+\.$/)
  })

  it('leaves the wall empty where a project is not published', async () => {
    const wrapper = await mountSuspended(Gallery, { props: { items: items.filter((i) => i.slug !== 'chit-chat') } })
    expect(wrapper.find('a[href="/portfolio/chit-chat"]').exists()).toBe(false)
  })
})

describe('project row', () => {
  it('stays usable without an image, stack or year', async () => {
    const bare = { ...items[0]!, slug: 'x', title: 'X', imageUrl: null, techStack: [], description: null, year: null }
    const wrapper = await mountSuspended(Row, { props: { item: bare } })

    expect(wrapper.get('a').attributes('href')).toBe('/portfolio/x')
    expect(wrapper.find('img').exists()).toBe(false)
  })
})
