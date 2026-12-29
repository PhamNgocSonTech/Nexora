import { describe, it, expect } from 'vitest'
import { mountSuspended } from '@nuxt/test-utils/runtime'
import BrandLogo from '~/components/brand/Logo.vue'
import { ISLANDS } from '~/utils/islands'
import { PRODUCTS, productOf } from '~/utils/brand'

describe('BrandLogo', () => {
  it('shows the parent name when no product is given', async () => {
    const wrapper = await mountSuspended(BrandLogo)
    expect(wrapper.text()).toBe('NEXORA')
  })

  it('reads as "Nexora <product>" to screen readers', async () => {
    const wrapper = await mountSuspended(BrandLogo, { props: { product: productOf('crm') } })
    expect(wrapper.text().replace(/\s+/g, ' ')).toBe('Nexora CRM')
  })

  it('gives every island a logo with its own pen stroke', () => {
    for (const island of ISLANDS) expect(productOf(island.key)?.color).toBe(island.color)
    expect(new Set(PRODUCTS.map((p) => p.stroke)).size).toBe(PRODUCTS.length)
  })
})
