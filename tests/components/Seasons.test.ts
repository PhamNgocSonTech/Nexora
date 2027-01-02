import { mockNuxtImport, mountSuspended } from '@nuxt/test-utils/runtime'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import DefaultLayout from '~/layouts/default.vue'
import Island from '~/components/season/Island.vue'
import Scene from '~/components/season/Scene.vue'
import Sky from '~/components/season/Sky.vue'
import { LAMPS, QUIET_WORLD, type IslandKey } from '~/utils/islands'
import { shoreOf } from '~/utils/shores'
import { SEASONS } from '#shared/utils/seasons'

// The layout's own clock would move the date back to today.
mockNuxtImport('useIntervalFn', () => () => ({}))
const TET = Date.parse('2027-02-06T09:00:00+07:00')
const PLAIN = Date.parse('2027-03-10T09:00:00+07:00')

const show = async (path: string, ms: number) => {
  const w = await mountSuspended(DefaultLayout, { route: path })
  useSeason().now.value = ms
  await vi.waitFor(() => expect(w.html()).not.toContain('<!--async'))
  await nextTick()
  return w
}

describe('the occasion on the page', () => {
  beforeEach(() => {
    useAppearance().reset()
  })

  it('greets in the header and the footer', async () => {
    const w = await show('/blog', TET)
    await vi.waitFor(() => expect(w.find('header [popovertarget="season-note"]').exists()).toBe(true))
    expect(w.get('header').text()).toContain('Chúc mừng năm mới Đinh Mùi')
    expect(w.get('footer').text()).toContain('an khang, thịnh vượng')
  })

  it('leaves the CV and ordinary days alone', async () => {
    for (const [path, ms] of [['/cv', TET], ['/blog', PLAIN]] as const) {
      const w = await show(path, ms)
      expect(w.text()).not.toContain('Chúc mừng')
      expect(w.find('[popovertarget="season-note"]').exists()).toBe(false)
    }
  })

  it('keeps the greeting when the decorations are turned off, and remembers', async () => {
    const w = await show('/blog', TET)
    await vi.waitFor(() => expect(w.find('.dress').exists()).toBe(true))
    await toggle(w, 'Hiệu ứng theo dịp').setValue(false)
    expect(w.find('.dress').exists()).toBe(false)
    expect(w.get('footer').text()).toContain('Chúc mừng năm mới')
    expect(document.cookie).toContain('nexora-season=off')
  })
})

const toggle = (w: Awaited<ReturnType<typeof show>>, title: string) => w.findAll('#settings label').find((l) => l.text().startsWith(title))!.get('input[role="switch"]')

describe('the settings', () => {
  beforeEach(() => useAppearance().reset())

  it('opens from the header, and the footer keeps no controls', async () => {
    const w = await show('/blog', PLAIN)
    expect(w.find('header [popovertarget="settings"]').exists()).toBe(true)
    expect(w.find('footer input').exists()).toBe(false)
    expect(w.get('#settings').text()).toContain('Dịp tới: Trung thu, từ 9/9')
  })

  it('remembers every choice, and puts them all back', async () => {
    const w = await show('/blog', PLAIN)
    await w.get('#settings input[value="light"]').setValue(true)
    await w.get('#settings input[type="range"]').setValue('25')
    await toggle(w, 'Kính lỏng').setValue(false)
    await toggle(w, 'Chuyển động').setValue(false)
    await vi.waitFor(() => {
      for (const c of ['theme=light', 'clear=25', 'glass=off', 'motion=off']) expect(document.cookie).toContain(`nexora-${c}`)
    })
    expect(useAppearance().usual.value).toBe(false)
    await w.get('#settings .reset').trigger('click')
    expect(useAppearance().usual.value).toBe(true)
    expect(useAppearance().theme.value).toBe('auto')
  })
})

describe('the drawings', () => {
  it.each(SEASONS.map((s) => s.key))('%s draws every piece', async (key) => {
    for (const island of Object.keys(LAMPS) as IslandKey[]) expect((await mountSuspended(Island, { props: { season: key, island } })).html().length, island).toBeGreaterThan(200)
    const html = [
      (await mountSuspended(Scene, { props: { season: { key, year: 2027 }, shores: [shoreOf('core', QUIET_WORLD)] } })).html(),
      (await mountSuspended(Sky, { props: { season: key } })).html(),
    ].join('')
    expect(html).not.toMatch(/NaN|undefined/)
  })

  it('writes the year it is given on the raft', () => {
    expect(seasonRaft('newyear', 2028, 'a')).not.toBe(seasonRaft('newyear', 2027, 'a'))
  })
})
