import { flushPromises, mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { pagePath } from '../app/utils/pagePath'
import ComposableScope from '../app/components/learn/ComposableScope.vue'
import DoubleFetch from '../app/components/learn/DoubleFetch.vue'
import FetchOk from '../app/components/learn/FetchOk.vue'
import GuardPlace from '../app/components/learn/GuardPlace.vue'
import HydrationRace from '../app/components/learn/HydrationRace.vue'
import KeyedList from '../app/components/learn/KeyedList.vue'
import Narrowing from '../app/components/learn/Narrowing.vue'
import PropsDown from '../app/components/learn/PropsDown.vue'
import RouteTrip from '../app/components/learn/RouteTrip.vue'
import ScopedStyle from '../app/components/learn/ScopedStyle.vue'
import SecretPlace from '../app/components/learn/SecretPlace.vue'
import ServerShare from '../app/components/learn/ServerShare.vue'
import StaleClock from '../app/components/learn/StaleClock.vue'
import StoreRefs from '../app/components/learn/StoreRefs.vue'
import TestSmell from '../app/components/learn/TestSmell.vue'

type Demo = ReturnType<typeof mount>
const press = (d: Demo, text: string, nth = 0) => d.findAll('button').filter((b) => b.text() === text)[nth]!.trigger('click')
const drag = (d: Demo, to: number) => d.get('input[type=range]').setValue(to)
const texts = (d: Demo, selector: string) => d.findAll(selector).map((n) => n.text())

describe('each figure teaches what is true', () => {
  afterEach(() => void vi.unstubAllGlobals())

  it('fetch resolves on a 404 and throws only without a server', async () => {
    vi.stubGlobal('fetch', async (url: string) => {
      if (url.includes('.invalid')) throw new TypeError('no server')
      return new Response('', { status: url.includes('chua-co') ? 404 : 200 })
    })
    const d = mount(FetchOk)
    const ask = async (where: string) => {
      await press(d, where)
      await press(d, 'Gửi request thật')
      await flushPromises()
      return texts(d, '[data-says]')
    }
    expect(await ask('Địa chỉ đúng')).toEqual(['Thành công!', 'Thành công!'])
    expect(await ask('Trang không có')).toEqual(['Thành công! (sai)', 'Lỗi 404'])
    expect(await ask('Sai máy chủ')).toEqual(['Báo lỗi', 'Báo lỗi'])
  })

  it('narrowing leaves one state at the end', async () => {
    const d = mount(Narrowing)
    for (const [line, left] of [[0, 3], [2, 2], [3, 1]] as const) {
      await drag(d, line)
      expect(d.findAll('[data-left=true]')).toHaveLength(left)
    }
  })

  it('an index key leaves the notes behind, an id key does not', async () => {
    for (const action of ['Đảo ngược', 'Xóa dòng đầu']) {
      const d = mount(KeyedList)
      await press(d, action)
      const astray = [':key="index"', ':key="boat.id"'].map((s) => d.findAll('[data-side]').find((e) => e.attributes('data-side') === s)!.findAll('[data-astray=true]').length)
      expect(astray, action).toEqual([2, 0])
    }
  })

  it('a copied prop drifts from the parent, an event keeps them together', async () => {
    const d = mount(PropsDown)
    await press(d, 'Cha thêm một cánh buồm')
    await press(d, 'Con thêm', 1)
    const pair = (side: string) => ['parent', 'child'].map((k) => d.get(`[data-side=${side}] [data-${k}]`).text())
    expect(pair('copy')).toEqual(['2', '1'])
    expect(pair('event')).toEqual(['3', '3'])
  })

  it('a ref inside the composable is private, outside it is shared', async () => {
    const d = mount(ComposableScope)
    await press(d, 'Đếm')
    expect(texts(d, '[data-count]')).toEqual(['1', '0'])
    await press(d, 'ref ngoài hàm')
    await press(d, 'Đếm')
    expect(texts(d, '[data-count]')).toEqual(['1', '1'])
  })

  it('scoped reaches its own links, :deep the ones inside too', async () => {
    const d = mount(ScopedStyle)
    const hits = () => d.findAll('[data-hit]').map((n) => n.attributes('data-hit') === 'true')
    expect(hits()).toEqual([true, true, true])
    await press(d, '<style scoped>')
    expect(hits()).toEqual([true, false, false])
    await press(d, 'scoped + :deep()')
    expect(hits()).toEqual([true, true, false])
  })

  it('storeToRefs stays connected to a real store', async () => {
    const d = mount(StoreRefs)
    const shows = () => d.findAll('[data-shows]').map((n) => Number(n.attributes('data-shows')))
    const [before] = shows()
    await press(d, 'Chất thêm một thùng')
    expect(shows()).toEqual([before, before! + 1])
  })

  it('the guard redirects, and a page file loads once', async () => {
    const d = mount(RouteTrip)
    await press(d, '/account')
    expect(d.get('[data-log]').text()).toContain('chuyển hướng')
    expect(d.get('[data-log]').text()).toContain('Tải Login.js lần đầu')
    await press(d, '/login')
    expect(d.get('[data-log]').text()).toContain('Login.js đã tải rồi')
    await d.get('input[type=checkbox]').setValue(true)
    await press(d, '/account')
    expect(d.get('[data-log]').text()).toContain('Hiện /account')
  })

  it('fresh data is not asked for again, stale data is', async () => {
    const d = mount(StaleClock)
    const requests = () => Number(d.get('[data-requests]').text())
    await press(d, 'Mở trang danh sách')
    await press(d, 'Mở trang danh sách')
    expect(requests()).toBe(2)
    await drag(d, 30)
    await press(d, 'Chờ 10 giây')
    await press(d, 'Mở trang danh sách')
    expect(requests()).toBe(2)
    await press(d, 'Thêm một bài mới')
    expect(requests()).toBe(3)
  })

  it('hiding the button protects nothing, checking on the server does', async () => {
    const d = mount(GuardPlace)
    await press(d, 'Gửi')
    expect(d.get('[data-result]').text()).toBe('Đã xóa mất bài')
    await d.findAll('input[type=checkbox]')[1]!.setValue(true)
    await press(d, 'Gửi')
    expect(d.get('[data-result]').text()).toContain('403')
  })

  it('only the test that acts like a visitor is right every time', async () => {
    const d = mount(TestSmell)
    for (const b of d.findAll('button')) {
      await b.trigger('click')
      expect(d.get('[data-test=outer]').text()).not.toContain('báo sai')
    }
    expect(d.get('[data-test=inner]').text()).toContain('báo sai')
  })

  it('server rendering shows sooner than it can be pressed', async () => {
    const d = mount(HydrationRace)
    await drag(d, 5)
    expect(texts(d, '[data-stage]')).toEqual(['Đọc được, chưa tương tác được', 'Trang trắng'])
    await drag(d, 11)
    expect(texts(d, '[data-stage]')).toEqual(['Tương tác được', 'Tương tác được'])
  })

  it('file names become addresses', () => {
    const routes = ['index.vue', 'blog/index.vue', 'blog/[slug].vue', 'boats/[id]/edit.vue', '(admin)/boats.vue', '[...slug].vue'].map((f) => pagePath(f).route)
    expect(routes).toEqual(['/', '/blog', '/blog/:slug', '/boats/:id/edit', '/boats', '/:slug(.*)*'])
  })

  it('$fetch in setup asks twice, useFetch once', async () => {
    const d = mount(DoubleFetch)
    await drag(d, 3)
    expect(d.get('[data-calls]').text()).toBe('2')
    await press(d, 'useFetch')
    await drag(d, 3)
    expect(d.get('[data-calls]').text()).toBe('1')
  })

  it('a module ref leaks between visitors, useState does not', async () => {
    const d = mount(ServerShare)
    const second = async () => {
      await press(d, 'Đăng nhập')
      await press(d, 'Chỉ mở trang', 1)
      return d.get('[data-guest="Bình"]').text()
    }
    expect(await second()).toBe('Xin chào, An')
    await press(d, 'useState')
    expect(await second()).toBe('Xin chào, khách')
  })

  it('a key outside public never reaches the browser', async () => {
    const d = mount(SecretPlace)
    const browser = () => d.get('[data-has="Trình duyệt nhận được"]').text()
    expect(browser()).toContain('mapKey')
    await press(d, 'Để ngoài public')
    expect(browser()).not.toContain('mapKey')
  })
})
