import { pgTable, uuid, varchar, text, jsonb, integer, timestamp, pgEnum } from 'drizzle-orm/pg-core'

export const portfolioStatus = pgEnum('portfolio_status', ['draft', 'published'])

export type PortfolioCategory = 'product' | 'webapp' | 'landing'

export const portfolioItems = pgTable('portfolio_items', {
  id: uuid('id').defaultRandom().primaryKey(),
  slug: varchar('slug', { length: 120 }).notNull().unique(),
  title: varchar('title', { length: 200 }).notNull(),
  description: text('description'),
  techStack: jsonb('tech_stack').$type<string[]>().default([]),
  imageUrl: varchar('image_url', { length: 500 }),
  link: varchar('link', { length: 500 }),
  category: varchar('category', { length: 20 }).$type<PortfolioCategory>().notNull().default('webapp'),
  demoUrl: varchar('demo_url', { length: 500 }),
  repoUrl: varchar('repo_url', { length: 500 }),
  highlights: jsonb('highlights').$type<string[]>().notNull().default([]),
  year: integer('year'),
  status: portfolioStatus('status').notNull().default('draft'),
  order: integer('order').default(0),
  createdAt: timestamp('created_at').defaultNow().notNull(),
})
