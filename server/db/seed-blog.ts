import 'dotenv/config'
import postgres from 'postgres'
import { drizzle } from 'drizzle-orm/postgres-js'
import { eq } from 'drizzle-orm'
import * as schema from './schema'
import { posts, tags, postTags } from './schema/blog'
import { users } from './schema/users'

const client = postgres(process.env.DATABASE_URL!)
const db = drizzle(client, { schema })

const WHY_SELF_HOST = `Vercel đẹp, deploy 1 click, miễn phí tier hobby. Dừng dùng Vercel là một quyết định ngược dòng. Vậy tại sao tôi vẫn làm?

## Ba lý do

**1. Hiểu hạ tầng, không tô son nó.** Khi bạn "deploy" bằng cách push lên Vercel, bạn không hiểu edge function đi đâu, cache sống ở tầng nào, log tra ở đâu khi 500. Tôi muốn tự chịu trách nhiệm: Nginx, systemd, journalctl, Postgres restore — nằm trong tay.

**2. CV booster thật sự.** 90% ứng viên full-stack tôi phỏng vấn (và chính tôi lúc trước) đều "biết Docker" ở mức \`docker-compose up\`. Rất ít người tự dựng VPS, cấu hình reverse proxy, tự renew TLS. Chứng minh được điều đó = tách khỏi đám đông.

**3. Chi phí dài hạn.** Một VPS 6$/tháng chạy được cả Nexora + 3-4 side project khác. Vercel Pro 20$/tháng chỉ để host **1** project có nhiều traffic nhẹ.

## Trade-off tôi chấp nhận

- **Lạnh tay hơn:** mất 2-3 tiếng dựng Nginx + Let's Encrypt lần đầu.
- **Phải tự monitor:** không có dashboard built-in như Vercel.
- **Downtime khi reboot:** so với Vercel's 99.99%.

Nhưng cái tôi được: kiểm soát toàn phần, học thật, chi phí thấp.

## Stack tôi chọn

- **VPS:** Hetzner CX22 (4$/tháng, 4GB RAM, EU)
- **Reverse proxy:** Nginx (quen hơn Caddy, cấu hình chi tiết hơn)
- **TLS:** certbot auto-renew
- **Container:** Docker Compose (chưa cần K8s)
- **Deploy:** GitHub Actions SSH vào VPS, \`git pull\` + \`docker compose up -d --build\`

Đơn giản, chạy được, debug được — ba tiêu chí tôi theo.`

const TECH_STACK = `Nexora là modular monolith chạy tất cả module (portfolio, blog, projects, playground, tools, admin) trong **1 codebase Nuxt duy nhất**. Dưới đây là lý do tôi chọn từng mảnh.

## Nuxt 4 thay vì Next.js

Tôi dùng cả hai production. Chọn Nuxt vì:

- **File-based routing minh bạch hơn.** Thư mục \`pages/\` là route — không có \`app/\` vs \`pages/\` nhập nhằng như Next 13+.
- **Vue 3 Composition API ergonomic hơn React hooks** cho side project. \`useFetch\` + \`useState\` cùng kiểu, không cần nhớ \`useSWR\` vs \`useQuery\` vs server component.
- **Auto-import khỏi \`import\` dài dòng.**

## Postgres + Drizzle, không Prisma

Prisma mạnh nhưng:

- Schema syntax riêng (\`.prisma\` file) — phải học thêm.
- Query engine binary 20MB — chậm deploy.
- Migration khó tùy chỉnh khi cần raw SQL.

Drizzle:

- Schema **là TypeScript**. Đọc là hiểu.
- Query giống SQL, không giấu gì.
- Migration \`.sql\` thẳng, review PR dễ.

\`\`\`ts
const rows = await db
  .select()
  .from(posts)
  .where(eq(posts.status, 'published'))
  .orderBy(desc(posts.publishedAt))
\`\`\`

## nuxt-auth-utils thay vì Lucia/Auth.js

Auth.js ôm quá nhiều provider — tôi chỉ cần 1 admin login. nuxt-auth-utils:

- Session cookie \`httpOnly\` + \`sameSite\`.
- Hash password bằng \`scrypt\` built-in.
- API \`setUserSession\` / \`getUserSession\` 2 dòng là xong.

## Tailwind 3 không phải 4

Tailwind 4 engine mới nhanh hơn nhưng:

- Chưa stable với \`@nuxtjs/tailwindcss\` v6 tại thời điểm start.
- Breaking change config syntax.

Đợi hệ sinh thái ổn mới upgrade.

## Không dùng shadcn-vue (chưa)

Dùng tokens Tailwind + CSS vars tự quản lý đủ cho giai đoạn này. shadcn-vue thêm vào khi cần Dialog/Combobox phức tạp.`

const TAG_SEEDS = [
  { slug: 'self-hosting', name: 'Self-hosting' },
  { slug: 'devops', name: 'DevOps' },
  { slug: 'nuxt', name: 'Nuxt' },
  { slug: 'drizzle', name: 'Drizzle' },
  { slug: 'typescript', name: 'TypeScript' },
  { slug: 'retrospective', name: 'Retrospective' },
]

const AUTHOR = {
  email: 'son@nexora.dev',
  passwordHash: 'seed-placeholder-not-usable',
  name: 'son',
  displayName: 'Sơn',
  avatarUrl: '/img/author/son.svg',
  bio: 'Solo full-stack. Viết Nexora buổi tối. Thích tự dựng hạ tầng hơn là bật switch.',
  role: 'admin',
}

const POST_SEEDS = [
  {
    slug: 'vi-sao-self-host-thay-vi-vercel',
    title: 'Vì sao tôi tự host Nexora thay vì dùng Vercel',
    excerpt:
      'Vercel đẹp, deploy 1-click, free tier xài khỏe. Nhưng tôi vẫn tự dựng VPS. Ba lý do, một trade-off.',
    body: WHY_SELF_HOST,
    coverImageUrl: '/img/blog/self-host.svg',
    readingTime: 4,
    status: 'published' as const,
    publishedAt: new Date('2026-11-28T10:00:00Z'),
    tags: ['self-hosting', 'devops', 'retrospective'],
  },
  {
    slug: 'tech-stack-cua-nexora',
    title: 'Tech stack của Nexora — vì sao chọn từng mảnh',
    excerpt:
      'Nuxt 4, Drizzle, nuxt-auth-utils, Tailwind. Không Prisma, không shadcn-vue (chưa). Lý do từng cái.',
    body: TECH_STACK,
    coverImageUrl: '/img/blog/tech-stack.svg',
    readingTime: 5,
    status: 'published' as const,
    publishedAt: new Date('2026-11-30T14:30:00Z'),
    tags: ['nuxt', 'drizzle', 'typescript', 'devops'],
  },
]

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
