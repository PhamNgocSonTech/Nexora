import type { portfolioItems } from './schema/portfolio'

type Row = typeof portfolioItems.$inferInsert

const GITHUB = 'https://github.com/PhamNgocSonTech'
const PAGES = 'https://phamngocsontech.github.io'
const img = (name: string) => `/img/portfolio/${name}.webp`

const products: Row[] = [
  {
    slug: 'nexora',
    title: 'Nexora',
    category: 'product',
    year: 2026,
    description:
      'Nơi gom mọi thứ tôi làm vào một chỗ: portfolio, blog và những công cụ đang xây. Bạn đang ở trong nó.',
    highlights: [
      'Trang dựng sẵn trên server, dữ liệu nằm trong PostgreSQL chạy bằng Docker',
      'Quần đảo ở trang chủ vẽ hoàn toàn bằng SVG, thay đổi theo số bài viết, số commit và giờ Việt Nam',
      'Mỗi pull request đều được kiểm tra kiểu, chạy test và build tự động',
    ],
    techStack: ['Nuxt 4', 'Vue 3', 'TypeScript', 'PostgreSQL', 'Drizzle ORM', 'Tailwind CSS', 'Docker', 'GitHub Actions'],
    repoUrl: `${GITHUB}/Nexora`,
    status: 'published',
    order: 1,
  },
  {
    slug: 'buddio',
    title: 'Buddio',
    category: 'product',
    year: 2026,
    description:
      'App Windows cho tai nghe Sony. Tôi dùng LinkBuds S hằng ngày mà Windows không báo pin từng bên, nên tự viết một app để xem.',
    highlights: [
      'Giữ một kết nối liên tục với tai nghe, mất sóng thì tự nối lại',
      'Giao diện viết bằng Vue, phần chạy trong Windows viết bằng Rust',
      'Phần giao thức và kết nối Bluetooth dựa trên dự án mã nguồn mở open-headphones-connect, tôi thêm phần đọc tên bài hát',
      'Đã thử trên LinkBuds S thật',
    ],
    techStack: ['Rust', 'Tauri 2', 'Vue 3', 'TypeScript', 'Tailwind CSS', 'Bluetooth RFCOMM'],
    repoUrl: `${GITHUB}/mdr-companion`,
    status: 'published',
    order: 2,
  },
]

const webapps: Row[] = [
  {
    slug: 'dream-diary',
    title: 'Dream Diary Blog',
    year: 2024,
    description: 'Trang blog cá nhân có tài khoản và trang quản trị, dữ liệu và đăng nhập đều dùng Firebase.',
    highlights: [
      'Đăng ký, đăng nhập, quên và đặt lại mật khẩu',
      'Viết, sửa, xóa bài và xem danh sách bài nổi bật',
      'Quản trị viên có thể cấp quyền quản trị cho tài khoản khác',
    ],
    techStack: ['Vue 3', 'Vuex', 'Vue Router', 'Firebase'],
    imageUrl: img('dream-diary'),
    demoUrl: 'https://vueblog-f7532.web.app/',
    repoUrl: `${GITHUB}/DreamDiaryBlog`,
    order: 10,
  },
  {
    slug: 'chit-chat',
    title: 'Chit Chat',
    year: 2023,
    description: 'Web chat nhóm theo thời gian thực: tạo phòng, mời người khác vào và nhắn tin tức thì.',
    highlights: [
      'Tạo, sửa, xóa, tìm và tham gia phòng chat',
      'Báo ngay trong phòng khi có người vào, rời đi hoặc phòng được cập nhật',
      'Tin nhắn thời gian thực bằng Socket.io, đăng nhập bằng JWT',
    ],
    techStack: ['Vue', 'Vuex', 'Node.js', 'Express', 'Socket.io', 'MongoDB', 'JWT'],
    imageUrl: img('chit-chat'),
    demoUrl: 'https://chit-chat-bay.vercel.app/',
    repoUrl: `${GITHUB}/ChitChat`,
    order: 11,
  },
  {
    slug: 'onstagrams',
    title: 'Onstagrams',
    year: 2022,
    description: 'Mạng xã hội chia sẻ ảnh, làm theo nhóm. Đăng bài nhiều ảnh, theo dõi, thích và bình luận.',
    highlights: [
      'Đăng ký có xác minh email, quên và đặt lại mật khẩu',
      'Đăng bài một hoặc nhiều ảnh, xóa được từng ảnh trong bài',
      'Theo dõi người khác, thích, bình luận và xem bảng tin của người mình theo dõi',
    ],
    techStack: ['React', 'Redux', 'Node.js', 'Express', 'MongoDB', 'Cloudinary', 'Nodemailer'],
    imageUrl: img('onstagrams'),
    demoUrl: 'https://onstagrams.vercel.app/',
    repoUrl: `${GITHUB}/Onstagrams`,
    order: 12,
  },
  {
    slug: 'portfolio-v2',
    title: 'Portfolio v2',
    year: 2025,
    description: 'Trang portfolio trước Nexora. Nội dung của nó đã được chuyển về đây.',
    highlights: ['Lọc dự án theo loại, có nhãn trạng thái', 'Đọc bài viết từ dev.to ngay trong trang'],
    techStack: ['Vue 3', 'Vue Router', 'Pinia', 'Tailwind CSS', 'ImageKit'],
    imageUrl: img('portfolio-v2'),
    demoUrl: 'https://ngocson-portfolio-dev-v2.vercel.app/',
    repoUrl: `${GITHUB}/ngocson_portfolio_dev_v2`,
    order: 13,
  },
  {
    slug: 'pokemon-flip-card',
    title: 'Pokemon Flip Card',
    year: 2023,
    description: 'Game lật thẻ tìm cặp giống nhau, có bốn mức từ 4×4 đến 10×10.',
    highlights: ['Bốn mức độ khó, bàn chơi càng lớn càng nhiều thẻ', 'Màn hình kết quả sau mỗi ván'],
    techStack: ['Vue 3'],
    imageUrl: img('pokemon-flip-card'),
    demoUrl: 'https://flip-card-poke.netlify.app/',
    repoUrl: `${GITHUB}/PokemonFlipCardNewVersion`,
    order: 14,
  },
  {
    // Text not confirmed by the owner yet; keep as is until it is.
    slug: 'hubly-legacy',
    title: 'Hubly (Legacy)',
    description:
      'Dự án SaaS CRM đời đầu — đã ngừng phát triển (Nov 2026) để dồn lực vào Nexora. Giữ làm reference về kiến trúc multi-tenant.',
    techStack: ['Next.js', 'Prisma', 'PostgreSQL', 'tRPC'],
    order: 19,
  },
].map((r) => ({ ...r, category: 'webapp' as const, status: 'published' as const }))

const fromFigma = (what: string) =>
  `${what} Dựng từ bản thiết kế Figma bằng HTML và CSS thuần, chủ yếu dùng flexbox, hiển thị tốt từ điện thoại tới máy tính.`

const landings: Row[] = [
  {
    slug: 'personal-portfolio',
    title: 'Personal Portfolio',
    year: 2025,
    description: fromFigma('Trang giới thiệu cho một nhà thiết kế.'),
    imageUrl: img('personal-portfolio'),
    demoUrl: `${PAGES}/portfolio_template/`,
    repoUrl: `${GITHUB}/portfolio_template`,
    order: 20,
  },
  {
    slug: 'elearning',
    title: 'eLearning',
    year: 2024,
    description: fromFigma('Trang giới thiệu nền tảng học trực tuyến.'),
    imageUrl: img('elearning'),
    demoUrl: `${PAGES}/eLearning-Landing-Page/`,
    repoUrl: `${GITHUB}/eLearning-Landing-Page`,
    order: 21,
  },
  {
    slug: 'lesson',
    title: 'Lesson',
    year: 2024,
    description: fromFigma('Trang giới thiệu khóa học.'),
    imageUrl: img('lesson'),
    demoUrl: `${PAGES}/Lesson-Landing-Page/`,
    repoUrl: `${GITHUB}/Lesson-Landing-Page`,
    order: 22,
  },
  {
    slug: 'real-estate',
    title: 'Real Estate',
    year: 2024,
    description: fromFigma('Trang giới thiệu công ty bất động sản.'),
    imageUrl: img('real-estate'),
    demoUrl: `${PAGES}/Real-Estate-Landing-Page/`,
    repoUrl: `${GITHUB}/Real-Estate-Landing-Page`,
    order: 23,
  },
].map((r) => ({ ...r, category: 'landing' as const, status: 'published' as const, techStack: ['HTML', 'CSS', 'Flexbox', 'Responsive'] }))

// Marked "coming soon" on the old site, or placeholders. Kept, not shown.
const drafts: Row[] = [
  { slug: 'grocery', title: 'Grocery Ecommerce', category: 'landing' as const, imageUrl: img('grocery'), techStack: ['HTML', 'CSS', 'SCSS'] },
  { slug: 'pet-shop', title: 'Lucy Pet Shop', category: 'landing' as const, imageUrl: img('pet-shop'), techStack: ['HTML', 'CSS'] },
  { slug: 'banking', title: 'Banking Website', category: 'landing' as const, imageUrl: img('banking'), techStack: ['HTML', 'CSS'] },
  { slug: 'podcast', title: 'Podcast Website', category: 'landing' as const, imageUrl: img('podcast'), techStack: ['HTML', 'CSS'] },
  { slug: 'mini-crm', title: 'Mini CRM', category: 'webapp' as const, techStack: ['Vue', 'Pinia', 'Tailwind CSS'] },
  { slug: 'demo-dashboard', title: 'Demo Analytics Dashboard', category: 'webapp' as const, techStack: ['Nuxt', 'D3.js', 'WebSocket'] },
  { slug: 'playground-wip', title: 'Playground', category: 'product' as const, techStack: ['GSAP', 'Three.js'] },
].map((r, i) => ({ ...r, status: 'draft' as const, order: 90 + i }))

export const PORTFOLIO: Row[] = [...products, ...webapps, ...landings, ...drafts]
