import { mount } from '@vue/test-utils'
import { beforeEach, describe, expect, it } from 'vitest'
import { ISLANDS } from '../app/utils/islands'
import { CHANGE_KINDS, CURRENT, RELEASES, SOON } from '../shared/utils/releases'
import WhatsNew from '../app/components/WhatsNew.vue'

describe('releases', () => {
  it('count down to 1 without gaps, newest first', () => {
    expect(RELEASES.map((r) => r.n)).toEqual(RELEASES.map((_, i) => RELEASES.length - i))
    const dates = RELEASES.map((r) => r.date)
    expect(dates).toEqual([...dates].sort().reverse())
  })

  it('each say something, about an island that exists', () => {
    const keys = ['core', ...ISLANDS.map((i) => i.key)]
    for (const r of RELEASES) {
      expect(CHANGE_KINDS.flatMap((k) => r[k.key] ?? []).length, `bản ${r.n}`).toBeGreaterThan(0)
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
    localStorage.setItem('nexora-release-seen', String(CURRENT.n - 2))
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
    const old = RELEASES.find((r) => r.fixed && r.added)!
    await w.get(`[data-release="${old.n}"]`).trigger('click')
    const shown = w.get('#whats-list').text()
    for (const line of [...old.added!, ...old.fixed!]) expect(shown).toContain(line)
    expect(shown).not.toContain(CURRENT.added![0])
  })

  it('shows what is coming on the second tab', async () => {
    const w = mount(WhatsNew)
    await w.get('#whats-soon').trigger('click')
    for (const s of SOON) expect(w.text()).toContain(s.title)
  })

  it('names the new release, and can be put off', async () => {
    const w = mount(WhatsNew)
    expect(w.get('[role=status]').text()).toBe('')
    incoming.value = { n: CURRENT.n + 1, date: '2027-02-01', title: 'Một thứ mới', island: 'core' }
    await nextTick()
    expect(w.get('[role=status]').text()).toContain(`bản ${CURRENT.n + 1}`)
    expect(w.get('[role=status]').text()).toContain('Một thứ mới')
    await w.findAll('button').find((b) => b.text() === 'Để sau')!.trigger('click')
    expect(w.get('[role=status]').text()).toBe('')
  })

  it('calls a build without a new entry a small fix', async () => {
    const w = mount(WhatsNew)
    incoming.value = CURRENT
    await nextTick()
    expect(w.get('[role=status]').text()).toContain('sửa vài chỗ nhỏ')
  })
})
