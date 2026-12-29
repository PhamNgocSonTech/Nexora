import { and, desc, eq, inArray } from 'drizzle-orm'
import { db } from '~~/server/db'
import { posts, tags, postTags } from '~~/server/db/schema/blog'
import { users } from '~~/server/db/schema/users'

export default defineEventHandler(async (event) => {
  const query = getQuery(event)
  const tagSlug = typeof query.tag === 'string' ? query.tag : undefined

  // Base filter: published
  const conditions = [eq(posts.status, 'published')]

  // Tag filter via subquery on post_tags
  if (tagSlug) {
    const matching = db
      .select({ postId: postTags.postId })
      .from(postTags)
      .innerJoin(tags, eq(tags.id, postTags.tagId))
      .where(eq(tags.slug, tagSlug))
    conditions.push(inArray(posts.id, matching))
  }

  const rows = await db
    .select({
      id: posts.id,
      slug: posts.slug,
      title: posts.title,
      excerpt: posts.excerpt,
      coverImageUrl: posts.coverImageUrl,
      readingTime: posts.readingTime,
      publishedAt: posts.publishedAt,
      author: {
        displayName: users.displayName,
        avatarUrl: users.avatarUrl,
      },
    })
    .from(posts)
    .leftJoin(users, eq(users.id, posts.authorId))
    .where(and(...conditions))
    .orderBy(desc(posts.publishedAt))

  // Fetch tags per post (one aggregated query)
  const postIds = rows.map((r) => r.id)
  const tagRows = postIds.length
    ? await db
        .select({
          postId: postTags.postId,
          slug: tags.slug,
          name: tags.name,
        })
        .from(postTags)
        .innerJoin(tags, eq(tags.id, postTags.tagId))
        .where(inArray(postTags.postId, postIds))
    : []

  const tagsByPost = new Map<string, { slug: string; name: string }[]>()
  for (const t of tagRows) {
    const list = tagsByPost.get(t.postId) ?? []
    list.push({ slug: t.slug, name: t.name })
    tagsByPost.set(t.postId, list)
  }

  const items = rows.map((r) => ({ ...r, tags: tagsByPost.get(r.id) ?? [] }))
  return { items, filter: tagSlug ?? null }
})
