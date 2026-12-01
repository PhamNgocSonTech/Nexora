import { asc, eq } from 'drizzle-orm'
import { db } from '~~/server/db'
import { portfolioItems } from '~~/server/db/schema/portfolio'

export default defineEventHandler(async () => {
  const rows = await db
    .select()
    .from(portfolioItems)
    .where(eq(portfolioItems.status, 'published'))
    .orderBy(asc(portfolioItems.order), asc(portfolioItems.createdAt))
  return { items: rows }
})
