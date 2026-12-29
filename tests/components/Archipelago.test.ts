import { describe, it, expect } from 'vitest'
import { mountSuspended } from '@nuxt/test-utils/runtime'
import Archipelago from '~/components/home/Archipelago.vue'

describe('Archipelago', () => {
  it('links only the islands that can be visited', async () => {
    const wrapper = await mountSuspended(Archipelago)
    const hrefs = wrapper.findAll('a.isle').map((a) => a.attributes('href'))

    expect(hrefs.sort()).toEqual(['/blog', '/portfolio', '/portfolio/buddio'])
  })

  it('marks unfinished islands as under construction', async () => {
    const wrapper = await mountSuspended(Archipelago)
    const building = wrapper.findAll('div.isle').filter((d) => d.text().includes('đang xây'))

    expect(building).toHaveLength(3)
  })
})
