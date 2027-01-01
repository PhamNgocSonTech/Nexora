import { existsSync } from 'node:fs'
import { flushPromises, mount } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vitest'
import { COMPARES, LESSONS, TRACKS } from '../server/learn'
import { ISLANDS, islandFact, QUIET_WORLD } from '../app/utils/islands'
import { DEMOS } from '../app/utils/learnDemos'
import { COMPOSITION, CONCERNS, OPTIONS, places } from '../app/utils/concerns'
import ComputedDemo from '../app/components/learn/ComputedDemo.vue'
import FolderMove from '../app/components/learn/FolderMove.vue'
import Batch from '../app/components/learn/Batch.vue'
import Fog from '../app/components/learn/Fog.vue'
import PlainVsRef from '../app/components/learn/PlainVsRef.vue'
import SignalGraph from '../app/components/learn/SignalGraph.vue'
import Threshold from '../app/components/learn/Threshold.vue'
import ReactivityVersions from '../app/components/learn/ReactivityVersions.vue'

const stages = TRACKS.flatMap((t) => t.stages)
const chapters = stages.flatMap((s) => s.chapters)
const changes = COMPARES.flatMap((c) => c.changes)
const sections = LESSONS.flatMap((l) => l.sections)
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
    for (const l of LESSONS) {
      unique(l.sections.map((s) => s.id))
      const track = TRACKS.find((t) => t.id === l.track)
      expect(track?.stages.some((s) => s.chapters.some((c) => c.id === l.chapter)), l.id).toBe(true)
    }
    unique(COMPARES.map((c) => c.id))
    for (const c of COMPARES) {
      unique(c.changes.map((x) => x.id))
      expect(TRACKS.some((t) => t.id === c.track), c.id).toBe(true)
    }
  })

  it('names only demos that exist', () => {
    const used = [...chapters.flatMap((c) => c.demos), ...[...sections, ...COMPARES].flatMap((x) => x.demo ?? [])]
    for (const demo of used) expect(DEMOS).toHaveProperty([demo])
    for (const key of Object.keys(DEMOS)) expect(used, `${key} is not shown anywhere`).toContain(key)
  })

  it('gives every chapter something to play with', () => {
    for (const c of chapters) expect(c.demos.length, c.id).toBeGreaterThan(0)
  })

  it('is announced on its island with the right number of chapters', () => {
    const island = ISLANDS.find((i) => i.key === 'learn')!
    expect(islandFact(island, QUIET_WORLD)).toContain(`${chapters.length} chương và ${COMPARES.length} bài so sánh`)
  })

  it('cites only official docs, at least one per chapter and per difference', () => {
    for (const c of [...chapters, ...sections, ...changes, ...COMPARES]) {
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

describe('the reactivity lesson shows what Vue really does', () => {
  const drag = async (demo: ReturnType<typeof mount>, i: number, to: number) => {
    await demo.findAll('input[type=range]')[i]!.setValue(to)
    await flushPromises()
  }
  const fired = (demo: ReturnType<typeof mount>) => [...new Set(demo.findAll('[data-fired=true]').map((n) => n.attributes('data-node')))].sort()

  it('a plain variable changes without the screen, a ref does not', async () => {
    const demo = mount(PlainVsRef)
    await drag(demo, 0, 70)
    expect(demo.text().match(/trong bộ nhớ: 70/g)).toHaveLength(2)
    expect(['plain', 'ref'].map((k) => demo.get(`[data-screen=${k}]`).text())).toEqual(['10', '70'])
  })

  it('a change reaches only its readers', async () => {
    const demo = mount(SignalGraph)
    await drag(demo, 0, 4)
    expect(fired(demo)).toEqual(['board', 'boat', 'speed', 'wind'])
    await demo.get('[aria-label="Buồm hồng"]').trigger('click')
    await flushPromises()
    expect(fired(demo)).toEqual(['color', 'sail'])
  })

  it('an unchanged computed stops the signal', async () => {
    const demo = mount(Threshold)
    await drag(demo, 0, 9)
    expect(fired(demo)).toEqual(['isFast', 'speed'])
    await drag(demo, 0, 11)
    expect(fired(demo)).toEqual(['flag', 'isFast', 'speed'])
  })

  it('fog cuts the wire to the distance, and clearing it joins it again', async () => {
    const demo = mount(Fog)
    await demo.get('button').trigger('click')
    await drag(demo, 0, 9)
    expect(fired(demo)).toEqual(['distance'])
    await demo.get('button').trigger('click')
    await drag(demo, 0, 3)
    expect(fired(demo)).toEqual(['board', 'distance', 'message'])
  })

  it('many changes draw once, unless each one waits', async () => {
    const demo = mount(Batch)
    const counts = () => demo.findAll('[data-count]').map((n) => n.text())
    const [together, waiting] = demo.findAll('button')
    await together!.trigger('click')
    await flushPromises()
    expect(counts()).toEqual(['20', '1'])
    await waiting!.trigger('click')
    await vi.waitFor(() => expect(counts()).toEqual(['20', '20']))
  })
})
