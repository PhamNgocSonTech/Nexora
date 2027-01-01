import { mkdtemp, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { CORE, ISLANDS, coastOf, islandLayers, riseOf, type Island } from '~~/app/utils/islands'
import { UNIT, floor, iso, scale } from '~~/app/utils/iso'

// The picture a chat app shows next to a link: 1200×630, drawn from the same islands as the site.
export type Card = { title: string; sub?: string; island?: string; brand?: string }

const W = 1200
const H = 630
const FOAM = '#f0fdff'
const SHELF = '#5fe0dc'

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!)

// Close enough for choosing where to break a line: Inter's letters fall into a few widths.
const width = (s: string) =>
  [...s.normalize('NFD').replace(/[\u0300-\u036f]/g, '')].reduce((n, c) => n + (/[iljtfrI.,:;'!|() ]/.test(c) ? 0.3 : /[mwMW]/.test(c) ? 0.9 : /[A-Z]/.test(c) ? 0.7 : 0.555), 0)

export function wrapText(text: string, size: number, room: number, most: number): string[] {
  const lines: string[] = []
  for (const word of text.trim().split(/\s+/)) {
    const last = lines.at(-1)
    if (last !== undefined && width(`${last} ${word}`) * size <= room) lines[lines.length - 1] = `${last} ${word}`
    else lines.push(word)
  }
  if (lines.length <= most) return lines
  const kept = lines.slice(0, most)
  while (width(`${kept[most - 1]}…`) * size > room && kept[most - 1]!.includes(' ')) kept[most - 1] = kept[most - 1]!.replace(/\s+\S+$/, '')
  kept[most - 1] += '…'
  return kept
}

// Buddio's case has two lids, one for each state; the open one is the one to show.
function drawIsland(i: Island, x: number, y: number, k: number) {
  const ring = (r: number) => floor(scale(coastOf(i), r), 0, '').p
  const faces = islandLayers(i).flatMap((l) => ('faces' in l && l.cls !== 'lid-down' ? l.faces : []))
  return `<g transform="translate(${x} ${y}) scale(${k})">
    <polygon points="${ring(1.34)}" fill="${SHELF}" opacity=".2"/><polygon points="${ring(1.2)}" fill="${SHELF}" opacity=".35"/>
    <polygon points="${ring(1.1)}" fill="none" stroke="${FOAM}" stroke-width="2.4" opacity=".7"/>
    <g transform="translate(0 ${-riseOf(i) * UNIT})" stroke-width=".7" stroke-linejoin="round">${faces.map((f) => `<polygon points="${f.p}" fill="${f.lit ? '#ffe9a8' : f.f}" stroke="${f.lit ? '#ffe9a8' : f.f}"/>`).join('')}</g>
  </g>`
}

const MARK = `<g fill="none" stroke-width="15" stroke-linecap="round">
  <path d="M8.5 46.5 A9 9 0 0 0 23.98 52.75 L44 32 M79.5 17.5 A9 9 0 0 0 64.02 11.25 L44 32" stroke="#8a5cff" opacity=".35"/>
  <path d="M8.5 55.5 V17.5 A9 9 0 0 1 23.98 11.25 L64.02 52.75 A9 9 0 0 0 79.5 46.5 V8.5" stroke="url(#n)"/></g>`

export function ogSvg(card: Card): string {
  const island = card.island === 'core' ? CORE : ISLANDS.find((i) => i.key === card.island)
  const size = width(card.title) > 22 ? 58 : width(card.title) > 14 ? 66 : 80
  const title = wrapText(card.title, size, 640, 3)
  const sub = card.sub ? wrapText(card.sub, 29, 620, title.length > 2 ? 2 : 3) : []
  const top = 400 - (title.length * size * 1.12 + sub.length * 42) / 2
  const below = top + (title.length - 1) * size * 1.12 + 62

  // The whole sea when there is no island of its own. Further ones first, so near ones overlap them.
  const art = island
    ? drawIsland(island, 935, island.key === 'core' ? 420 : 385, island.key === 'core' ? 1.25 : 1.5)
    : [CORE, ...ISLANDS].sort((a, b) => a.x + a.y - b.x - b.y).map((i) => {
        const [x, y] = iso(i.x, i.y)
        return drawIsland(i, 900 + x * 0.54, 350 + y * 0.56, 0.54)
      }).join('')
  const waves = Array.from({ length: 34 }, (_, n) => `<path transform="translate(${(n * 197) % 1230} ${24 + ((n * 131) % 600)})" d="M0 6q7-8 14 0t14 0"/>`).join('')

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
    <defs>
      <radialGradient id="sea" cx=".78" cy=".55" r=".8"><stop offset="0" stop-color="#1284a8"/><stop offset="1" stop-color="#08324d"/></radialGradient>
      <linearGradient id="n" gradientUnits="userSpaceOnUse" x1="0" y1="1" x2="0" y2="63"><stop offset="0" stop-color="#cdb6ff"/><stop offset=".5" stop-color="#8a5cff"/><stop offset="1" stop-color="#5a36f0"/></linearGradient>
      <linearGradient id="dim" x1="0" x2="1"><stop offset=".25" stop-color="#051c2e" stop-opacity=".75"/><stop offset=".62" stop-color="#051c2e" stop-opacity="0"/></linearGradient>
    </defs>
    <rect width="${W}" height="${H}" fill="url(#sea)"/>
    <g fill="none" stroke="#c8f4ff" stroke-width="2" stroke-linecap="round" opacity=".28">${waves}</g>
    ${art}
    <rect width="${W}" height="${H}" fill="url(#dim)"/>
    <g transform="translate(72 64) scale(.86)">${MARK}</g>
    ${card.brand
      ? `<path d="M170 66v52" stroke="#fff" opacity=".35"/><text x="190" y="109" font-family="Oooh Baby" font-size="56" fill="${esc(island?.color ?? '#fff')}" stroke="${esc(island?.color ?? '#fff')}" stroke-width="1.2">${esc(card.brand)}</text>`
      : `<text x="164" y="106" font-family="Outfit" font-weight="600" font-size="42" letter-spacing="2.6" fill="#fff">NEXORA</text>`}
    <g font-family="Inter" fill="#fff" font-weight="700" font-size="${size}" letter-spacing="${-size * 0.03}">${title.map((l, n) => `<text x="72" y="${top + n * size * 1.12}">${esc(l)}</text>`).join('')}</g>
    <g font-family="Inter" fill="#d5e6ef" font-weight="500" font-size="29">${sub.map((l, n) => `<text x="72" y="${below + n * 42}">${esc(l)}</text>`).join('')}</g>
  </svg>`
}

// The drawing library reads fonts from files only, and a built server carries them inside itself.
const FONTS = ['Inter-500.ttf', 'Inter-700.ttf', 'Outfit-600.ttf', 'OoohBaby-400.ttf']
let fonts: Promise<string[]> | undefined
const unpackFonts = async () => {
  const dir = await mkdtemp(join(tmpdir(), 'nexora-fonts-'))
  return Promise.all(
    FONTS.map(async (name) => {
      await writeFile(join(dir, name), (await useStorage('assets:server').getItemRaw(`fonts:${name}`)) as Uint8Array)
      return join(dir, name)
    }),
  )
}

export async function ogPng(card: Card): Promise<Uint8Array> {
  const { Resvg } = await import('@resvg/resvg-js')
  fonts ??= unpackFonts().catch((e) => {
    fonts = undefined
    throw e
  })
  return new Resvg(ogSvg(card), { font: { fontFiles: await fonts, loadSystemFonts: false, defaultFontFamily: 'Inter' } }).render().asPng()
}
