import 'dotenv/config'
import postgres from 'postgres'
import { drizzle } from 'drizzle-orm/postgres-js'
import { eq } from 'drizzle-orm'
import * as schema from './schema'
import { posts, tags, postTags } from './schema/blog'
import { users } from './schema/users'
import { POST_SEEDS, TAG_SEEDS } from './blog-data'

const client = postgres(process.env.DATABASE_URL!)
const db = drizzle(client, { schema })

const AUTHOR = {
  email: 'son@nexora.dev',
  passwordHash: 'seed-placeholder-not-usable',
  name: 'son',
  displayName: 'Sơn',
  avatarUrl: '/img/author/son.svg',
  bio: 'Lập trình viên full-stack, quen tay nhất với Vue. Làm Nexora vào buổi tối và cuối tuần.',
  role: 'admin',
}

async function main() {
  console.log('🌱 Seeding blog (users + tags + posts + relations)...')

  // Clean in FK order: posts (cascades post_tags) → tags → user
  await db.delete(posts)
  await db.delete(tags)
  await db.delete(users).where(eq(users.email, AUTHOR.email))

  // Author
  const [author] = await db.insert(users).values(AUTHOR).returning()
  if (!author) throw new Error('Failed to insert author')
  console.log(`  · author: ${author.displayName}`)

  // Tags
  const insertedTags = await db.insert(tags).values(TAG_SEEDS).returning()
  const tagBySlug = new Map(insertedTags.map((t) => [t.slug, t]))
  console.log(`  · ${insertedTags.length} tags`)

  // Posts
  for (const p of POST_SEEDS) {
    const { tags: postTagSlugs, ...rest } = p
    const [inserted] = await db
      .insert(posts)
      .values({ ...rest, authorId: author.id })
      .returning()
    if (!inserted) throw new Error(`Failed to insert post ${p.slug}`)

    if (postTagSlugs.length) {
      await db.insert(postTags).values(
        postTagSlugs
          .map((s) => tagBySlug.get(s))
          .filter((t): t is NonNullable<typeof t> => !!t)
          .map((t) => ({ postId: inserted.id, tagId: t.id })),
      )
    }
    console.log(`  · post: ${inserted.slug} [${postTagSlugs.join(', ')}]`)
  }

  console.log('✅ Done')
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e)
    process.exit(1)
  })
  .finally(() => client.end())
