// What visitors read about each release. The site, the update notice and the README all use
// this file. Every pull request adds one entry at the top, in words a visitor understands.
export type ChangeKind = 'added' | 'better' | 'fixed'
export const CHANGE_KINDS: { key: ChangeKind; text: string }[] = [
  { key: 'added', text: 'Mới' },
  { key: 'better', text: 'Cải thiện' },
  { key: 'fixed', text: 'Sửa lỗi' },
]

export type Release = {
  // Semver, without the v. 0.x until the site is live; see docs/DESIGN_SYSTEM.md.
  version: string
  date: string
  title: string
  // The island it changed most, by its key in app/utils/islands.ts.
  island: string
  // Where to see it.
  to?: string
} & Partial<Record<ChangeKind, string[]>>

export const RELEASES: Release[] = [
  {
    version: '0.15.0',
    date: '2027-01-02',
    title: 'Trang Buddio với ảnh thật',
    island: 'buddio',
    to: '/portfolio/buddio',
    better: ['Trang chi tiết Buddio có ảnh chụp từ app khi tai nghe đang kết nối: cửa sổ chính ở nền tối và sáng, popup, pin từng bên và phần chỉnh âm thanh.'],
  },
  {
    version: '0.14.0',
    date: '2027-01-02',
    title: 'Kính lỏng và bảng cài đặt giao diện',
    island: 'core',
    to: '/',
    added: [
      'Thanh đầu trang và các bảng nổi trong như kính, cảnh phía sau cong theo viền. Hiệu ứng viền cong có trên Chrome và Edge bản máy tính.',
      'Bảng cài đặt giao diện mở từ đầu trang: nền sáng hoặc tối, kính lỏng và độ trong, hiệu ứng theo dịp, chuyển động. Trang ghi nhớ mọi lựa chọn.',
    ],
    better: ['Các nút chỉnh giao diện không còn nằm ở cuối trang.'],
  },
  {
    version: '0.13.0',
    date: '2027-01-01',
    title: 'Mặt biển sống động',
    island: 'core',
    to: '/',
    added: [
      'Mặt biển ở trang chủ có sóng, ánh nước và bọt trắng ôm theo từng hòn đảo. Thuyền đi tới đâu, nước gợn tới đó.',
      'Cánh hoa ngày Tết và tuyết Giáng sinh rơi xuống đúng các đảo, không còn bay qua phần chữ.',
    ],
    better: ['Trang chủ tự giảm độ chi tiết trên máy yếu để chuyển động vẫn mượt.'],
  },
  {
    version: '0.12.0',
    date: '2027-01-01',
    title: 'Giao diện theo dịp, nền sáng và tối',
    island: 'core',
    to: '/',
    added: [
      'Trang tự đổi giao diện vào các dịp lễ như Năm mới, Tết, Trung thu, Halloween, Giáng sinh, và các giải thể thao lớn.',
      'Nền sáng cho toàn trang. Mặc định theo thiết bị, chọn lại ở đầu trang hoặc cuối trang.',
      'Có thể tắt hiệu ứng theo dịp, trang ghi nhớ lựa chọn.',
    ],
    better: ['Quần đảo ở trang chủ chuyển động mượt hơn.'],
    fixed: ['Mặt biển ở trang báo lỗi hiện thành các sọc dọc.'],
  },
  {
    version: '0.11.0',
    date: '2027-01-01',
    title: 'CV đồng nhất và ảnh xem trước',
    island: 'portfolio',
    to: '/cv',
    added: ['Gửi link của bất kỳ trang nào cũng có ảnh xem trước riêng, vẽ từ chính hòn đảo của trang đó.', 'Trang báo lỗi mới khi địa chỉ không tồn tại.'],
    better: ['CV hiển thị đúng nội dung, thứ tự và kiểu trình bày của bản gốc trên FlowCV.', 'Biểu tượng đi kèm trang thay vì tải từ dịch vụ ngoài, nên trang hiện nhanh hơn.'],
    fixed: ['Một link mã nguồn trong Academy không mở được.'],
  },
  {
    version: '0.10.0',
    date: '2027-01-01',
    title: 'Nhật ký phiên bản',
    island: 'core',
    added: ['Nhật ký từng phiên bản và những tính năng sắp có.', 'Thông báo khi có phiên bản mới, tải lại chỉ với một lần nhấn.'],
    better: ['Nexora có số phiên bản chính thức, đồng bộ với tag trên GitHub.'],
  },
  {
    version: '0.9.0',
    date: '2027-01-01',
    title: 'Minh họa tương tác cho mọi chương',
    island: 'learn',
    to: '/learn/vue/reactivity',
    added: ['19 chương Vue và Nuxt đều có minh họa tương tác.', 'Bài tương tác chuyên sâu đầu tiên: cơ chế reactivity của Vue.'],
  },
  {
    version: '0.8.0',
    date: '2027-01-01',
    title: 'Academy tách Vue và Nuxt',
    island: 'learn',
    to: '/learn',
    added: ['So sánh Vue 2 với Vue 3, Options API với Composition API, Nuxt 3 với Nuxt 4.'],
    better: ['Học Vue trước, rồi tới Nuxt, mỗi bên một lộ trình.', 'Đảo Học đổi tên thành Academy.'],
  },
  {
    version: '0.7.1',
    date: '2027-01-01',
    title: 'README mới trên GitHub',
    island: 'core',
    added: ['README có ảnh, giới thiệu và cách chạy.'],
    better: ['Danh sách đảo, công nghệ và dự án trong README tự cập nhật theo code.'],
    fixed: ['File cấu hình mẫu ghi sai mật khẩu database, tải code về làm theo không chạy được.'],
  },
  {
    version: '0.7.0',
    date: '2026-12-31',
    title: 'CV và trang Nexora chạy thế nào',
    island: 'core',
    to: '/how-it-works',
    added: [
      'CV tiếng Việt và tiếng Anh, tự cập nhật theo FlowCV.',
      'Gửi thử một request thật và xem nó đi qua những đâu.',
      'Đảo mới với lộ trình học Vue và Nuxt.',
      'Tương tác nhỏ trên đảo: tháp khối ở Playground đổ khi nhấn, hộp Buddio đóng mở được.',
    ],
    fixed: ['Các đoạn văn trong blog dính sát vào nhau.'],
  },
  {
    version: '0.6.0',
    date: '2026-12-31',
    title: 'Phòng tranh trong đảo Portfolio',
    island: 'portfolio',
    to: '/portfolio',
    added: ['Bấm đảo Portfolio thì mái mở ra, bên trong treo các dự án.', 'Bấm một bức tranh thì nó phóng to thành trang của dự án đó.'],
    better: ['Danh sách dự án gọn hơn, xem hết trong một lượt.'],
    fixed: ['Bấm đảo thì chuyển trang ngay, không kịp thấy cảnh bay tới.'],
  },
  {
    version: '0.5.0',
    date: '2026-12-29',
    title: 'Cỗ máy thời gian và thời tiết thật',
    island: 'core',
    to: '/',
    added: ['Kéo về 2022 để xem các dự án cũ nhô lên.', 'Trời trên đảo theo thời tiết TP.HCM.', 'Chai thư trôi trên biển, mỗi ngày một câu chung cho mọi người.'],
    fixed: ['Tên của vài đảo cũ bị che mất.'],
  },
  {
    version: '0.4.0',
    date: '2026-12-29',
    title: 'Khách ghé thăm là thuyền',
    island: 'core',
    to: '/',
    added: ['Mỗi người mở trang là một chiếc thuyền, thấy nhau ngay lúc đó.', 'Lái thuyền, bóp còi, và ghé vào đảo để mở trang.'],
  },
  {
    version: '0.3.0',
    date: '2026-12-29',
    title: 'Các dự án cũ về chung một nhà',
    island: 'portfolio',
    to: '/portfolio',
    added: ['12 dự án từ portfolio cũ, có bộ lọc và trang riêng cho từng cái.'],
    fixed: ['Link xem thử và link mã nguồn của Real Estate bị đảo chỗ.'],
  },
  {
    version: '0.2.0',
    date: '2026-12-29',
    title: 'Trang chủ thành quần đảo',
    island: 'blog',
    to: '/blog',
    added: ['Mỗi đảo là một thứ tôi làm, đổi theo giờ Việt Nam và số bài viết.', 'Blog có tag, bài liên quan và RSS.', 'Logo riêng cho Nexora và từng đảo.'],
    better: ['Hai bài blog đầu tiên được viết lại.'],
    fixed: ['Link chia sẻ và ngày đăng của bài viết bị sai.'],
  },
  {
    version: '0.1.1',
    date: '2026-12-01',
    title: 'Kiểm tra tự động',
    island: 'tools',
    better: ['Mỗi thay đổi đều được kiểm tra kiểu, chạy test và build trước khi gộp.'],
  },
  {
    version: '0.1.0',
    date: '2026-12-01',
    title: 'Bản đầu tiên',
    island: 'portfolio',
    to: '/portfolio',
    added: ['Trang portfolio với dữ liệu lấy từ database.'],
  },
]

// Only things already decided on, nearest first. No dates, no maybes.
export const SOON: { title: string; note: string }[] = [
  { title: 'Bài tương tác về key và hydration', note: 'Hai bài chuyên sâu tiếp theo, cùng dạng với bài reactivity.' },
  { title: 'Viết bài ngay trên web', note: 'Đăng nhập và trang quản trị của riêng tôi.' },
  { title: 'Mở đảo Playground và Tools', note: 'Chỗ thử ý tưởng, và vài công cụ nhỏ dùng hằng ngày.' },
]

export const CURRENT = RELEASES[0]!
// How many releases came after this one. Unknown versions count as up to date.
export const releasesSince = (version: string) => Math.max(0, RELEASES.findIndex((r) => r.version === version))
export const releaseDate = (r: { date: string }) => r.date.split('-').reverse().join('/')
