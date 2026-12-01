import { and, eq } from 'drizzle-orm'
import { db } from '~~/server/db'
import { portfolioItems } from '~~/server/db/schema/portfolio'

export default defineEventHandler(async (event) => {
  const slug = getRouterParam(event, 'slug')
  if (!slug) {
    throw createError({ statusCode: 400, statusMessage: 'Missing slug' })
  }
  const [row] = await db
    .select()
    .from(portfolioItems)
    .where(and(eq(portfolioItems.slug, slug), eq(portfolioItems.status, 'published')))
    .limit(1)
  if (!row) {
    throw createError({ statusCode: 404, statusMessage: 'Portfolio item not found' })
  }
  return row
})
