import { existsSync } from 'node:fs'
import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { ROADMAP } from '../server/learn/roadmap'
import { ISLANDS, islandFact, QUIET_WORLD } from '../app/utils/islands'
import ComputedDemo from '../app/components/learn/ComputedDemo.vue'

const chapters = ROADMAP.flatMap((s) => s.chapters)
const OFFICIAL = [
  'vuejs.org', 'nuxt.com', 'nitro.build', 'vite.dev', 'vitest.dev', 'tanstack.com',
  'developer.mozilla.org', 'www.typescriptlang.org', 'cheatsheetseries.owasp.org',
]

describe('roadmap', () => {
  it('has 8 stages and 19 chapters with unique anchors', () => {
    const ids = [...ROADMAP.map((s) => s.id), ...chapters.map((c) => c.id)]
    expect([ROADMAP.length, chapters.length]).toEqual([8, 19])
    expect(new Set(ids).size).toBe(ids.length)
  })

  it('is announced on its island with the right number of chapters', () => {
    const island = ISLANDS.find((i) => i.key === 'learn')!
    for (const text of [island.tagline, islandFact(island, QUIET_WORLD)]) expect(text).toContain(`${chapters.length} chương`)
  })

  it('cites only official docs, at least one per chapter', () => {
    for (const c of chapters) {
      expect(c.sources.length, c.id).toBeGreaterThan(0)
      for (const { url } of c.sources) {
        // The module's own repository is its documentation.
        if (url.startsWith('https://github.com/atinux/nuxt-auth-utils')) continue
        const { hostname } = new URL(url)
        expect(OFFICIAL.some((h) => hostname === h || hostname.endsWith(`.${h}`)), url).toBe(true)
      }
    }
  })

  it('points to files that exist in this repo', () => {
    for (const c of chapters) if (c.nexora) expect(existsSync(c.nexora.file), c.nexora.file).toBe(true)
  })

  it('the demo tells the truth: computed is skipped, the plain function is not', async () => {
    const demo = mount(ComputedDemo)
    const runs = () => ['computed', 'method'].map((k) => Number(demo.get(`[data-runs=${k}]`).text()))
    const [price, like] = demo.findAll('button')
    expect(runs()).toEqual([1, 1])
    await like!.trigger('click')
    expect(runs()).toEqual([1, 2])
    await price!.trigger('click')
    expect(runs()).toEqual([2, 3])
  })
})
