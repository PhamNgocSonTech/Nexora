// What visitors read about each release. The site, the update notice and the README all use
// this file. Every pull request adds one entry at the top, in words a visitor understands.
export type ChangeKind = 'added' | 'better' | 'fixed'
export const CHANGE_KINDS: { key: ChangeKind; text: string }[] = [
  { key: 'added', text: 'Mới' },
  { key: 'better', text: 'Cải thiện' },
  { key: 'fixed', text: 'Sửa lỗi' },
]

export type Release = {
  // One more than the release before it.
  n: number
  date: string
  title: string
  // The island it changed most, by its key in app/utils/islands.ts.
  island: string
  // Where to see it.
  to?: string
} & Partial<Record<ChangeKind, string[]>>

export const RELEASES: Release[] = [
  {
    n: 12,
    date: '2027-01-01',
    title: 'Xem Nexora có gì mới',
    island: 'core',
    added: ['Bảng kể lại từng bản đã ra, và những gì sắp có.', 'Đang mở trang mà có bản mới thì được báo, bấm một cái là tải lại.'],
  },
  {
    n: 11,
    date: '2027-01-01',
    title: 'Chương nào cũng có hình để nghịch',
    island: 'learn',
    to: '/learn/vue/reactivity',
    added: ['Cả 19 chương Vue và Nuxt đều có hình để kéo và bấm.', 'Bài dài đầu tiên: Vue biết phải vẽ lại chỗ nào bằng cách nào.'],
  },
  {
    n: 10,
    date: '2027-01-01',
    title: 'Academy tách Vue và Nuxt',
    island: 'learn',
    to: '/learn',
    added: ['So sánh Vue 2 với Vue 3, Options API với Composition API, Nuxt 3 với Nuxt 4.'],
    better: ['Học Vue trước, rồi tới Nuxt, mỗi bên một lộ trình.', 'Đảo Học đổi tên thành Academy.'],
  },
  {
    n: 9,
    date: '2027-01-01',
    title: 'README mới trên GitHub',
    island: 'core',
    added: ['README có ảnh, giới thiệu và cách chạy.'],
    better: ['Danh sách đảo, công nghệ và dự án trong README tự cập nhật theo code.'],
    fixed: ['File cấu hình mẫu ghi sai mật khẩu database, tải code về làm theo không chạy được.'],
  },
  {
    n: 8,
    date: '2026-12-31',
    title: 'CV và trang Nexora chạy thế nào',
    island: 'core',
    to: '/how-it-works',
    added: [
      'CV tiếng Việt và tiếng Anh, tự cập nhật theo FlowCV.',
      'Gửi thử một request thật và xem nó đi qua những đâu.',
      'Đảo mới với lộ trình học Vue và Nuxt.',
      'Bấm đống khối ở Playground thì chúng đổ, nắp hộp Buddio đóng mở được.',
    ],
    fixed: ['Các đoạn văn trong blog dính sát vào nhau.'],
  },
  {
    n: 7,
    date: '2026-12-31',
    title: 'Phòng tranh trong đảo Portfolio',
    island: 'portfolio',
    to: '/portfolio',
    added: ['Bấm đảo Portfolio thì mái mở ra, bên trong treo các dự án.', 'Bấm một bức tranh thì nó phóng to thành trang của dự án đó.'],
    better: ['Danh sách dự án gọn hơn, xem hết trong một lượt.'],
    fixed: ['Bấm đảo thì chuyển trang ngay, không kịp thấy cảnh bay tới.'],
  },
  {
    n: 6,
    date: '2026-12-29',
    title: 'Cỗ máy thời gian và thời tiết thật',
    island: 'core',
    to: '/',
    added: ['Kéo về 2022 để xem các dự án cũ nhô lên.', 'Trời trên đảo theo thời tiết TP.HCM.', 'Chai thư trôi trên biển, mỗi ngày một câu chung cho mọi người.'],
    fixed: ['Tên của vài đảo cũ bị che mất.'],
  },
  {
    n: 5,
    date: '2026-12-29',
    title: 'Khách ghé thăm là thuyền',
    island: 'core',
    to: '/',
    added: ['Mỗi người mở trang là một chiếc thuyền, thấy nhau ngay lúc đó.', 'Lái thuyền, bóp còi, và ghé vào đảo để mở trang.'],
  },
  {
    n: 4,
    date: '2026-12-29',
    title: 'Các dự án cũ về chung một nhà',
    island: 'portfolio',
    to: '/portfolio',
    added: ['12 dự án từ portfolio cũ, có bộ lọc và trang riêng cho từng cái.'],
    fixed: ['Link xem thử và link mã nguồn của Real Estate bị đảo chỗ.'],
  },
  {
    n: 3,
    date: '2026-12-29',
    title: 'Trang chủ thành quần đảo',
    island: 'blog',
    to: '/blog',
    added: ['Mỗi đảo là một thứ tôi làm, đổi theo giờ Việt Nam và số bài viết.', 'Blog có tag, bài liên quan và RSS.', 'Logo riêng cho Nexora và từng đảo.'],
    better: ['Hai bài blog đầu tiên được viết lại.'],
    fixed: ['Link chia sẻ và ngày đăng của bài viết bị sai.'],
  },
  {
    n: 2,
    date: '2026-12-01',
    title: 'Kiểm tra tự động',
    island: 'tools',
    better: ['Mỗi thay đổi đều được kiểm tra kiểu, chạy test và build trước khi gộp.'],
  },
  {
    n: 1,
    date: '2026-12-01',
    title: 'Bản đầu tiên',
    island: 'portfolio',
    to: '/portfolio',
    added: ['Trang portfolio với dữ liệu lấy từ database.'],
  },
]

// Only things already decided on, nearest first. No dates, no maybes.
export const SOON: { title: string; note: string }[] = [
  { title: 'Bài dài về key và hydration', note: 'Nhiều hình để nghịch, như bài reactivity.' },
  { title: 'Ảnh xem trước khi gửi link', note: 'Gửi link Nexora cho bạn bè thì hiện ảnh của đúng trang đó.' },
  { title: 'Viết bài ngay trên web', note: 'Đăng nhập và trang quản trị của riêng tôi.' },
  { title: 'Mở đảo Playground và Tools', note: 'Chỗ thử ý tưởng, và vài công cụ nhỏ dùng hằng ngày.' },
]

export const CURRENT = RELEASES[0]!
export const releaseDate = (r: { date: string }) => r.date.split('-').reverse().join('/')
