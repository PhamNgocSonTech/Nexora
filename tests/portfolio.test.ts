import { existsSync, readFileSync } from 'node:fs'
import { describe, it, expect } from 'vitest'
import { PORTFOLIO } from '../server/db/portfolio-data'
import { filterItems, toFilter, type PortfolioItem } from '~/utils/portfolio'

const published = PORTFOLIO.filter((p) => p.status === 'published')

describe('portfolio data', () => {
  it('has a unique slug for every project', () => {
    expect(new Set(PORTFOLIO.map((p) => p.slug)).size).toBe(PORTFOLIO.length)
  })

  it('points every image at a file that ships with the site', () => {
    for (const p of PORTFOLIO) if (p.imageUrl) expect(existsSync(`public${p.imageUrl}`), p.imageUrl).toBe(true)
  })

  it('has every photograph of Buddio', () => {
    const files = readFileSync('app/components/portfolio/BuddioTour.vue', 'utf8').match(/\/img\/buddio\/[\w-]+\.webp/g)!
    expect(files.length).toBeGreaterThan(3)
    for (const f of files) expect(existsSync(`public${f}`), f).toBe(true)
  })

  it('never swaps the demo and source links', () => {
    for (const p of PORTFOLIO) {
      if (p.repoUrl) expect(p.repoUrl).toMatch(/^https:\/\/github\.com\/PhamNgocSonTech\/[\w-]+$/)
      if (p.demoUrl) expect(p.demoUrl).toMatch(/^https:\/\/(?!github\.com)/)
    }
  })

  it('shows only projects that say what they are', () => {
    expect(published).toHaveLength(12)
    for (const p of published) expect(p.description, p.slug).toBeTruthy()
  })
})

describe('portfolio filter', () => {
  const items = published as unknown as PortfolioItem[]

  it('keeps only the chosen kind', () => {
    expect(filterItems(items, 'landing')).toHaveLength(4)
    expect(filterItems(items, 'all')).toHaveLength(items.length)
  })

  it('falls back to everything for an unknown value', () => {
    expect(toFilter('nope')).toBe('all')
    expect(toFilter(undefined)).toBe('all')
    expect(toFilter('webapp')).toBe('webapp')
  })
})
