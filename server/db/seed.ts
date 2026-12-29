import 'dotenv/config'
import postgres from 'postgres'
import { drizzle } from 'drizzle-orm/postgres-js'
import * as schema from './schema'
import { portfolioItems } from './schema/portfolio'

const client = postgres(process.env.DATABASE_URL!)
const db = drizzle(client, { schema })

const items: (typeof portfolioItems.$inferInsert)[] = [
  {
    slug: 'nexora',
    title: 'Nexora — Personal Digital Ecosystem',
    description:
      'Hệ sinh thái sản phẩm cá nhân của Sơn: portfolio, blog, projects, playground, tools, CRM. Modular monolith trên Nuxt 4 + PostgreSQL self-hosted.',
    techStack: ['Nuxt 4', 'Vue 3', 'TypeScript', 'Drizzle ORM', 'PostgreSQL', 'Tailwind CSS 4', 'Docker'],
    link: 'https://github.com/PhamNgocSonTech/Nexora',
    status: 'published',
    order: 1,
  },
  {
    slug: 'buddio',
    title: 'Buddio',
    description:
      'App Windows cho tai nghe Sony, bắt đầu từ LinkBuds S: xem pin từng bên tai và hộp sạc, chỉnh chống ồn, điều khiển nhạc ngay từ khay hệ thống. Phần giao thức dựa trên dự án mã nguồn mở open-headphones-connect.',
    techStack: ['Rust', 'Tauri 2', 'Vue 3', 'TypeScript', 'Bluetooth RFCOMM'],
    link: 'https://github.com/PhamNgocSonTech/mdr-companion',
    status: 'published',
    order: 2,
  },
  {
    slug: 'hubly-legacy',
    title: 'Hubly (Legacy)',
    description:
      'Dự án SaaS CRM đời đầu — đã ngừng phát triển (Nov 2026) để dồn lực vào Nexora. Giữ làm reference về kiến trúc multi-tenant.',
    techStack: ['Next.js', 'Prisma', 'PostgreSQL', 'tRPC'],
    status: 'published',
    order: 3,
  },
  {
    slug: 'demo-dashboard',
    title: 'Demo Analytics Dashboard',
    description: 'Dashboard mẫu với realtime chart, filter đa chiều. Demo cho kỹ năng data viz + Nuxt SSR.',
    techStack: ['Nuxt', 'D3.js', 'WebSocket'],
    status: 'draft',
    order: 98,
  },
  {
    slug: 'playground-wip',
    title: 'Playground — Thử nghiệm UI motion',
    description: 'Đang làm — các thí nghiệm nhỏ về animation, canvas, WebGL.',
    techStack: ['GSAP', 'Three.js'],
    status: 'draft',
    order: 99,
  },
]

async function main() {
  console.log('🌱 Seeding portfolio_items...')
  // idempotent: xoá sạch rồi insert lại
  await db.delete(portfolioItems)
  await db.insert(portfolioItems).values(items)
  const rows = await db.select().from(portfolioItems)
  console.log(`✅ Inserted ${rows.length} items:`, rows.map((r) => r.slug).join(', '))
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e)
    process.exit(1)
  })
  .finally(() => client.end())
