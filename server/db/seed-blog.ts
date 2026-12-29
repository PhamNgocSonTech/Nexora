import 'dotenv/config'
import postgres from 'postgres'
import { drizzle } from 'drizzle-orm/postgres-js'
import { eq } from 'drizzle-orm'
import * as schema from './schema'
import { posts, tags, postTags } from './schema/blog'
import { users } from './schema/users'

const client = postgres(process.env.DATABASE_URL!)
const db = drizzle(client, { schema })

const WHY_SELF_HOST = `Các project trước của tôi đều nằm trên Vercel, Netlify hoặc GitHub Pages. Đẩy code lên là có link gửi cho người khác xem, tiện và miễn phí. Với Nexora, tôi muốn thử con đường khó hơn: tự dựng server.

Lúc viết bài này, Nexora vẫn chạy trên máy tôi. Đây là lý do và kế hoạch, chưa phải bài tổng kết.

## Ba lý do

**1. Tôi muốn hiểu phần phía sau.** Dùng Vercel, tôi biết cách deploy nhưng không biết request đi qua đâu, log nằm ở chỗ nào, hay phải làm gì khi database hỏng. Tự dựng thì buộc phải biết.

**2. Tôi đang đi tìm việc.** Nhiều tin tuyển full-stack có nhắc tới Docker, CI/CD, Linux. Ghi mấy từ đó vào CV thì dễ. Tôi muốn có một thứ đang chạy thật để mở ra và giải thích được từng phần.

**3. Một chỗ cho nhiều project.** Tôi có vài project nhỏ, mỗi cái nằm một nơi. Một VPS nhỏ có thể gom hết về, kèm luôn database.

## Những gì phải đánh đổi

- **Mất thời gian hơn:** Nginx, chứng chỉ HTTPS, backup đều phải tự làm.
- **Phải tự theo dõi:** server sập thì tôi là người phải biết đầu tiên.
- **Dễ sai hơn:** không ai cấu hình bảo mật sẵn cho mình.

Nếu cần đưa một trang lên mạng ngay tối nay, tôi vẫn chọn Vercel. Nexora là chỗ để học nên tôi chấp nhận đi chậm.

## Kế hoạch

- **Reverse proxy:** Nginx
- **HTTPS:** Let's Encrypt, tự gia hạn bằng certbot
- **Container:** Docker Compose, chưa cần Kubernetes
- **Deploy:** GitHub Actions kiểm tra code trước, qua hết mới đưa lên server

Phần kiểm tra code bằng GitHub Actions đã chạy. Khi server lên thật, tôi sẽ viết tiếp, kể cả những chỗ làm hỏng.`

const TECH_STACK = `Nexora gom portfolio, blog và các công cụ tôi tự làm vào **một codebase Nuxt duy nhất**. Hiện portfolio và blog đã chạy, các phần khác còn đang xây. Dưới đây là lý do tôi chọn từng mảnh.

## Nuxt, vì tôi quen Vue

Phần lớn project cũ của tôi viết bằng Vue. Tôi có làm React trong Onstagrams, một project nhóm, nhưng Vue vẫn là thứ tôi viết nhanh và chắc tay nhất. Nuxt cho tôi thêm ba thứ mà Vue thuần không có sẵn:

- **Trang được dựng trên server**, nên Google đọc được nội dung và người xem không phải nhìn trang trắng.
- **Thư mục \`pages/\` chính là đường dẫn**, không phải tự khai báo router.
- **API nằm cùng project**, không cần dựng riêng một server Express như trước.

## PostgreSQL và Drizzle

Trước đây tôi hay dùng MongoDB. Lần này dữ liệu có nhiều quan hệ: bài viết có tác giả, có nhiều tag, tag lại thuộc nhiều bài. Database quan hệ hợp hơn.

Tôi chọn Drizzle vì schema viết bằng TypeScript, còn câu query đọc gần như SQL:

\`\`\`ts
const rows = await db
  .select()
  .from(posts)
  .where(eq(posts.status, 'published'))
  .orderBy(desc(posts.publishedAt))
\`\`\`

Vừa làm vừa học SQL, thay vì để thư viện giấu mất.

## nuxt-auth-utils cho phần đăng nhập

Phần này chưa làm. Nexora chỉ cần một tài khoản admin, nên một thư viện nhỏ quản lý session là đủ, chưa cần bộ đăng nhập nhiều nhà cung cấp.

## Tailwind 3, chưa lên 4

Module Tailwind cho Nuxt mà tôi dùng đang chạy bản 3. Nâng lên bản 4 phải đổi cách cấu hình, mà lúc này tôi chưa cần gì ở bản mới.

## Chưa dùng shadcn-vue

Trang hiện tại chưa có form hay hộp thoại phức tạp, tự viết component là đủ. Tới lúc làm trang admin thì tôi sẽ cân nhắc lại.`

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
  bio: 'Lập trình viên full-stack, quen tay nhất với Vue. Làm Nexora vào buổi tối và cuối tuần.',
  role: 'admin',
}

const POST_SEEDS = [
  {
    slug: 'vi-sao-self-host-thay-vi-vercel',
    title: 'Vì sao tôi muốn tự host Nexora thay vì dùng Vercel',
    excerpt:
      'Project cũ của tôi đều nằm trên Vercel và Netlify. Lần này tôi muốn tự dựng server. Ba lý do, và những gì phải đánh đổi.',
    body: WHY_SELF_HOST,
    coverImageUrl: '/img/blog/self-host.svg',
    readingTime: 2,
    status: 'published' as const,
    publishedAt: new Date('2026-11-28T10:00:00Z'),
    tags: ['self-hosting', 'devops', 'retrospective'],
  },
  {
    slug: 'tech-stack-cua-nexora',
    title: 'Tech stack của Nexora: vì sao chọn từng mảnh',
    excerpt:
      'Nuxt, PostgreSQL, Drizzle, Tailwind. Tôi chọn từng thứ vì lý do gì, và thứ gì tôi cố tình chưa dùng.',
    body: TECH_STACK,
    coverImageUrl: '/img/blog/tech-stack.svg',
    readingTime: 3,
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
