import { and, desc, eq, inArray, ne, sql } from 'drizzle-orm'
import { db } from '~~/server/db'
import { posts, tags, postTags } from '~~/server/db/schema/blog'

export default defineEventHandler(async (event) => {
  const slug = getRouterParam(event, 'slug')
  if (!slug) throw createError({ statusCode: 400, statusMessage: 'Missing slug' })

  const [current] = await db
    .select({ id: posts.id })
    .from(posts)
    .where(eq(posts.slug, slug))
    .limit(1)
  if (!current) throw createError({ statusCode: 404, statusMessage: 'Post not found' })

  const currentTags = await db
    .select({ tagId: postTags.tagId })
    .from(postTags)
    .where(eq(postTags.postId, current.id))

  const currentTagIds = currentTags.map((t) => t.tagId)

  if (!currentTagIds.length) return { items: [] }

  // Score candidates by shared tag count
  const sharedCount = sql<number>`count(distinct ${postTags.tagId})`.mapWith(Number)
  const candidates = await db
    .select({
      id: posts.id,
      slug: posts.slug,
      title: posts.title,
      excerpt: posts.excerpt,
      coverImageUrl: posts.coverImageUrl,
      readingTime: posts.readingTime,
      publishedAt: posts.publishedAt,
      score: sharedCount.as('score'),
    })
    .from(posts)
    .innerJoin(postTags, eq(postTags.postId, posts.id))
    .where(
      and(
        ne(posts.id, current.id),
        eq(posts.status, 'published'),
        inArray(postTags.tagId, currentTagIds),
      ),
    )
    .groupBy(posts.id)
    .orderBy(desc(sharedCount), desc(posts.publishedAt))
    .limit(3)

  // Attach tags per candidate
  const ids = candidates.map((c) => c.id)
  const tagRows = ids.length
    ? await db
        .select({ postId: postTags.postId, slug: tags.slug, name: tags.name })
        .from(postTags)
        .innerJoin(tags, eq(tags.id, postTags.tagId))
        .where(inArray(postTags.postId, ids))
    : []
  const tagsByPost = new Map<string, { slug: string; name: string }[]>()
  for (const t of tagRows) {
    const list = tagsByPost.get(t.postId) ?? []
    list.push({ slug: t.slug, name: t.name })
    tagsByPost.set(t.postId, list)
  }

  return {
    items: candidates.map((c) => ({ ...c, tags: tagsByPost.get(c.id) ?? [] })),
  }
})
