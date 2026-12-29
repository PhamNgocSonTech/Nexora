import { eq } from 'drizzle-orm'
import { db } from '~~/server/db'
import { portfolioItems } from '~~/server/db/schema/portfolio'

export default defineEventHandler(async () => {
  const { slug, title, year, techStack } = portfolioItems
  return buildTimeline(await db.select({ slug, title, year, techStack }).from(portfolioItems).where(eq(portfolioItems.status, 'published')))
})
