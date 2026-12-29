import { describe, it, expect } from 'vitest'
import { mountSuspended } from '@nuxt/test-utils/runtime'
import PortfolioCard from '~/components/portfolio/PortfolioCard.vue'
import type { PortfolioItem } from '~/utils/portfolio'

const item: PortfolioItem = {
  id: '1',
  slug: 'chit-chat',
  title: 'Chit Chat',
  description: 'Web chat nhóm',
  techStack: ['Vue', 'Express'],
  category: 'webapp',
  imageUrl: '/img/portfolio/chit-chat.webp',
  demoUrl: null,
  repoUrl: null,
  highlights: [],
  year: 2023,
}

describe('PortfolioCard', () => {
  it('links to the project and shows its details', async () => {
    const wrapper = await mountSuspended(PortfolioCard, { props: { item } })

    expect(wrapper.get('a').attributes('href')).toBe('/portfolio/chit-chat')
    for (const text of ['Chit Chat', 'Web chat nhóm', 'Vue', 'Express', '2023']) expect(wrapper.text()).toContain(text)
  })

  it('stays usable without an image, stack or year', async () => {
    const bare = { ...item, imageUrl: null, techStack: [], description: null, year: null }
    const wrapper = await mountSuspended(PortfolioCard, { props: { item: bare } })

    expect(wrapper.find('img').exists()).toBe(false)
    expect(wrapper.find('ul').exists()).toBe(false)
    expect(wrapper.text()).toContain('Chit Chat')
  })
})
