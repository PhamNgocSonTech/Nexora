// Reads the public FlowCV page. Only the parts named here are ever taken from it: the phone number,
// birth date and address on the same page are never looked at.
export type FlowJob = { place: string; url?: string; role: string; tags: string[]; from: string; to?: string; points: string[] }
export type FlowCv = { title: string; jobs: FlowJob[]; schools: FlowJob[]; skills: { name: string; items: string[] }[] }

const ENTITIES: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' }

const plain = (html: string) =>
  html
    .replace(/<[^>]+>/g, '')
    .replace(/&(?:#x([\da-f]+)|#(\d+)|(\w+));/gi, (all, hex, dec, name) =>
      hex || dec ? String.fromCodePoint(parseInt(hex ?? dec, hex ? 16 : 10)) : (ENTITIES[name] ?? all),
    )
    .replace(/[\u2060\u200b]/g, '')
    .replace(/\s+/g, ' ')
    .trim()

const tidy = (html: string) =>
  plain(html)
    .replace(/^•\s*/, '')
    .replace(/\s*\(Link\)/g, '')
    .replace(/\s+([.,])/g, '$1')

// '03/2025' to '2025-03'. Anything without a year means it is still going on.
const at = (text = '') => (/\d{4}/.test(text) ? text.trim().split('/').reverse().join('-') : undefined)

const section = (html: string, name: string) => {
  const start = html.indexOf(`id="${name}Heading"`)
  if (start < 0) return ''
  const rest = html.slice(start + name.length + 12)
  const end = rest.search(/id="[a-zA-Z]+(?:Heading|BottomSpace)"/)
  return end < 0 ? rest : rest.slice(0, end)
}

function entries(html: string): FlowJob[] {
  const ids = [...new Set([...html.matchAll(/id="([\da-f-]{36})-date"/g)].map((m) => m[1]!))]
  return ids.flatMap((id, n) => {
    const next = ids[n + 1]
    const part = html.slice(html.indexOf(`id="${id}"`), next ? html.indexOf(`id="${next}"`) : undefined)
    const words = (role: string) => plain([...part.matchAll(new RegExp(`data-role="${role}-word"[^>]*>([\\s\\S]*?)</span>`, 'g'))].map((m) => m[1]).join(' '))
    const [from, to] = plain(part.match(new RegExp(`id="${id}-date"[^>]*>([\\s\\S]*?)</span>`))?.[1] ?? '').split(/\s*[–—]\s*/)
    const start = at(from)
    const place = words('subTitle')
    if (!start || !place) return []
    const tagged = (tag: string) => [...part.matchAll(new RegExp(`<${tag}[^>]*id="tag-${id}-\\d+"[^>]*>([\\s\\S]*?)</${tag}>`, 'g'))].map((m) => tidy(m[1]!)).filter(Boolean)
    return [
      {
        place,
        url: part.match(/data-role="subTitle-container"[\s\S]*?href="(https?:[^"]+)"/)?.[1],
        role: words('title'),
        tags: tagged('p').filter((t) => !t.endsWith(':')),
        from: start,
        to: at(to),
        points: tagged('li'),
      },
    ]
  })
}

function skillsIn(html: string) {
  return [...html.matchAll(/id="([\da-f-]{36})-word"[^>]*>([\s\S]*?)<\/span>/g)].map((m) => {
    const from = html.indexOf(`id="${m[1]}-info"`)
    const next = html.slice(from).search(/id="[\da-f-]{36}-word"/)
    // Stops at a whole tag; the cut otherwise lands inside the next one.
    const info = from < 0 ? '' : html.slice(from, next < 0 ? undefined : from + next).replace(/<[^>]*$/, '')
    return {
      name: plain(m[2]!),
      items: plain(info.slice(info.indexOf('>') + 1).replace(/<[^>]+>/g, ' '))
        .split('•')
        .map((s) => s.trim())
        .filter(Boolean),
    }
  })
}

// Null when the page no longer looks like a CV, so callers keep what they have.
export function readFlowCv(html: string): FlowCv | null {
  const jobs = entries(section(html, 'work'))
  const schools = entries(section(html, 'education'))
  if (!jobs.length || !schools.length) return null
  const title = plain(html.match(/class="js-jobTitle"[^>]*>([\s\S]*?)<\//)?.[1] ?? '')
  return { title, jobs, schools, skills: skillsIn(section(html, 'skill')) }
}
