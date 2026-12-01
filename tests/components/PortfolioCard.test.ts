import { describe, it, expect } from 'vitest'
import { mountSuspended } from '@nuxt/test-utils/runtime'
import PortfolioCard from '~/components/portfolio/PortfolioCard.vue'

describe('PortfolioCard', () => {
  it('renders title, description, and tech chips', async () => {
    const wrapper = await mountSuspended(PortfolioCard, {
      props: {
        slug: 'nexora',
        title: 'Nexora',
        description: 'Personal digital ecosystem',
        techStack: ['Nuxt 4', 'Drizzle', 'PostgreSQL'],
        index: 0,
      },
    })

    expect(wrapper.text()).toContain('Nexora')
    expect(wrapper.text()).toContain('Personal digital ecosystem')
    expect(wrapper.text()).toContain('Nuxt 4')
    expect(wrapper.text()).toContain('Drizzle')
    expect(wrapper.html()).toContain('href="/portfolio/nexora"')
  })

  it('hides tech list when techStack is empty', async () => {
    const wrapper = await mountSuspended(PortfolioCard, {
      props: {
        slug: 'empty',
        title: 'Empty',
        description: null,
        techStack: [],
        index: 0,
      },
    })

    expect(wrapper.find('ul').exists()).toBe(false)
  })
})
