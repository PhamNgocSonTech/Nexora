import { existsSync } from 'node:fs'
import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { COMPARES, TRACKS } from '../server/learn'
import { ISLANDS, islandFact, QUIET_WORLD } from '../app/utils/islands'
import { DEMOS } from '../app/utils/learnDemos'
import { COMPOSITION, CONCERNS, OPTIONS, places } from '../app/utils/concerns'
import ComputedDemo from '../app/components/learn/ComputedDemo.vue'
import FolderMove from '../app/components/learn/FolderMove.vue'
import ReactivityVersions from '../app/components/learn/ReactivityVersions.vue'

const stages = TRACKS.flatMap((t) => t.stages)
const chapters = stages.flatMap((s) => s.chapters)
const changes = COMPARES.flatMap((c) => c.changes)
const unique = (ids: string[]) => expect(new Set(ids).size).toBe(ids.length)
const OFFICIAL = [
  'vuejs.org', 'nuxt.com', 'nitro.build', 'vite.dev', 'vitest.dev', 'tanstack.com',
  'developer.mozilla.org', 'www.typescriptlang.org', 'cheatsheetseries.owasp.org',
]

describe('roadmap', () => {
  it('goes from Vue to Nuxt, with unique anchors on each page', () => {
    expect(TRACKS.map((t) => t.id)).toEqual(['vue', 'nuxt'])
    for (const t of TRACKS) {
      unique(t.stages.flatMap((s) => [s.id, ...s.chapters.map((c) => c.id)]))
      if (t.after) expect(TRACKS.findIndex((o) => o.id === t.after)).toBeLessThan(TRACKS.indexOf(t))
    }
    unique(COMPARES.map((c) => c.id))
    for (const c of COMPARES) {
      unique(c.changes.map((x) => x.id))
      expect(TRACKS.some((t) => t.id === c.track), c.id).toBe(true)
    }
  })

  it('names only demos that exist', () => {
    for (const { demo } of [...chapters, ...COMPARES]) if (demo) expect(DEMOS).toHaveProperty([demo])
  })

  it('is announced on its island with the right number of chapters', () => {
    const island = ISLANDS.find((i) => i.key === 'learn')!
    expect(islandFact(island, QUIET_WORLD)).toContain(`${chapters.length} chương và ${COMPARES.length} bài so sánh`)
  })

  it('cites only official docs, at least one per chapter and per difference', () => {
    for (const c of [...chapters, ...changes, ...COMPARES]) {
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

  it('Vue 2 misses a new property and an array slot, until something else redraws', async () => {
    const demo = mount(ReactivityVersions)
    const stale = (side: string) => demo.get(`[data-side="${side}"]`).findAll('td').filter((c) => c.text().includes('(cũ)')).length
    const [name, color, crew] = demo.findAll('button')
    await color!.trigger('click')
    await crew!.trigger('click')
    expect([stale('Vue 2'), stale('Vue 3')]).toEqual([2, 0])
    await name!.trigger('click')
    expect([stale('Vue 2'), stale('Vue 3')]).toEqual([0, 0])
  })

  it('Composition API keeps every concern in one place, Options API does not', () => {
    for (const { key } of CONCERNS) {
      expect(places(COMPOSITION, key)).toBe(1)
      expect(places(OPTIONS, key)).toBeGreaterThan(1)
    }
  })

  it('moves the interface into app/ and leaves the server alone', async () => {
    const demo = mount(FolderMove)
    const press = (text: string) => demo.findAll('button').find((b) => b.text() === text)!.trigger('click')
    await press('Nuxt 4')
    expect(demo.get('[data-path]').text()).toBe('app/pages/')
    await press('server/')
    expect(demo.get('[data-path]').text()).toBe('server/')
  })
})
