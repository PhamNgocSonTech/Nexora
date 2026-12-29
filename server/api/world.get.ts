import { count, eq, max } from 'drizzle-orm'
import { db } from '~~/server/db'
import { posts } from '~~/server/db/schema/blog'

const DAY = 86_400_000
const CACHE_SECONDS = 1800

// Cached because GitHub allows 60 anonymous requests an hour. A failure is cached as null, so an
// outage costs one slow request per window instead of one per visitor.
const commitsLast30Days = defineCachedFunction(
  async (repo: string): Promise<number | null> => {
    try {
      const commits = await $fetch<unknown[]>(`https://api.github.com/repos/${repo}/commits`, {
        query: { since: new Date(Date.now() - 30 * DAY).toISOString(), per_page: 100 },
        headers: { 'User-Agent': 'node', Accept: 'application/vnd.github+json' },
        timeout: 2500,
        retry: 0,
      })
      return commits.length
    } catch {
      return null
    }
  },
  { name: 'github-commits-30d', getKey: (repo: string) => repo.replace('/', '-'), maxAge: CACHE_SECONDS, swr: true },
)

export default defineEventHandler(async () => {
  const [[blog], nexora, buddio] = await Promise.all([
    db
      .select({ total: count(), latestAt: max(posts.publishedAt) })
      .from(posts)
      .where(eq(posts.status, 'published')),
    commitsLast30Days('PhamNgocSonTech/Nexora'),
    commitsLast30Days('PhamNgocSonTech/mdr-companion'),
  ])

  return {
    posts: blog?.total ?? 0,
    latestPostAt: blog?.latestAt?.toISOString() ?? null,
    commits: { nexora, buddio },
  }
})
