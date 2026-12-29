type Project = { slug: string; title: string; year?: number | null; techStack?: string[] | null; status?: string | null }

export type Era = {
  slug: string
  title: string
  year: number | null
  // Technologies first used here.
  gained: string[]
  level: number
}

// In the order they were started, from the creation date of each repository. The small HTML and CSS
// pages share one island.
const ORDER: { slug: string; title?: string; items: string[] }[] = [
  { slug: 'onstagrams', items: ['onstagrams'] },
  { slug: 'pokemon-flip-card', items: ['pokemon-flip-card'] },
  { slug: 'chit-chat', items: ['chit-chat'] },
  { slug: 'dream-diary', items: ['dream-diary'] },
  { slug: 'landing', title: 'Các trang landing', items: ['real-estate', 'lesson', 'elearning', 'personal-portfolio'] },
  { slug: 'portfolio-v2', items: ['portfolio-v2'] },
  { slug: 'nexora', items: ['nexora'] },
  { slug: 'buddio', items: ['buddio'] },
]

const NOT_A_TECHNOLOGY = new Set(['Responsive'])
const plainName = (tech: string) => tech.replace(/\s+\d+$/, '')

// Level is the share of today's technologies known at that point, so it moves only when a project
// taught something new.
export function buildTimeline(projects: Project[]): Era[] {
  const known = new Set<string>()
  const eras = ORDER.flatMap(({ slug, title, items }) => {
    const found = items.flatMap((s) => projects.filter((p) => p.slug === s))
    if (!found.length) return []
    const gained = [...new Set(found.flatMap((p) => p.techStack ?? []).map(plainName))].filter(
      (t) => !known.has(t) && !NOT_A_TECHNOLOGY.has(t),
    )
    gained.forEach((t) => known.add(t))
    return [{ slug, title: title ?? found[0]!.title, year: found[0]!.year ?? null, gained, known: known.size }]
  })
  const start = { slug: 'start', title: 'Trước khi bắt đầu', year: eras[0]?.year ?? null, gained: [], level: 1 }
  return [
    start,
    ...eras.map(({ known: count, ...era }) => ({ ...era, level: 1 + Math.round((99 * count) / known.size) })),
  ]
}

export const RANKS = ['Tân binh', 'Đồng', 'Bạc', 'Vàng', 'Huyền thoại'] as const
export type Rank = 0 | 1 | 2 | 3 | 4
export const rankOf = (level: number): Rank => (level >= 100 ? 4 : level >= 60 ? 3 : level >= 35 ? 2 : level >= 10 ? 1 : 0)
