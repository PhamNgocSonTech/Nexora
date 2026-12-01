import { desc, eq } from 'drizzle-orm'
import { db } from '~~/server/db'
import { posts } from '~~/server/db/schema/blog'

function escape(s: string) {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

export default defineEventHandler(async (event) => {
  const rows = await db
    .select({
      slug: posts.slug,
      title: posts.title,
      excerpt: posts.excerpt,
      publishedAt: posts.publishedAt,
    })
    .from(posts)
    .where(eq(posts.status, 'published'))
    .orderBy(desc(posts.publishedAt))

  const req = event.node.req
  const base = `${req.headers['x-forwarded-proto'] || 'http'}://${req.headers.host}`

  const items = rows
    .map(
      (r) => `
    <item>
      <title>${escape(r.title)}</title>
      <link>${base}/blog/${r.slug}</link>
      <guid>${base}/blog/${r.slug}</guid>
      <pubDate>${r.publishedAt ? new Date(r.publishedAt).toUTCString() : ''}</pubDate>
      <description>${escape(r.excerpt || '')}</description>
    </item>`,
    )
    .join('')

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>Nexora — Blog</title>
    <link>${base}/blog</link>
    <description>Sơn viết về self-hosting, full-stack, và stack mình xài.</description>
    <language>vi</language>${items}
  </channel>
</rss>`

  setHeader(event, 'Content-Type', 'application/xml; charset=utf-8')
  return xml
})
