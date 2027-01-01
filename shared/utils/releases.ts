// What visitors read about each release. The site, the update notice and the README all use
// this file. Every pull request adds one entry at the top, in words a visitor understands.
export type Release = {
  // One more than the release before it.
  n: number
  date: string
  title: string
  changes: string[]
  // Where to see it.
  to?: string
}

export const RELEASES: Release[] = [
  {
    n: 12,
    date: '2027-01-01',
    title: 'Xem Nexora có gì mới',
    changes: ['Một bảng nhỏ kể các bản đã ra và những gì sắp có.', 'Đang mở trang mà có bản mới thì được báo, bấm một cái là tải lại.'],
  },
  {
    n: 11,
    date: '2027-01-01',
    title: 'Chương nào cũng có hình để nghịch',
    changes: ['Cả 19 chương Vue và Nuxt đều có hình để kéo và bấm.', 'Bài dài đầu tiên: Vue biết phải vẽ lại chỗ nào bằng cách nào.'],
    to: '/learn/vue/reactivity',
  },
  {
    n: 10,
    date: '2027-01-01',
    title: 'Academy tách Vue và Nuxt',
    changes: ['Học Vue trước, rồi tới Nuxt, mỗi bên một lộ trình.', 'So sánh Vue 2 với Vue 3, Options API với Composition API, Nuxt 3 với Nuxt 4.'],
    to: '/learn',
  },
  {
    n: 9,
    date: '2027-01-01',
    title: 'README mới trên GitHub',
    changes: ['README có ảnh, giới thiệu và cách chạy, danh sách tự cập nhật theo code.'],
  },
  {
    n: 8,
    date: '2026-12-31',
    title: 'CV và trang Nexora chạy thế nào',
    changes: ['CV tiếng Việt và tiếng Anh, tự cập nhật theo FlowCV.', 'Lộ trình học Vue và Nuxt đầu tiên.', 'Gửi thử một request thật và xem nó đi qua những đâu.'],
    to: '/how-it-works',
  },
  {
    n: 7,
    date: '2026-12-31',
    title: 'Phòng tranh trong đảo Portfolio',
    changes: ['Bấm đảo Portfolio thì mái mở ra, bên trong treo các dự án.'],
    to: '/portfolio',
  },
  {
    n: 6,
    date: '2026-12-29',
    title: 'Cỗ máy thời gian và thời tiết thật',
    changes: ['Kéo về 2022 để xem các dự án cũ nhô lên.', 'Trời trên đảo theo thời tiết TP.HCM.', 'Chai thư trôi trên biển, mỗi ngày một câu chung.'],
    to: '/',
  },
  {
    n: 5,
    date: '2026-12-29',
    title: 'Khách ghé thăm là thuyền',
    changes: ['Mỗi người mở trang là một chiếc thuyền, thấy nhau và bóp còi được.'],
    to: '/',
  },
  {
    n: 4,
    date: '2026-12-29',
    title: 'Các dự án cũ về chung một nhà',
    changes: ['12 dự án từ portfolio cũ, có bộ lọc và trang riêng cho từng cái.'],
    to: '/portfolio',
  },
  {
    n: 3,
    date: '2026-12-29',
    title: 'Trang chủ thành quần đảo',
    changes: ['Mỗi đảo là một thứ tôi làm, đổi theo giờ Việt Nam và số bài viết.', 'Mở blog, có tag, bài liên quan và RSS.', 'Bộ logo mới cho Nexora và từng đảo.'],
    to: '/blog',
  },
  {
    n: 2,
    date: '2026-12-01',
    title: 'Kiểm tra tự động',
    changes: ['Mỗi thay đổi đều được kiểm tra kiểu, chạy test và build trước khi gộp.'],
  },
  {
    n: 1,
    date: '2026-12-01',
    title: 'Bản đầu tiên',
    changes: ['Trang portfolio với dữ liệu lấy từ database.'],
    to: '/portfolio',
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
