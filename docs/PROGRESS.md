# Nexora — Progress Log

Log tiến trình xuyên session. Mỗi session cập nhật 1 block ngày + checklist + ghi chú "Next".

---

## 2026-11-17 — Session: Bootstrap + Fix DB

- [x] Khởi tạo Nuxt 4 + Drizzle + Postgres Docker
- [x] Fix lỗi `password authentication failed` khi `db:push`
  - Nguyên nhân: native Windows Postgres service chiếm port 5432
  - Giải pháp: đổi mapping Docker `5432:5432` → `5433:5432`, sync `.env`
- [x] Fix BOM trong `.env.example`
- [x] Push init lên GitHub: https://github.com/PhamNgocSonTech/Nexora.git (branch `main`)

**Next:** Portfolio API + seed + one-shot dev command.

---

## 2026-12-01 — Session: Portfolio API + Seed + UI (branch `feat/portfolio-api`)

### Backend
- [x] Mở rộng schema `portfolio_items`: thêm `slug` (unique), `status` (draft|published)
- [x] Seed script `server/db/seed.ts` — 4 item mẫu (Nexora, Hubly legacy, 2 demo)
- [x] API routes:
  - `GET /api/portfolio` — list published, sort theo `order`
  - `GET /api/portfolio/:slug` — detail
- [x] One-shot scripts trong `package.json`: `dev:up`, `dev:down`, `dev:reset`, `db:wait`, `db:seed`
- [x] Thêm devDep `tsx` để chạy `.ts` seed

### UI (scope mở rộng trong cùng branch)
- [x] Chạy `impeccable context` + đọc `craft-floor.md`
- [x] Wire Tailwind + `@nuxt/fonts` (Inter + JetBrains Mono) + icon + modules trong `nuxt.config.ts`
- [x] `tailwind.config.ts` — accent emerald (`DEFAULT`, `hi`, `lo`), font family, tracking display `-0.04em`
- [x] `app/assets/css/main.css` — tokens dark-first, browser surfaces themed (selection, focus, scrollbar, caret)
- [x] `app/layouts/default.vue` — header sticky + container + footer; `app/app.vue` wrap `<NuxtLayout>`
- [x] `app/components/portfolio/PortfolioCard.vue` — card component
- [x] Pages: `/` home hero, `/portfolio` list, `/portfolio/[slug]` detail — tất cả bám craft-floor (không kicker, không gradient text, max 65ch, tracking display)
- [x] Verify end-to-end: 3 trang render đúng trên http://localhost:3000, draft item bị ẩn đúng quy tắc

### Chạy impeccable detect
- Warning duy nhất: Inter "overused" — giữ vì `docs/DESIGN_SYSTEM.md` đã chốt (brief wins).

### CI + Test infra
- [x] Vitest + `@nuxt/test-utils` + happy-dom + `@vue/test-utils`
- [x] `vitest.config.ts` + `tests/components/PortfolioCard.test.ts` (2 test pass: render + empty state)
- [x] Scripts: `pnpm test`, `pnpm test:watch`, `pnpm typecheck`
- [x] `.github/workflows/ci.yml` — chạy install → typecheck → test → build trên PR/push main

**Next:** Auth (nuxt-auth-utils) + admin CRUD portfolio.

---

## 2026-12-01 — Session: Blog module (branch `feat/blog`)

### Backend
- [x] Schema `posts` + enum `post_status` (draft|published)
- [x] Seed 2 bài markdown chất (self-host vs Vercel, tech stack Nexora)
- [x] API `GET /api/blog`, `GET /api/blog/:slug` — parse markdown qua `@nuxtjs/mdc`
- [x] RSS feed `/blog/rss.xml` — nitro route, 2 item, pubDate chuẩn RFC 822

### UI — Editorial mode
- [x] `@nuxtjs/mdc` wire trong `nuxt.config.ts` + Shiki `github-dark` theme
- [x] Nav thêm "Blog" trong `app/layouts/default.vue`
- [x] `/blog` — divider list, mono eyebrow (date + reading time), big title hover accent
- [x] `/blog/[slug]` — reading progress bar sticky top, display heading, prose-editorial typography
- [x] CSS tokens `prose-editorial` trong `main.css`: 17px body line-height 1.75, max 65ch, custom bullet accent, inline code chips, code block rounded, blockquote border-l 1px emerald

### Scripts & verification
- [x] `db:seed:portfolio` + `db:seed:blog` + `db:seed` chạy cả 2
- [x] Local verify: 3 trang + RSS XML render OK
- [x] Tests pass 2/2, typecheck pass, impeccable detect zero finding

**Next:** Projects module (case study) — reuse pattern từ blog.

---

## 2026-12-01 — Session cont: Blog authors + tags + cover + share (branch `feat/blog`)

### Schema
- [x] `users`: thêm `displayName`, `avatarUrl`, `bio`
- [x] `posts`: thêm `authorId` FK → users, `coverImageUrl`
- [x] Bảng mới `tags` + `post_tags` (M2M, cascade delete)
- [x] Relations trong Drizzle (one-to-many author, many-to-many tags)

### Seed & API
- [x] Seed 1 user "Sơn" + 6 tags, wire vào 2 bài có sẵn
- [x] `/api/blog?tag=xxx` filter theo tag (subquery innerJoin)
- [x] `/api/blog/:slug` return author + tags
- [x] `/api/blog/:slug/related` — thuật toán **shared-tag score** (groupBy, count distinct tag), order theo score desc rồi publishedAt

### UI
- [x] Cover image hero trên detail + preview card trên list (aspect-[16/10], object-cover)
- [x] 2 cover SVG abstract (server rack + stack blocks) — theme emerald + slate
- [x] Byline: avatar (SVG init "S"), displayName, bio ngắn
- [x] Tag chips clickable → filter, filter banner có nút xoá
- [x] `BlogShareBar` — share X + copy link (clipboard API, "copied" feedback)
- [x] "Đọc tiếp" section cuối bài — 3-column grid related posts

### Static assets (local, approach B theo quyết định)
- [x] `public/img/blog/self-host.svg`
- [x] `public/img/blog/tech-stack.svg`
- [x] `public/img/author/son.svg`

### Verify
- [x] Tag filter: `/blog?tag=devops` lọc đúng
- [x] Related: 1 bài hiện khi share tag
- [x] Share bar: X intent URL, clipboard copy, "copied" state
- [x] Typecheck pass, tests 2/2 pass, impeccable detect 0 finding

### Chưa làm — backlog (chờ auth)
- Like/comment → cần session auth, tránh spam
- Upload image thật qua UI → cần storage (VPS disk hoặc R2)
- View count → nghĩ sau (có thể dùng umami/plausible self-host thay vì tự đếm)

**Next:** Auth + admin CRUD.

---

## 2026-12-15 — Quyết định: tách `mdr-companion` ra repo riêng

- App Windows cho tai nghe Sony (Tauri + Rust, bắt đầu với LinkBuds S), tên hiển thị **Buddio**.
- Repo: https://github.com/PhamNgocSonTech/mdr-companion — local `D:\Workspace\Rust_Project\mdr-companion`
- Lý do tách: toolchain, CI và nhịp release khác hẳn web; sẽ mở rộng sang dòng WF/WH. Nexora vẫn là 1 app Nuxt, không thành monorepo.
- Tiến trình của app ghi ở `docs/PROGRESS.md` bên repo đó, không ghi lại ở đây.
- [ ] Giới thiệu app trên Nexora: card ở `/projects` (khi có module) + bài blog về giao thức MDR

---

## 2026-12-29 — Trang chủ quần đảo isometric (branch `feat/home-isometric`, tách từ `feat/blog`)

- [x] Trang chủ mới: 7 đảo SVG, cáp nối, hải đăng, cần cẩu, tai nghe Buddio; bấm vào đảo thì phóng tới rồi mở trang
- [x] Accent riêng cho Portfolio (amber) và Blog (sky)
- [x] Portfolio: thêm Buddio, ẩn "Demo Analytics Dashboard" (dữ liệu mẫu)
- [x] Bỏ các câu nói đã chạy trên VPS vì chưa deploy
- [x] Sửa lỗi hydration ở `/blog` (link lồng trong link)
- [x] Thương hiệu: logo mẹ Nexora + 7 logo con (nét chữ, màu, nét gạch riêng), trang `/brand`, favicon, header và footer mới
- [x] Trang chủ thêm: bộ sản phẩm, Buddio với popup mô phỏng, bốn lớp công nghệ, bài mới. Hero và danh sách trạng thái giữ nguyên
- [x] **Chốt logo (2026-12-29):** chữ N đặc, hai móc mờ gợi dấu vô cực. Ý nghĩa: sáng tạo không ngừng, không giới hạn, không bỏ cuộc. Không vẽ lại nếu Sơn không yêu cầu
- [x] Quần đảo nâng cấp: biển, bờ đảo riêng, thuyền, hải âu, dữ liệu thật (`/api/world`), ngày / hoàng hôn / đêm theo giờ Việt Nam
- [ ] Quần đảo, để sau: bấm khối ở Playground thì khối đổ; bấm tai nghe thì nắp đóng mở
- [ ] Đặt `progress` thật cho Playground, Tools, CRM (đang để 0.1)
- [x] Viết lại 2 bài blog cho đúng với Sơn
- [ ] Lên Node 22: Nuxt 4.6 không còn hỗ trợ Node 20

Đã merge vào `main` qua PR #3.

## 2026-12-29 — Chuyển portfolio cũ vào Nexora (branch `feat/portfolio-migration`)

Nguồn: https://github.com/PhamNgocSonTech/ngocson_portfolio_dev_v2 (Vue 3, giữ nguyên, vẫn chạy trên Vercel).

- [x] Bảng `portfolio_items` thêm `category`, `demo_url`, `repo_url`, `highlights`, `year`; không xóa cột cũ (`link` không còn dùng)
- [x] Dữ liệu ở `server/db/portfolio-data.ts`: 12 dự án hiện, 7 nháp. Tính năng và năm lấy từ README và GitHub
- [x] Ảnh nén WebP trong `public/img/portfolio`, không phụ thuộc ImageKit
- [x] Trang `/portfolio`: giới thiệu, dự án đang làm, bộ lọc, kỹ năng, liên hệ; trang chi tiết mới
- [x] Sửa link demo và link code bị đảo ở Real Estate
- [ ] Mô tả Hubly chưa được Sơn xác nhận

Database đã có dữ liệu thì chạy `pnpm db:push` rồi `pnpm db:seed:portfolio`.

## 2026-12-29 — Khách ghé thăm là thuyền (branch `feat/live-harbor`)

- [x] WebSocket `/_ws/harbor` (Nitro): mỗi khách một thuyền, tên và màu ngẫu nhiên, thấy nhau trực tiếp
- [x] Lái bằng phím mũi tên hoặc bấm mặt biển, tự tìm đường vòng qua đảo, cập bến thì có nút ghé
- [x] Server tự kiểm tra: không dịch chuyển tức thời, không lên bờ, giới hạn tin nhắn và còi, tối đa 40 thuyền, chỉ nhận kết nối từ chính trang này
- [x] Không chat, không lưu gì về khách
- [ ] Bản gọn "Xem cách trang này chạy" cho trang chủ (quần đảo, bài mới, thuyền)

Khi deploy: Nginx phải chuyển tiếp WebSocket (`proxy_http_version 1.1`, header `Upgrade`, `Connection`, và giữ nguyên `Host`). Danh sách thuyền nằm trong bộ nhớ nên chỉ chạy được một tiến trình; muốn chạy nhiều thì cần thêm Redis.

---

## 2026-12-29 — Cỗ máy thời gian, thời tiết, chai thư (branch `feat/time-machine`)

- [x] Thanh thời gian 2022 đến nay: 6 đảo dự án cũ nhô lên theo thứ tự thật, rồi lùi ra rìa khi Nexora xuất hiện
- [x] Đảo Nexora lên cấp từ Lv 1 (túp lều) tới Lv 100 (cung điện), kèm 5 bậc huy hiệu; cấp tính từ số công nghệ học thêm
- [x] Thời tiết thật ở TP.HCM: mây, mưa, dông
- [x] Chai thư trôi trên biển: danh ngôn tiếng Anh nguyên văn kèm bản dịch và nguồn
- [x] Chai vàng: câu của ngày, ai cũng thấy cùng một câu, đổi lúc 0h giờ Việt Nam; 31 câu, một tháng mới lặp

---

## 2026-12-31 — Phòng tranh trong đảo Portfolio (branch `feat/gallery`)

- [x] Bấm đảo Portfolio hoặc nút "Ghé Portfolio" khi cập bến: camera lại gần, mái mở, hạ xuống thành phòng tranh; bấm hoặc nhấn phím để bỏ qua
- [x] Phòng 4 góc: ba góc là ba bài toán (bản cũ bên trái, bản bây giờ bên phải, nối bằng dây vàng), góc cuối là bài luyện tay và Buddio trên bệ
- [x] Bấm tranh thì tranh phóng thành ảnh đầu trang dự án, quay lại thì về đúng chỗ (View Transitions, chỉ bật ở `/portfolio`)
- [x] Bàn phím: Tab tới tranh nào camera theo tới đó, mũi tên đổi góc, Esc về toàn cảnh. Điện thoại: vuốt từng góc
- [x] `/portfolio`: danh sách gọn đủ 12 dự án thay lưới card, có bộ lọc; ảnh và phần giới thiệu dời xuống dưới
- [x] Sửa lỗi cũ: bấm đảo thì link chuyển trang ngay nên hiệu ứng bay chưa từng chạy
- [ ] Lần đầu mở trên Chrome mới cài, đoạn bay có thể khựng khoảng nửa giây (card đồ họa chuẩn bị); những lần sau mượt

## 2026-12-31 — CV và kinh nghiệm (branch `feat/cv`)

- [x] `/portfolio`: khối "Tôi đang tìm việc frontend" và timeline "Đường đã đi" (Long Vân từ 11/2025, 2 lần thực tập, đại học, dự án cá nhân bên cạnh)
- [x] Trang `/cv` tiếng Việt và tiếng Anh, in hoặc lưu PDF từ trình duyệt (vừa một trang); nút Xem CV ở trang chủ, portfolio, phần liên hệ và footer
- [x] Bàn đón khách trong phòng tranh: bấm tờ CV trên bàn thì tờ giấy phóng thành trang `/cv`
- [x] Chỉ sửa một nơi: CV trên FlowCV. Server đọc lại tối đa mỗi phút (`/api/cv`), nơi làm, học vấn, chức danh và kỹ năng mới tự lên trang
- [x] `pnpm cv:check` (không bắt buộc): báo link hỏng và câu chưa có bản tiếng Việt
- [ ] Thêm Long Vân vào FlowCV, rồi bỏ `ahead: true` trong `shared/utils/cv.ts`
- [ ] Chức danh ở Long Vân đang ghi "Lập trình viên web", chờ Sơn xác nhận
- [ ] Chưa có hình thức làm việc và thời điểm bắt đầu trong khối tìm việc (`LOOKING_FOR`)

## 2026-12-31 — Lộ trình Vue/Nuxt và cách trang chạy (đang nằm chung branch `feat/cv`)

- [x] `/learn`: 8 chặng, 19 chương, code mẫu, link tài liệu chính thức, 2 phần chạy thử (computed, hydration)
- [x] `/how-it-works`: 4 request thật đo ngay trên máy khách, và 4 lựa chọn kỹ thuật kèm cái giá
- [x] Bấm Playground thì khối đổ rồi được xếp lại; nắp hộp Buddio ở trang chủ đóng mở được
- [x] Đảo Học (trường học) bên phải mở `/learn`; đảo Nexora ở giữa mở `/how-it-works`; menu bỏ Home, thêm Học
- [x] Sửa khoảng cách giữa các đoạn văn, blog cũng bị
- [x] `.env.example` còn ghi `NUXT_SESSION_PASSWORD`; nuxt-auth-utils 0.6.2 đã đổi sang `NUXT_APP_SECRET`

## 2026-12-31 — README tự cập nhật (branch `feat/readme`)

- [x] README thật thay bản mẫu của Nuxt, có ảnh quần đảo và phòng tranh
- [x] `pnpm readme`: lấy danh sách đảo, công nghệ, lệnh, dự án, bài viết từ code; tự chạy đầu `pnpm dev:up`
- [x] CI báo lỗi nếu README chưa khớp với code (`pnpm readme:check`)
- [x] Bài blog mẫu tách sang `server/db/blog-data.ts`
- [x] `.env.example`: đúng mật khẩu database, đổi sang `NUXT_APP_SECRET`
- [ ] Ảnh xem trước khi gửi link

## 2027-01-01 — Trang Học mở rộng được, so sánh phiên bản (branch `feat/learn-tracks`)

- [x] Tách thành hai lộ trình: Vue trước (5 chặng, 13 chương), Nuxt sau (3 chặng, 6 chương)
- [x] Ba bài so sánh: Vue 2 và Vue 3, Options API và Composition API, Nuxt 3 và Nuxt 4; có giống, khác, cách nâng cấp và nguồn chính thức
- [x] Ba phần bấm thử: Vue 2 bỏ sót thay đổi nào, code của một tính năng nằm mấy chỗ, file nào dời khi lên Nuxt 4
- [x] Đổi tên đảo Học thành Academy, cùng kiểu tên tiếng Anh với các đảo khác; địa chỉ vẫn là `/learn`
- [x] Thêm chủ đề mới chỉ cần một file nội dung và một dòng khai báo

## 2027-01-01 — Bài tương tác đầu tiên: reactivity (branch `feat/learn-reactivity`)

- [x] `/learn/vue/reactivity`: 7 phần, 6 hình để kéo và bấm, dùng thuyền của Nexora
- [x] Số lần chạy lại trên hình là số đo thật, có test cho từng hình
- [x] Khung bài và bộ hình dùng chung cho các bài sau
- [ ] Bài tiếp: key trong danh sách, rồi hydration

## 2027-01-01 — Chương nào cũng có hình để nghịch (branch `feat/learn-play-everywhere`)

- [x] 17 hình mới, đủ cả 19 chương Vue và Nuxt; mỗi hình một ý, có test đi kèm
- [x] Hình chạy thật: fetch, key, props, composable, Pinia, cuộn để nạp. Hình mô phỏng: server, router, cache, CSS scoped, phân quyền
- [ ] Viết bài dài riêng cho key và hydration, như bài reactivity

## 2027-01-01 — Bảng có gì mới và báo bản mới (branch `feat/whats-new`)

- [x] Version theo semver, bắt đầu từ `0.1.0`, hiện là `0.10.0`; `1.0.0` là ngày lên mạng thật. Merge vào `main` thì GitHub tự có tag và Release
- [x] Bảng hai tab: 12 bản đã ra và những gì sắp có; README lấy chung nguồn
- [x] Tab đang mở biết khi server có bản mới (mỗi phút, và ngay khi quay lại tab), nói luôn bản mới có gì

## 2027-01-01 — CV khớp FlowCV, ảnh xem trước, rà tổng quan (branch `feat/share-and-cv`)

- [x] `/cv` dựng lại từ FlowCV từng chữ, cùng kiểu trình bày; có nút mở bản gốc
- [x] Ảnh xem trước cho mọi trang, tự có cho bài viết và dự án mới
- [x] Rà 27 trang: sửa icon tải từ ngoài, trang 404, mô tả Blog, link GitHub hỏng, id trùng
- [ ] Việc của lúc lên mạng: sitemap, nén file, header bảo mật, `NUXT_PUBLIC_SITE_URL`

## 2027-01-01 — Giao diện theo dịp, nền sáng và tối (branch `feat/seasons`)

- [x] 8 dịp: Năm mới, Tết, Trung thu, Halloween, Giáng sinh, World Cup, Euro, Olympic; tự bật theo ngày Việt Nam, có test lúc giao thừa
- [x] Huy hiệu ở header, footer theo dịp, cảnh riêng trên quần đảo; khách tắt được và trang nhớ
- [x] Nền sáng cho mọi trang, mặc định theo thiết bị
- [x] `/admin/seasons` để xem trước, chỉ chạy trên máy Sơn
- [ ] World Cup 2030: thêm ngày khi FIFA công bố lịch
- [ ] Có đăng nhập thì mở `/admin/seasons` cho tài khoản admin

## 2027-01-01 — Mặt biển WebGL (branch `feat/water`)

- [x] Phác họa bằng PixiJS để so sánh; chọn giữ đảo SVG, chỉ vẽ nước bằng WebGL tự viết, không thêm thư viện
- [x] Nước ôm theo bờ từng đảo, kể cả khi quay về năm cũ; thuyền để lại gợn sóng
- [x] Hoa và tuyết rơi xuống đảo, tối đa 500 hạt; tự giảm chi tiết trên máy chậm
- [x] Không có WebGL hoặc giảm chuyển động thì về sóng cũ
- [ ] Thử trên điện thoại thật
- [ ] Nếu trang mở chậm trên điện thoại: chuyển đảo từ SVG sang ảnh do server vẽ sẵn

## 2027-01-02 — Kính lỏng và bảng cài đặt (branch `feat/settings-glass`)

- [x] Bảng cài đặt ở header, bỏ các nút ở footer; lưu bằng cookie nên server vẽ đúng từ đầu
- [x] Kính lỏng tự viết, không thêm thư viện; máy tính vẫn khoảng 120 fps
- [x] Nút tắt chuyển động cho máy yếu
- [ ] Thử trên Safari, Firefox và điện thoại thật

## 2027-01-02 — Trang Buddio với ảnh thật (branch `feat/buddio-page`)

- [x] Ảnh chụp từ app thật, tai nghe đang kết nối; đảo ở trang chủ giữ hình vẽ
- [ ] Thay ảnh sản phẩm của Sony trong app bằng ảnh Sơn tự chụp
- [ ] Buddio: tăng version và phát hành bản mới

**Tồn đọng:**
- [ ] Đua thuyền: Sơn không ưu tiên, thấy giống tính năng phụ thêm
- [ ] Mang tính năng của Dream Diary sang blog (viết bài trên web, bài xem nhiều), cần đăng nhập trước
- [ ] VPS: chỉ làm khi Sơn thấy trang đủ wow

---

**Chưa làm (backlog):**
- Push `feat/blog` → PR → merge `main`
- Auth (nuxt-auth-utils) + trang `/admin` CRUD portfolio
- Projects module
- Deploy VPS + Nginx + GitHub Actions
