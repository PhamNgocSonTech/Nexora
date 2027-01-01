import { and, eq } from 'drizzle-orm'
import { db } from '~~/server/db'
import { posts } from '~~/server/db/schema/blog'
import { portfolioItems } from '~~/server/db/schema/portfolio'
import { COMPARES, LESSONS, TRACKS } from '~~/server/learn'

// /og/<page>.png is the share picture of /<page>. Only pages that exist get one.
const PAGES: Record<string, Card> = {
  home: { title: 'Nexora là quần đảo tôi tự tay dựng', sub: 'Mỗi đảo là một sản phẩm: portfolio, blog, academy và những công cụ đang xây.' },
  portfolio: { title: 'Tôi là Sơn, tôi làm web', sub: 'Những dự án tôi đã làm, treo trong một phòng tranh.', island: 'portfolio', brand: 'Portfolio' },
  cv: { title: 'CV của Phạm Ngọc Sơn', sub: 'Luôn khớp với bản mới nhất.', island: 'portfolio', brand: 'Portfolio' },
  blog: { title: 'Ghi chép khi dựng Nexora', sub: 'Chọn gì, vì sao, và đánh đổi những gì.', island: 'blog', brand: 'Blog' },
  learn: { title: 'Học Vue trước, rồi tới Nuxt', sub: 'Lộ trình có minh họa tương tác, dẫn về tài liệu chính thức.', island: 'learn', brand: 'Academy' },
  'how-it-works': { title: 'Nexora chạy thế nào?', sub: 'Một request đi qua những đâu, đo thật trên máy bạn.', island: 'core' },
  brand: { title: 'Thương hiệu Nexora', sub: 'Logo, màu sắc và nét chữ của từng đảo.', island: 'core' },
}

async function cardOf(path: string): Promise<Card | undefined> {
  if (Object.hasOwn(PAGES, path)) return PAGES[path]
  const [area, one = '', two = '', ...more] = path.split('/')
  if (more.length) return
  const academy = { island: 'learn', brand: 'Academy' }
  if (area === 'learn' && one === 'compare') {
    const c = COMPARES.find((c) => c.id === two)
    return c && { title: c.question, sub: c.verdict, ...academy }
  }
  if (area === 'learn' && two) {
    const l = LESSONS.find((l) => l.track === one && l.id === two)
    return l && { title: l.title, sub: l.intro, ...academy }
  }
  if (area === 'learn') {
    const t = TRACKS.find((t) => t.id === one)
    return t && { title: t.question, sub: `${t.stages.length} chặng, ${t.stages.reduce((n, s) => n + s.chapters.length, 0)} chương, có minh họa tương tác.`, ...academy }
  }
  if (two) return
  if (area === 'portfolio') {
    const [p] = await db.select({ title: portfolioItems.title, sub: portfolioItems.description }).from(portfolioItems).where(and(eq(portfolioItems.slug, one), eq(portfolioItems.status, 'published'))).limit(1)
    const own = one === 'buddio' ? { island: 'buddio', brand: 'Buddio' } : { island: one === 'nexora' ? 'core' : 'portfolio', brand: 'Portfolio' }
    return p && { title: p.title, sub: p.sub ?? undefined, ...own }
  }
  if (area === 'blog') {
    const [p] = await db.select({ title: posts.title, sub: posts.excerpt }).from(posts).where(and(eq(posts.slug, one), eq(posts.status, 'published'))).limit(1)
    return p && { title: p.title, sub: p.sub ?? undefined, island: 'blog', brand: 'Blog' }
  }
}

// Drawn once for each text. Only real pages get here, so there are never many.
const drawn = new Map<string, Promise<Uint8Array>>()

export default defineEventHandler(async (event) => {
  const path = (getRouterParam(event, 'path') ?? '').replace(/\.png$/, '')
  const card = await cardOf(path)
  if (!card) throw createError({ statusCode: 404, statusMessage: 'No picture for this page' })
  const key = JSON.stringify(card)
  if (!drawn.has(key)) {
    const png = ogPng(card)
    png.catch(() => drawn.delete(key))
    drawn.set(key, png)
  }
  setHeader(event, 'content-type', 'image/png')
  setHeader(event, 'cache-control', 'public, max-age=86400')
  return Buffer.from((await drawn.get(key))!)
})
