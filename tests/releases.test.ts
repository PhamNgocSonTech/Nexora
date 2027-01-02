import { readFileSync } from 'node:fs'
import { mount } from '@vue/test-utils'
import { beforeEach, describe, expect, it } from 'vitest'
import { ISLANDS } from '../app/utils/islands'
import { CHANGE_KINDS, CURRENT, RELEASES, SOON } from '../shared/utils/releases'
import WhatsNew from '../app/components/WhatsNew.vue'

describe('releases', () => {
  it('follow semver, newest first, each one step after the last', () => {
    const steps = RELEASES.map((r) => r.version.split('.').map(Number) as [number, number, number])
    for (const [i, [major, minor, patch]] of steps.slice(0, -1).entries()) {
      const [M, m, p] = steps[i + 1]!
      const next = [[M + 1, 0, 0], [M, m + 1, 0], [M, m, p + 1]].map(String)
      expect(next, RELEASES[i]!.version).toContain(String([major, minor, patch]))
    }
  })

  it('match the version in package.json', () => {
    expect(JSON.parse(readFileSync('package.json', 'utf8')).version).toBe(CURRENT.version)
  })

  it('are in date order', () => {
    const dates = RELEASES.map((r) => r.date)
    expect(dates).toEqual([...dates].sort().reverse())
  })

  it('each say something, about an island that exists', () => {
    const keys = ['core', ...ISLANDS.map((i) => i.key)]
    for (const r of RELEASES) {
      expect(CHANGE_KINDS.flatMap((k) => r[k.key] ?? []).length, r.version).toBeGreaterThan(0)
      expect(keys).toContain(r.island)
    }
  })

  it('link only to pages that exist', () => {
    const { resolve } = useRouter()
    for (const r of RELEASES) if (r.to) expect(resolve(r.to).matched.length, r.to).toBeGreaterThan(0)
  })
})

describe('the panel', () => {
  let incoming: ReturnType<typeof useRelease>['incoming']
  let dismissed: ReturnType<typeof useRelease>['dismissed']
  beforeEach(() => {
    ;({ incoming, dismissed } = useRelease())
    incoming.value = undefined
    dismissed.value = false
    localStorage.clear()
  })
  const open = (w: ReturnType<typeof mount>) => w.get('#whats-new').element.dispatchEvent(Object.assign(new Event('toggle'), { newState: 'open' }))

  it('marks what was released since the last visit, once', async () => {
    localStorage.setItem('nexora-release-seen', RELEASES[2]!.version)
    const w = mount(WhatsNew)
    open(w)
    await nextTick()
    expect(w.text().match(/chưa xem/g)).toHaveLength(2)
    open(w)
    await nextTick()
    expect(w.text()).not.toContain('chưa xem')
  })

  it('a first visit has nothing unread', async () => {
    const w = mount(WhatsNew)
    open(w)
    await nextTick()
    expect(w.text()).not.toContain('chưa xem')
  })

  it('opens an older release from the list', async () => {
    const w = mount(WhatsNew)
    const old = RELEASES.slice(1).find((r) => r.fixed && r.added)!
    await w.get(`[data-release="${old.version}"]`).trigger('click')
    const shown = w.get('#whats-list').text()
    for (const line of [...old.added!, ...old.fixed!]) expect(shown).toContain(line)
    for (const line of CHANGE_KINDS.flatMap((k) => CURRENT[k.key] ?? [])) expect(shown).not.toContain(line)
  })

  it('shows what is coming on the second tab', async () => {
    const w = mount(WhatsNew)
    await w.get('#whats-tab-soon').trigger('click')
    for (const s of SOON) expect(w.text()).toContain(s.title)
  })

  it('names the new release, and can be put off', async () => {
    const w = mount(WhatsNew)
    expect(w.get('[role=status]').text()).toBe('')
    incoming.value = { version: '99.0.0', date: '2027-02-01', title: 'Một thứ mới', island: 'core' }
    await nextTick()
    expect(w.get('[role=status]').text()).toContain('v99.0.0')
    expect(w.get('[role=status]').text()).toContain('Một thứ mới')
    await w.findAll('button').find((b) => b.text() === 'Để sau')!.trigger('click')
    expect(w.get('[role=status]').text()).toBe('')
  })

  it('calls a build without a new entry a small fix', async () => {
    const w = mount(WhatsNew)
    incoming.value = CURRENT
    await nextTick()
    expect(w.get('[role=status]').text()).toContain('vừa được cập nhật')
  })
})
