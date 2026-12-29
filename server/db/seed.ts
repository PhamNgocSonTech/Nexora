import 'dotenv/config'
import postgres from 'postgres'
import { drizzle } from 'drizzle-orm/postgres-js'
import * as schema from './schema'
import { portfolioItems } from './schema/portfolio'
import { PORTFOLIO } from './portfolio-data'

const client = postgres(process.env.DATABASE_URL!)
const db = drizzle(client, { schema })

async function main() {
  console.log('🌱 Seeding portfolio_items...')
  // idempotent: xoá sạch rồi insert lại
  await db.delete(portfolioItems)
  await db.insert(portfolioItems).values(PORTFOLIO)
  const rows = await db.select().from(portfolioItems)
  console.log(`✅ Inserted ${rows.length} items:`, rows.map((r) => r.slug).join(', '))
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e)
    process.exit(1)
  })
  .finally(() => client.end())
