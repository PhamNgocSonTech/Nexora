import { and, eq } from 'drizzle-orm'
import { parseMarkdown } from '@nuxtjs/mdc/runtime'
import { db } from '~~/server/db'
import { posts, tags, postTags } from '~~/server/db/schema/blog'
import { users } from '~~/server/db/schema/users'

export default defineEventHandler(async (event) => {
  const slug = getRouterParam(event, 'slug')
  if (!slug) throw createError({ statusCode: 400, statusMessage: 'Missing slug' })

  const [row] = await db
    .select({
      id: posts.id,
      slug: posts.slug,
      title: posts.title,
      excerpt: posts.excerpt,
      body: posts.body,
      coverImageUrl: posts.coverImageUrl,
      readingTime: posts.readingTime,
      publishedAt: posts.publishedAt,
      author: {
        displayName: users.displayName,
        avatarUrl: users.avatarUrl,
        bio: users.bio,
      },
    })
    .from(posts)
    .leftJoin(users, eq(users.id, posts.authorId))
    .where(and(eq(posts.slug, slug), eq(posts.status, 'published')))
    .limit(1)

  if (!row) throw createError({ statusCode: 404, statusMessage: 'Post not found' })

  const postTagRows = await db
    .select({ slug: tags.slug, name: tags.name })
    .from(postTags)
    .innerJoin(tags, eq(tags.id, postTags.tagId))
    .where(eq(postTags.postId, row.id))

  const parsed = await parseMarkdown(row.body, {
    highlight: {
      theme: { default: 'github-dark', dark: 'github-dark' },
    },
  })

  return {
    ...row,
    body: parsed.body,
    tags: postTagRows,
  }
})
