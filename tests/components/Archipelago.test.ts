import { describe, it, expect } from 'vitest'
import { mountSuspended } from '@nuxt/test-utils/runtime'
import Archipelago from '~/components/home/Archipelago.vue'

describe('Archipelago', () => {
  it('links only the islands that can be visited', async () => {
    const wrapper = await mountSuspended(Archipelago)
    const hrefs = wrapper.findAll('a.isle').map((a) => a.attributes('href'))

    expect(hrefs.sort()).toEqual(['/blog', '/how-it-works', '/learn', '/portfolio', '/portfolio/buddio'])
  })

  it('marks unfinished islands as under construction', async () => {
    const wrapper = await mountSuspended(Archipelago)
    const building = wrapper.findAll('.isle:not(a)').filter((d) => d.text().includes('đang xây'))

    expect(building).toHaveLength(3)
  })

  it('lets visitors knock the blocks over and stand them up again', async () => {
    const wrapper = await mountSuspended(Archipelago)
    const site = wrapper.get('button.isle')
    await site.trigger('click')
    expect(wrapper.findAll('.stack.toppled')).toHaveLength(1)
    await site.trigger('click')
    expect(wrapper.findAll('.stack.toppled')).toHaveLength(0)
  })

  it('opens the roof before going into the portfolio', async () => {
    const wrapper = await mountSuspended(Archipelago)
    await wrapper.get('a.isle[href="/portfolio"]').trigger('click')

    expect(wrapper.get('.scene').classes()).toContain('entering')
    expect(wrapper.findAll('.stack.open')).toHaveLength(1)
    expect(wrapper.emitted('depart')).toHaveLength(1)
  })
})
