// Turns the public FlowCV page into the same CV, piece by piece and word for word, so that what
// is typed on FlowCV is what /cv shows. Only text, links and icon outlines are taken, never HTML.
export type SheetSpan = { text: string; bold?: boolean; italic?: boolean; url?: string }
export type SheetLine = { spans: SheetSpan[]; bullet: boolean; level: number }
export type SheetIcon = { box: string; paths: string[] }
export type SheetEntry = { title: string; url?: string; subtitle: string; subtitleUrl?: string; date: string; place: string; lines: SheetLine[] }
export type SheetSection = { id: string; heading: string; icon?: SheetIcon; entries: SheetEntry[]; groups: { name: string; lines: SheetLine[] }[] }
export type SheetDetail = { key: string; text: string; url?: string; icon?: SheetIcon }
export type Sheet = { name: string; title: string; photo?: string; accent: string; details: SheetDetail[]; sections: SheetSection[] }

// Phone number, birth date and home address are on the same page. Only details named here get through.
const PUBLIC_DETAILS = ['displayEmail', 'email', 'website', 'github', 'gitlab', 'linkedIn', 'linkedin', 'nationality']

const UUID = '[\\da-f]{8}-[\\da-f-]{27}'
const ENTITIES: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' }
const decode = (s: string) =>
  s
    .replace(/&(?:#x([\da-f]+)|#(\d+)|(\w+));/gi, (all, hex, dec, name) => (hex || dec ? String.fromCodePoint(parseInt(hex ?? dec, hex ? 16 : 10)) : (ENTITIES[name] ?? all)))
    .replace(/[\u2060\u200b]/g, '')
const text = (html: string) => decode(html.replace(/<svg[\s\S]*?<\/svg>/g, '').replace(/<[^>]+>/g, '')).replace(/\s+/g, ' ').trim()
const safeUrl = (url?: string) => (url && /^(https?:\/\/|mailto:)/i.test(decode(url)) ? decode(url) : undefined)

function spansOf(html: string): SheetSpan[] {
  const spans: SheetSpan[] = []
  let bold = 0
  let italic = 0
  let url: string | undefined
  const clean = html.replace(/<svg[\s\S]*?<\/svg>/g, '').replace(/<span[^>]*font-size: 1px[^>]*>[^<]*<\/span>/g, '')
  for (const [, close, tag, attrs, words] of clean.matchAll(/<(\/?)([a-z]+)([^>]*)>|([^<]+)/gi)) {
    if (words) {
      const t = decode(words)
      if (!t) continue
      const last = spans.at(-1)
      if (last && !!last.bold === bold > 0 && !!last.italic === italic > 0 && last.url === url) last.text += t
      else spans.push({ text: t, ...(bold > 0 && { bold: true }), ...(italic > 0 && { italic: true }), ...(url && { url }) })
    } else if (/^(strong|b)$/i.test(tag!)) bold += close ? -1 : 1
    else if (/^(em|i)$/i.test(tag!)) italic += close ? -1 : 1
    else if (/^a$/i.test(tag!)) url = close ? undefined : safeUrl(attrs!.match(/href="([^"]+)"/)?.[1])
  }
  return spans
}

function iconOf(html: string): SheetIcon | undefined {
  const svg = html.match(/<svg[^>]*viewBox="([\d\s.-]+)"[^>]*>([\s\S]*?)<\/svg>/)
  if (!svg) return
  // Letters, digits and separators are all a path can hold; anything else is not a path.
  const paths = [...svg[2]!.matchAll(/<path(?![^>]*fill="none")[^>]*\sd="([^"]+)"/g)].map((m) => m[1]!).filter((d) => /^[\w\s,.+-]+$/.test(d))
  return paths.length ? { box: svg[1]!, paths } : undefined
}

const linesOf = (html: string, id: string): SheetLine[] =>
  [...html.matchAll(new RegExp(`<(li|p)[^>]*id="tag-${id}-\\d+"([^>]*)>([\\s\\S]*?)</\\1>`, 'g'))]
    .map(([, tag, attrs, inner]) => ({
      spans: spansOf(inner!),
      bullet: tag === 'li',
      level: tag === 'li' ? Math.round(Number(attrs!.match(/padding-inline-start: ([\d.]+)em/)?.[1] ?? 0)) : 0,
    }))
    .filter((l) => l.spans.some((s) => s.text.trim()))

function entriesOf(html: string): SheetEntry[] {
  const ids = [...new Set([...html.matchAll(new RegExp(`id="tag-(${UUID})-\\d+"|id="(${UUID})-(?:title|date)"`, 'g'))].map((m) => (m[1] ?? m[2])!))]
  return ids.map((id, n) => {
    const next = ids[n + 1]
    const part = html.slice(html.indexOf(`id="${id}"`), next ? html.indexOf(`id="${next}"`) : undefined)
    const words = (role: string) => text([...part.matchAll(new RegExp(`data-role="${role}-word"[^>]*>([\\s\\S]*?)</span>`, 'g'))].map((m) => m[1]).join(' '))
    const named = (what: string) => text(part.match(new RegExp(`id="${id}-${what}"[^>]*>([\\s\\S]*?)</span>`))?.[1] ?? '')
    const sub = part.indexOf('data-role="subTitle-container"')
    const head = sub < 0 ? '' : part.slice(0, sub)
    const tail = sub < 0 ? '' : part.slice(sub, part.indexOf('id="tag-') > sub ? part.indexOf('id="tag-') : sub + 1500)
    const link = (s: string) => safeUrl(s.match(/<a[^>]*href="([^"]+)"/)?.[1])
    return { title: words('title'), url: link(head), subtitle: words('subTitle'), subtitleUrl: link(tail), date: named('date'), place: named('location'), lines: linesOf(part, id) }
  })
}

const groupsOf = (html: string) =>
  [...html.matchAll(new RegExp(`id="(${UUID})-word"[^>]*>([\\s\\S]*?)</span>`, 'g'))].map((m) => {
    const from = html.indexOf(`id="${m[1]}-info"`)
    const after = html.slice(from)
    const next = after.search(new RegExp(`id="${UUID}-word"`))
    const info = from < 0 ? '' : after.slice(after.indexOf('>') + 1, next < 0 ? undefined : next).replace(/<[^>]*$/, '')
    // Every item starts with a dot of its own, hidden from the eye.
    const lines = info.split(/<span[^>]*font-size: 1px[^>]*>•<\/span>/).slice(1).map((l) => ({ spans: spansOf(l), bullet: true, level: 0 }))
    return { name: text(m[2]!), lines: lines.filter((l) => l.spans.some((s) => s.text.trim())) }
  })

// Null when the page no longer looks like a CV.
export function readSheet(html: string): Sheet | null {
  const name = html.match(/class="js-fullName"([^>]*)>([\s\S]*?)<\/span>/)
  const sections = [...html.matchAll(/id="([\w-]+)Heading"/g)].map((m): SheetSection => {
    const rest = html.slice(m.index)
    const end = rest.indexOf(`id="${m[1]}BottomSpace"`)
    const part = end < 0 ? rest : rest.slice(0, end)
    const heading = part.slice(0, part.indexOf('background-image'))
    const groups = groupsOf(part)
    return { id: m[1]!, heading: text(heading.slice(heading.indexOf('>') + 1).replace(/<[^>]*$/, '')), icon: iconOf(heading), entries: groups.length ? [] : entriesOf(part), groups }
  })
  if (!name || !sections.some((s) => s.entries.length)) return null

  const header = html.slice(html.indexOf('id="resumeHeaderId"'), html.search(/id="[\w-]+Heading"/))
  const details = PUBLIC_DETAILS.flatMap((key): (SheetDetail & { at: number })[] => {
    const at = header.indexOf(`id="detailItem-${key}"`)
    if (at < 0) return []
    const more = header.slice(at + 10).search(/<(?:a|span)[^>]*id="detailItem-/)
    const part = header.slice(header.lastIndexOf('<', at), more < 0 ? undefined : at + 10 + more)
    const shown = text(part.replace(/<[^>]*$/, ''))
    const url = safeUrl(part.match(/href="([^"]+)"/)?.[1]) ?? safeUrl(shown) ?? (/^\S+@\S+$/.test(shown) ? `mailto:${shown}` : undefined)
    return shown ? [{ at, key, text: shown, url, icon: iconOf(part) }] : []
  })
  return {
    name: text(name[2]!),
    title: text(html.match(/class="js-jobTitle"[^>]*>([\s\S]*?)<\//)?.[1] ?? ''),
    photo: header.match(/<img[^>]*src="(https:\/\/images\.flowcv\.com\/[^"]+)"/)?.[1],
    accent: name[1]!.match(/color: (rgb\(\d+, \d+, \d+\))/)?.[1] ?? 'rgb(66, 184, 131)',
    details: details.sort((a, b) => a.at - b.at).map(({ at: _, ...d }) => d),
    sections,
  }
}
