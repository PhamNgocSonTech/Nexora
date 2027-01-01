// Fills the parts of README.md between `<!-- auto:name -->` and `<!-- /auto:name -->` from the code.
// Everything outside those markers is written by hand and never touched.
// `--check` only compares, and fails when README.md is out of date.
import { readFileSync, writeFileSync } from 'node:fs'
import { CORE, ISLANDS, STATE_LABEL } from '../app/utils/islands'
import { POST_SEEDS } from '../server/db/blog-data'
import { CHANGE_KINDS, RELEASES, SOON, releaseDate } from '../shared/utils/releases'
import { PORTFOLIO } from '../server/db/portfolio-data'

const FILE = 'README.md'
const pkg = JSON.parse(readFileSync('package.json', 'utf8')) as {
  scripts: Record<string, string>
  dependencies: Record<string, string>
  devDependencies: Record<string, string>
}

// A library missing here still shows up, in the "Thư viện khác" line.
const LIBS: Record<string, [name: string, use: string]> = {
  nuxt: ['Nuxt', 'Dựng trang trên server, và chứa luôn phần API'],
  vue: ['Vue', 'Giao diện'],
  typescript: ['TypeScript', 'Kiểu dữ liệu dùng chung từ database ra tới trang'],
  'drizzle-orm': ['Drizzle ORM', 'Cấu trúc bảng và câu truy vấn viết bằng TypeScript'],
  '@nuxtjs/tailwindcss': ['Tailwind CSS', 'Kiểu dáng'],
  '@nuxtjs/mdc': ['Nuxt MDC', 'Đọc Markdown cho blog và Academy, tô màu code'],
  '@resvg/resvg-js': ['resvg', 'Vẽ ảnh xem trước khi gửi link'],
  vitest: ['Vitest', 'Chạy test'],
}

// A new script without a line here is listed with its raw command.
const SCRIPTS: Record<string, string> = {
  'dev:up': 'Bật database, tạo bảng, nạp dữ liệu mẫu rồi chạy trang',
  'dev:down': 'Tắt database',
  'dev:reset': 'Xóa sạch dữ liệu rồi dựng lại từ đầu',
  dev: 'Chỉ chạy trang, khi database đã bật',
  test: 'Chạy test',
  typecheck: 'Kiểm tra kiểu',
  build: 'Đóng gói bản chạy thật',
  'db:studio': 'Mở giao diện xem database',
  'cv:check': 'Tìm link hỏng và câu chưa dịch trong CV',
  readme: 'Cập nhật README này từ code',
}
const QUIET = ['generate', 'preview', 'postinstall', 'test:watch', 'readme:check', 'release:notes', 'db:up', 'db:down', 'db:wait', 'db:generate', 'db:migrate', 'db:push', 'db:seed', 'db:seed:portfolio', 'db:seed:blog']

const cell = (s: string) => s.replace(/\|/g, '\\|').replace(/\s*\n\s*/g, ' ')
const table = (head: string[], rows: string[][]) =>
  [head, head.map(() => '---'), ...rows].map((r) => `| ${r.map(cell).join(' | ')} |`).join('\n')

function islands() {
  return table(
    ['Đảo', 'Có gì', 'Đường dẫn', 'Tình trạng'],
    [CORE, ...ISLANDS].map((i) => [`**${i.name}**`, i.tagline, i.to ? `\`${i.to}\`` : '', STATE_LABEL[i.state]]),
  )
}

function stack() {
  const deps = { ...pkg.dependencies, ...pkg.devDependencies }
  // Left out for 0.x, and for modules whose own version is not the tool's.
  const major = (id: string) => {
    const n = deps[id]!.match(/\d+/)?.[0] ?? '0'
    return n === '0' || id.startsWith('@nuxtjs/') ? '' : n
  }
  const postgres = readFileSync('docker-compose.dev.yml', 'utf8').match(/image: postgres:(\d+)/)?.[1] ?? ''
  const rows = Object.entries(LIBS)
    .filter(([id]) => deps[id])
    .map(([id, [name, use]]) => [`${name} ${major(id)}`.trim(), use])
  rows.splice(3, 0, [`PostgreSQL ${postgres}`.trim(), 'Lưu dữ liệu, chạy trong Docker'])
  const rest = Object.keys(deps).filter((id) => !LIBS[id]).sort()
  return `${table(['Công nghệ', 'Dùng để'], rows)}\n\nThư viện khác: ${rest.map((id) => `\`${id}\``).join(', ')}.`
}

function projects() {
  const shown = PORTFOLIO.filter((p) => p.status === 'published').sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
  const link = (p: (typeof shown)[number]) => (p.repoUrl ? `[${p.title}](${p.repoUrl})` : p.title)
  const main = shown.filter((p) => p.category !== 'landing')
  const landing = shown.filter((p) => p.category === 'landing')
  return [
    table(['Dự án', 'Năm', 'Làm bằng'], main.map((p) => [link(p), `${p.year ?? ''}`, (p.techStack ?? []).join(', ')])),
    landing.length ? `Bài luyện giao diện: ${landing.map(link).join(', ')}.` : '',
  ].filter(Boolean).join('\n\n')
}

function posts() {
  return POST_SEEDS.filter((p) => p.status === 'published')
    .sort((a, b) => b.publishedAt.getTime() - a.publishedAt.getTime())
    .map((p) => `- **${p.title}**: ${p.excerpt}`)
    .join('\n')
}

function news() {
  const recent = RELEASES.slice(0, 5).map((r) => `- **v${r.version}, ${releaseDate(r)}: ${r.title}.** ${CHANGE_KINDS.flatMap((k) => r[k.key] ?? []).join(' ')}`)
  return `${recent.join('\n')}\n\nSắp có: ${SOON.map((s) => s.title.charAt(0).toLowerCase() + s.title.slice(1)).join('; ')}.`
}

function scripts() {
  const known = Object.keys(SCRIPTS).filter((s) => pkg.scripts[s])
  const fresh = Object.keys(pkg.scripts).filter((s) => !SCRIPTS[s] && !QUIET.includes(s))
  return table(['Lệnh', 'Làm gì'], [...known, ...fresh].map((s) => [`\`pnpm ${s}\``, SCRIPTS[s] ?? `\`${pkg.scripts[s]}\``]))
}

const raw = readFileSync(FILE, 'utf8')
const before = raw.replace(/\r\n/g, '\n')
let after = before
for (const [name, make] of Object.entries({ islands, news, stack, projects, posts, scripts })) {
  const block = new RegExp(`(<!-- auto:${name} -->\\n)[\\s\\S]*?(<!-- /auto:${name} -->)`)
  if (!block.test(after)) {
    console.error(`README.md thiếu cặp dấu auto:${name}.`)
    process.exit(1)
  }
  after = after.replace(block, (_, open, close) => `${open}\n${make()}\n\n${close}`)
}

if (after === before) console.log('README đã khớp với code.')
else if (process.argv.includes('--check')) {
  console.error('README chưa khớp với code. Chạy `pnpm readme` rồi commit lại README.md.')
  process.exit(1)
} else {
  writeFileSync(FILE, raw.includes('\r\n') ? after.replace(/\n/g, '\r\n') : after)
  console.log('Đã cập nhật README. Nhớ commit cùng với code.')
}
