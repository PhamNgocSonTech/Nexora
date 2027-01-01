import { ISLANDS, type IslandKey } from './islands'

export type ProductKey = Exclude<IslandKey, 'core'> | 'projects'

export type Product = {
  key: ProductKey
  name: string
  motto: string
  color: string
  // Same hue, dark enough for lettering on a light surface.
  ink: string
  // Pen stroke under the lettering, drawn in a 120×14 box. One per product.
  stroke: string
}

const colorOf = (key: IslandKey) => ISLANDS.find((i) => i.key === key)!.color

export const PRODUCTS: Product[] = [
  {
    key: 'portfolio',
    name: 'Portfolio',
    motto: 'About Me · My Journey',
    color: colorOf('portfolio'),
    ink: '#b45309',
    stroke: 'M4 11 L27 8 M39 9 C62 3 92 3 116 5',
  },
  {
    key: 'blog',
    name: 'Blog',
    motto: 'Read · Learn · Grow',
    color: colorOf('blog'),
    ink: '#0369a1',
    stroke: 'M36 10 C62 4 92 3 117 4',
  },
  {
    key: 'learn',
    name: 'Academy',
    motto: 'Learn · Practice · Build',
    color: colorOf('learn'),
    ink: '#c2410c',
    stroke: 'M10 9 C40 5 62 12 116 4',
  },
  {
    key: 'buddio',
    name: 'Buddio',
    motto: 'Listen · Glance · Go',
    color: colorOf('buddio'),
    ink: '#be123c',
    stroke: 'M8 9 C36 3 72 3 98 6 M108 7 h.01 M117 8 h.01',
  },
  {
    key: 'playground',
    name: 'Playground',
    motto: 'Explore · Experiment · Fun',
    color: colorOf('playground'),
    ink: '#a21caf',
    stroke: 'M34 11 C60 4 88 3 116 3 L88 11',
  },
  {
    key: 'tools',
    name: 'Tools',
    motto: 'Useful · Simple · Powerful',
    color: colorOf('tools'),
    ink: '#4d7c0f',
    stroke: 'M20 12 L116 3',
  },
  {
    key: 'crm',
    name: 'CRM',
    motto: 'Connect · Manage · Care',
    color: colorOf('crm'),
    ink: '#4338ca',
    stroke: 'M16 8 C50 3 88 2 117 3 M46 12 L92 9',
  },
  {
    key: 'projects',
    name: 'Projects',
    motto: 'Build · Showcase · Inspire',
    color: '#2dd4bf',
    ink: '#0f766e',
    stroke: 'M34 10 C58 1 98 1 117 10',
  },
]

export const productOf = (key: string) => PRODUCTS.find((p) => p.key === key)
