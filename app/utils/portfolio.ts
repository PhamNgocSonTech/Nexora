import { CORE, ISLANDS, type Island } from './islands'

export type PortfolioCategory = 'product' | 'webapp' | 'landing'

export type PortfolioItem = {
  id: string
  slug: string
  title: string
  description: string | null
  techStack: string[] | null
  category: PortfolioCategory
  imageUrl: string | null
  demoUrl: string | null
  repoUrl: string | null
  highlights: string[]
  year: number | null
}

export const FILTERS = [
  { value: 'all', label: 'Tất cả' },
  { value: 'product', label: 'Đang làm' },
  { value: 'webapp', label: 'Web app' },
  { value: 'landing', label: 'Landing' },
] as const

export type PortfolioFilter = (typeof FILTERS)[number]['value']

export const toFilter = (v: unknown): PortfolioFilter => FILTERS.find((f) => f.value === v)?.value ?? 'all'

export const filterItems = (items: PortfolioItem[], filter: PortfolioFilter) =>
  filter === 'all' ? items : items.filter((i) => i.category === filter)

// Products of the ecosystem are pictured by their island instead of a screenshot.
export const islandOf = (slug: string): Island | undefined =>
  slug === 'nexora' ? CORE : ISLANDS.find((i) => i.key === slug)
