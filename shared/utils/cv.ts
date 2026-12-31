import type { FlowCv, FlowJob } from './flowcv'

// What /portfolio and /cv say about work and study. The owner edits one place, the CV on FlowCV:
// the server reads it (`/api/cv`) and `buildCv` lays it over what is written here. This file adds
// what FlowCV has no room for (Vietnamese, own projects, proof of each skill) and is what shows when
// FlowCV cannot be reached. Phone number, birth date and address stay out on purpose: this
// repository and the site are public.
export type Lang = 'vi' | 'en'
export type Text = Record<Lang, string>

export type Stint = {
  key: string
  kind: 'job' | 'school' | 'own'
  // As in '2025-03', or just a year.
  from: string
  // Left out while it is still going on.
  to?: string
  // Found inside the name on FlowCV, with or without accents, this ties the two together.
  place: Text
  url?: string
  role: Text
  tech?: string[]
  points?: Text[]
  // Projects of the portfolio this was about.
  slugs?: string[]
  // Not on FlowCV yet. Anything else that is missing there is taken as removed.
  ahead?: boolean
  // Too small for a line of its own on the CV.
  minor?: boolean
}

export const PERSON = {
  name: { vi: 'Phạm Ngọc Sơn', en: 'Pham Ngoc Son' },
  title: 'Fresher Frontend Developer',
  city: { vi: 'TP. Hồ Chí Minh', en: 'Ho Chi Minh City' },
  email: 'phamngocson7a1@gmail.com',
  github: 'https://github.com/PhamNgocSonTech',
  gitlab: 'https://gitlab.com/PhamNgocSonTech',
  summary: {
    vi: 'Lập trình viên frontend, quen tay nhất với Vue 3 và Nuxt, làm được cả phần server bằng Node.js. Đang làm web ở Long Vân bằng Nuxt. Ngoài giờ tự xây Nexora, dự án cá nhân chạy trên Nuxt và PostgreSQL.',
    en: 'Frontend developer, most at home with Vue 3 and Nuxt, and able to build the Node.js side too. Currently building web products with Nuxt at Long Van. Outside work, building Nexora, a personal project on Nuxt and PostgreSQL.',
  },
} as const

// Follows the position, which comes from FlowCV. Shown only when filled in; never guess these.
export const LOOKING_FOR: { label: string; value: string }[] = [
  { label: 'Nơi làm', value: PERSON.city.vi },
  { label: 'Mạnh nhất', value: 'Vue 3, Nuxt, TypeScript' },
]

// The current job first, then from the newest to the oldest.
export const STINTS: Stint[] = [
  {
    key: 'longvan',
    kind: 'job',
    ahead: true,
    from: '2025-11',
    place: { vi: 'Long Vân', en: 'Long Van' },
    url: 'https://longvan.vn/',
    role: { vi: 'Lập trình viên web', en: 'Web Developer' },
    tech: ['Nuxt 4', 'Vue 3', 'TypeScript', 'Pinia', 'Tailwind CSS', 'Strapi'],
    // Only what anyone can see on the public sites. No unreleased work, partners or internals.
    points: [
      {
        vi: 'longvan.vn, nền tảng đa dịch vụ: dựng giao diện bằng Nuxt từ những ngày đầu và phát triển tới nay.',
        en: 'longvan.vn, a multi-service platform: built the Nuxt frontend from its early days and still developing it.',
      },
      {
        vi: 'Luồng đặt vé xe: tìm và lọc chuyến, chọn ghế, giữ chỗ có đếm ngược, thanh toán và xem lại vé.',
        en: 'Bus ticket flow: trip search and filters, seat map, timed seat hold, payment and ticket lookup.',
      },
      {
        vi: 'Đăng nhập bằng mạng xã hội và OTP, đặt lịch dịch vụ, giỏ hàng, mã giảm giá, bài viết và SEO.',
        en: 'Social and OTP sign-in, service booking, cart, vouchers, articles and SEO.',
      },
      {
        vi: 'truedoc.vn, trang chăm sóc sức khỏe: làm trang khám sức khỏe doanh nghiệp.',
        en: 'truedoc.vn, a healthcare site: built the corporate health check page.',
      },
    ],
  },
  {
    key: 'nexora',
    kind: 'own',
    from: '2026-11',
    place: { vi: 'Nexora và Buddio', en: 'Nexora and Buddio' },
    role: { vi: 'Trang cá nhân dạng quần đảo, và app Windows cho tai nghe Sony', en: 'A personal site drawn as an archipelago, and a Windows app for Sony earbuds' },
    slugs: ['nexora', 'buddio'],
  },
  {
    key: 'portfolio-v2',
    kind: 'own',
    from: '2025-08',
    to: '2026-11',
    place: { vi: 'Portfolio v2', en: 'Portfolio v2' },
    role: { vi: 'Viết lại trang portfolio bằng Vue 3', en: 'Portfolio rebuilt with Vue 3' },
    slugs: ['portfolio-v2'],
    minor: true,
  },
  {
    key: 'cloudmedia',
    kind: 'job',
    from: '2025-03',
    to: '2025-07',
    place: { vi: 'CloudMedia', en: 'CloudMedia' },
    url: 'https://cloudmedia.vn/',
    role: { vi: 'Thực tập sinh lập trình Odoo', en: 'Intern Odoo Dev' },
    tech: ['Odoo 14 & 17', 'Python', 'QWeb', 'REST API', 'Swagger UI'],
    points: [
      {
        vi: 'Viết và triển khai module Themes Management trên Odoo 17, giúp chọn giao diện gọn hơn và dễ bảo trì.',
        en: 'Developed and deployed a customizable Themes Management module in Odoo 17, improving theme selection workflow and maintainability.',
      },
      {
        vi: 'Mở rộng REST API, viết tài liệu và gắn Swagger UI để thử API ngay trên trình duyệt.',
        en: 'Extended & documented REST APIs, integrated Swagger UI for real-time API testing.',
      },
      {
        vi: 'Nâng module co_portal_base từ Odoo 14 lên 17: viết lại QWeb, phần xử lý và controller.',
        en: 'Upgraded co_portal_base from Odoo 14 → 17: refactored QWeb, backend logic, and controllers.',
      },
      {
        vi: 'Viết module co_portal_auth để người dùng quản lý thông tin tài khoản an toàn.',
        en: 'Built co_portal_auth module for secure user account info management.',
      },
      {
        vi: 'Dựng các trang giới thiệu sản phẩm bằng Odoo 17 Website Builder.',
        en: 'Created marketing landing pages using Odoo 17 Website Builder.',
      },
    ],
  },
  {
    key: 'dream-diary',
    kind: 'own',
    from: '2024-03',
    to: '2024-05',
    place: { vi: 'Dream Diary', en: 'Dream Diary' },
    role: { vi: 'Blog có tài khoản và trang quản trị, dùng Firebase', en: 'Blog with accounts and an admin area, on Firebase' },
    slugs: ['dream-diary'],
  },
  {
    key: 'chit-chat',
    kind: 'own',
    from: '2023-08',
    to: '2023-09',
    place: { vi: 'Chit Chat', en: 'Chit Chat' },
    role: { vi: 'Web chat nhóm thời gian thực, làm cả giao diện lẫn server', en: 'Real-time group chat, both frontend and backend' },
    slugs: ['chit-chat'],
  },
  {
    key: 'onstagrams',
    kind: 'own',
    from: '2022-09',
    to: '2022-11',
    place: { vi: 'Onstagrams', en: 'Onstagrams' },
    role: { vi: 'Mạng xã hội chia sẻ ảnh, nhóm 2 người, tôi làm phần server', en: 'Photo-sharing network, team of two, I built the backend' },
    slugs: ['onstagrams'],
  },
  {
    key: 'mmsoft',
    kind: 'job',
    from: '2022-08',
    to: '2022-09',
    place: { vi: 'MMSOFT', en: 'MMSOFT' },
    url: 'https://mmsofts.com/',
    role: { vi: 'Thực tập sinh lập trình web', en: 'Intern Web Dev' },
    tech: ['Node.js', 'Parse Server', 'JavaScript'],
    points: [
      {
        vi: 'Tìm hiểu và triển khai Parse Server trên Node.js để làm phần backend.',
        en: 'Researched and deployed Parse Server on a Node.js environment as a backend solution.',
      },
      {
        vi: 'Làm hệ thống quản lý khách sạn: đặt phòng, xếp phòng và dữ liệu khách hàng.',
        en: 'Developed a Hotel Management System project that streamlined booking management, room assignment, and customer data handling via Parse’s object-based database.',
      },
    ],
  },
  {
    key: 'school',
    kind: 'school',
    from: '2019',
    to: '2023',
    place: { vi: 'Đại học Gia Định', en: 'Gia Dinh University' },
    role: { vi: 'Kỹ thuật phần mềm, GPA 3.4/4.0', en: 'Software Engineer, GPA: 3.4/4.0' },
  },
]

export const SKILLS: { name: Text; items: string; proof: string }[] = [
  {
    name: { vi: 'Giao diện', en: 'Frontend' },
    items: 'HTML, CSS, SCSS, JavaScript, TypeScript, Vue, Nuxt, Pinia, Tailwind CSS',
    proof: 'Phần mạnh nhất. Dùng Nuxt và Vue mỗi ngày ở Long Vân, và trong hầu hết dự án ở trên.',
  },
  {
    name: { vi: 'Server', en: 'Backend' },
    items: 'Node.js, Express, REST API, Socket.io, JWT, Python',
    proof: 'Node.js trong Chit Chat và Onstagrams, Python khi thực tập ở CloudMedia.',
  },
  {
    name: { vi: 'Dữ liệu', en: 'Data' },
    items: 'PostgreSQL, MongoDB, Firebase, MySQL, SQL Server',
    proof: 'MongoDB ở các dự án cũ, PostgreSQL từ khi làm Nexora.',
  },
  {
    name: { vi: 'Công cụ', en: 'Tools' },
    items: 'Git, Docker, GitHub Actions, Postman, Vercel, Netlify',
    proof: 'Nexora tự kiểm tra và build mỗi khi có pull request.',
  },
  {
    name: { vi: 'Khác', en: 'Other' },
    items: 'Odoo ERP (14, 17), Rust, Tauri',
    proof: 'Odoo từ kỳ thực tập ở CloudMedia, Rust học khi làm Buddio.',
  },
]

const month = (at: string) => at.split('-').reverse().join('/')

export const periodOf = (s: Pick<Stint, 'from' | 'to'>, lang: Lang = 'vi') =>
  `${month(s.from)} – ${s.to ? month(s.to) : lang === 'vi' ? 'nay' : 'now'}`

// Skills are written many ways: 'NodeJS', 'Node.js', 'Vue 3 (Composition API)'.
const skillKey = (skill: string) =>
  skill
    .toLowerCase()
    .replace(/\(.*?\)/g, '')
    .trim()
    .replace(/\s+\d+$/g, '')
    .replace(/[^a-z\d+#]/g, '')
    .replace(/(?<!^)js$/, '')

const outsideBrackets = (list: string) => list.split(/,\s*(?![^(]*\))/).map((s) => s.trim())
const GROUPS: [RegExp, string][] = [[/front/i, 'Frontend'], [/back|api|server/i, 'Backend'], [/data/i, 'Data'], [/tool|workflow/i, 'Tools']]

export type Cv = { title: string; stints: Stint[]; skills: typeof SKILLS; live: boolean }

// 'Công ty Long Vân' and 'Long Van' are the same place.
const unaccented = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
const ongoing = (s: Stint) => s.kind === 'job' && !s.to

export function buildCv(flow: FlowCv | null): Cv {
  if (!flow) return { title: PERSON.title, stints: STINTS, skills: SKILLS, live: false }

  // A sentence keeps its translation for as long as it stays word for word the same.
  const vietnamese = new Map(STINTS.flatMap((s) => [s.role, ...(s.points ?? [])]).map((t) => [t.en, t.vi]))
  const both = (en: string): Text => ({ en, vi: vietnamese.get(en) ?? en })

  const from = (kind: 'job' | 'school') => (j: FlowJob): Stint => {
    const known = STINTS.find((s) => s.kind === kind && unaccented(j.place).includes(unaccented(s.place.en)))
    const tech = j.tags.find((t) => /^tech/i.test(t))
    const rest = j.tags.filter((t) => t !== tech)
    return {
      key: known?.key ?? `${j.from}-${j.place}`,
      kind,
      from: j.from,
      to: j.to,
      place: known?.place ?? { vi: j.place, en: j.place },
      url: j.url,
      role: both([j.role, ...rest].join(', ')),
      tech: tech ? outsideBrackets(tech.replace(/^[^:]*:\s*/, '')) : known?.tech,
      points: j.points.length ? j.points.map(both) : undefined,
    }
  }
  const read = [...flow.jobs.map(from('job')), ...flow.schools.map(from('school'))]
  const ahead = STINTS.filter((s) => s.ahead && !read.some((r) => r.key === s.key))

  const known = new Set(SKILLS.flatMap((g) => outsideBrackets(g.items)).map(skillKey))
  const extra: Record<string, string[]> = {}
  for (const g of flow.skills)
    for (const skill of g.items.flatMap(outsideBrackets).flatMap((s) => (s.includes('(') ? [s] : s.split(' & ')))) {
      if (known.has(skillKey(skill))) continue
      known.add(skillKey(skill))
      const group = GROUPS.find(([like]) => like.test(g.name))?.[1] ?? 'Other'
      ;(extra[group] ??= []).push(skill)
    }

  return {
    title: flow.title || PERSON.title,
    // The current job first, then from the newest to the oldest.
    stints: [...read, ...ahead, ...STINTS.filter((s) => s.kind === 'own')].sort(
      (a, b) => Number(ongoing(b)) - Number(ongoing(a)) || b.from.localeCompare(a.from),
    ),
    skills: SKILLS.map((g) => ({ ...g, items: [g.items, ...(extra[g.name.en] ?? [])].join(', ') })),
    live: true,
  }
}
