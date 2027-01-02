# Nexora

Trang cá nhân của Sơn, vẽ thành một quần đảo: mỗi hòn đảo là một thứ tôi làm. Bên trong là portfolio, blog, lộ trình học Vue/Nuxt và những công cụ đang xây.

**In English:** Nexora is my personal site, drawn as an isometric archipelago in plain SVG. Visitors sail small boats around the islands together in real time. It is one Nuxt app with its own PostgreSQL database and no hosted backend service. The site and the notes below are in Vietnamese.

![Quần đảo ở trang chủ](docs/images/home.webp)

## Có gì đáng xem

- **Lái thuyền cùng người khác.** Mỗi người ghé trang là một chiếc thuyền, thấy nhau qua WebSocket. Server tự kiểm tra đường đi, không cho thuyền lên bờ.
- **Phòng tranh trong đảo Portfolio.** Bấm vào đảo thì mái mở ra, bên trong treo các dự án: bản cũ bên trái, bản bây giờ bên phải.
- **Cỗ máy thời gian.** Kéo về 2022 để xem các dự án cũ nhô lên theo đúng thứ tự.
- **Biển đổi theo ngoài đời.** Giờ Việt Nam và thời tiết thật ở TP.HCM quyết định trời sáng, tối hay mưa.
- **CV chỉ sửa một nơi.** Trang `/cv` tự đọc từ FlowCV, sửa bên đó là bên này đổi theo.

![Phòng tranh bên trong đảo Portfolio](docs/images/gallery.webp)

## Các đảo

<!-- auto:islands -->

| Đảo | Có gì | Đường dẫn | Tình trạng |
| --- | --- | --- | --- |
| **Nexora** | Bến cảng nối mọi đảo. Vào xem trang này chạy thế nào. | `/how-it-works` | Đang chạy |
| **Portfolio** | Những dự án tôi đã làm, kể cả cái đã dừng. | `/portfolio` | Đang chạy |
| **Blog** | Ghi chép khi dựng Nexora: chọn gì, đánh đổi gì. | `/blog` | Đang chạy |
| **Academy** | Lộ trình Vue rồi tới Nuxt, kèm so sánh các phiên bản. | `/learn` | Đang chạy |
| **Buddio** | App Windows cho tai nghe Sony: pin, chống ồn, điều khiển nhạc. | `/portfolio/buddio` | Bản beta |
| **Playground** | Chỗ thử ý tưởng, hỏng cũng không sao. |  | Đang xây |
| **Tools** | Công cụ nhỏ tôi tự dùng hằng ngày. |  | Đang xây |
| **CRM** | Quản lý khách hàng, chỉ mình tôi vào được. |  | Đang xây |

<!-- /auto:islands -->

## Mới cập nhật

<!-- auto:news -->

- **v0.14.0, 02/01/2027: Kính lỏng và bảng cài đặt giao diện.** Thanh đầu trang và các bảng nổi trong như kính, cảnh phía sau cong theo viền. Hiệu ứng viền cong có trên Chrome và Edge bản máy tính. Bảng cài đặt giao diện mở từ đầu trang: nền sáng hoặc tối, kính lỏng và độ trong, hiệu ứng theo dịp, chuyển động. Trang ghi nhớ mọi lựa chọn. Các nút chỉnh giao diện không còn nằm ở cuối trang.
- **v0.13.0, 01/01/2027: Mặt biển sống động.** Mặt biển ở trang chủ có sóng, ánh nước và bọt trắng ôm theo từng hòn đảo. Thuyền đi tới đâu, nước gợn tới đó. Cánh hoa ngày Tết và tuyết Giáng sinh rơi xuống đúng các đảo, không còn bay qua phần chữ. Trang chủ tự giảm độ chi tiết trên máy yếu để chuyển động vẫn mượt.
- **v0.12.0, 01/01/2027: Giao diện theo dịp, nền sáng và tối.** Trang tự đổi giao diện vào các dịp lễ như Năm mới, Tết, Trung thu, Halloween, Giáng sinh, và các giải thể thao lớn. Nền sáng cho toàn trang. Mặc định theo thiết bị, chọn lại ở đầu trang hoặc cuối trang. Có thể tắt hiệu ứng theo dịp, trang ghi nhớ lựa chọn. Quần đảo ở trang chủ chuyển động mượt hơn. Mặt biển ở trang báo lỗi hiện thành các sọc dọc.
- **v0.11.0, 01/01/2027: CV đồng nhất và ảnh xem trước.** Gửi link của bất kỳ trang nào cũng có ảnh xem trước riêng, vẽ từ chính hòn đảo của trang đó. Trang báo lỗi mới khi địa chỉ không tồn tại. CV hiển thị đúng nội dung, thứ tự và kiểu trình bày của bản gốc trên FlowCV. Biểu tượng đi kèm trang thay vì tải từ dịch vụ ngoài, nên trang hiện nhanh hơn. Một link mã nguồn trong Academy không mở được.
- **v0.10.0, 01/01/2027: Nhật ký phiên bản.** Nhật ký từng phiên bản và những tính năng sắp có. Thông báo khi có phiên bản mới, tải lại chỉ với một lần nhấn. Nexora có số phiên bản chính thức, đồng bộ với tag trên GitHub.

Sắp có: bài tương tác về key và hydration; viết bài ngay trên web; mở đảo Playground và Tools.

<!-- /auto:news -->

## Làm bằng gì

<!-- auto:stack -->

| Công nghệ | Dùng để |
| --- | --- |
| Nuxt 4 | Dựng trang trên server, và chứa luôn phần API |
| Vue 3 | Giao diện |
| TypeScript 5 | Kiểu dữ liệu dùng chung từ database ra tới trang |
| PostgreSQL 16 | Lưu dữ liệu, chạy trong Docker |
| Drizzle ORM | Cấu trúc bảng và câu truy vấn viết bằng TypeScript |
| Tailwind CSS | Kiểu dáng |
| Nuxt MDC | Đọc Markdown cho blog và Academy, tô màu code |
| resvg 2 | Vẽ ảnh xem trước khi gửi link |
| Vitest 5 | Chạy test |

Thư viện khác: `@iconify-json/lucide`, `@nuxt/fonts`, `@nuxt/icon`, `@nuxt/test-utils`, `@pinia/nuxt`, `@vue/test-utils`, `@vueuse/nuxt`, `dotenv`, `drizzle-kit`, `happy-dom`, `nuxt-auth-utils`, `pinia`, `postgres`, `tsx`, `vue-router`, `vue-tsc`, `zod`.

<!-- /auto:stack -->

Vì sao chọn như vậy và phải đánh đổi gì: mở trang `/how-it-works` khi chạy Nexora.

## Chạy trên máy bạn

Cần có Node 22, pnpm 10 và Docker đang bật.

```bash
git clone https://github.com/PhamNgocSonTech/Nexora.git
cd Nexora
cp .env.example .env
pnpm install
pnpm dev:up
```

Mở http://localhost:3000. Database dùng cổng 5433 để không đụng PostgreSQL có sẵn trên máy.

<!-- auto:scripts -->

| Lệnh | Làm gì |
| --- | --- |
| `pnpm dev:up` | Bật database, tạo bảng, nạp dữ liệu mẫu rồi chạy trang |
| `pnpm dev:down` | Tắt database |
| `pnpm dev:reset` | Xóa sạch dữ liệu rồi dựng lại từ đầu |
| `pnpm dev` | Chỉ chạy trang, khi database đã bật |
| `pnpm test` | Chạy test |
| `pnpm typecheck` | Kiểm tra kiểu |
| `pnpm build` | Đóng gói bản chạy thật |
| `pnpm db:studio` | Mở giao diện xem database |
| `pnpm cv:check` | Tìm link hỏng và câu chưa dịch trong CV |
| `pnpm readme` | Cập nhật README này từ code |

<!-- /auto:scripts -->

## Dự án có trong portfolio

<!-- auto:projects -->

| Dự án | Năm | Làm bằng |
| --- | --- | --- |
| [Nexora](https://github.com/PhamNgocSonTech/Nexora) | 2026 | Nuxt 4, Vue 3, TypeScript, PostgreSQL, Drizzle ORM, Tailwind CSS, Docker, GitHub Actions |
| [Buddio](https://github.com/PhamNgocSonTech/mdr-companion) | 2026 | Rust, Tauri 2, Vue 3, TypeScript, Tailwind CSS, Bluetooth RFCOMM |
| [Dream Diary Blog](https://github.com/PhamNgocSonTech/DreamDiaryBlog) | 2024 | Vue 3, Vuex, Vue Router, Firebase |
| [Chit Chat](https://github.com/PhamNgocSonTech/ChitChat) | 2023 | Vue, Vuex, Node.js, Express, Socket.io, MongoDB, JWT |
| [Onstagrams](https://github.com/PhamNgocSonTech/Onstagrams) | 2022 | React, Redux, Node.js, Express, MongoDB, Cloudinary, Nodemailer |
| [Portfolio v2](https://github.com/PhamNgocSonTech/ngocson_portfolio_dev_v2) | 2025 | Vue 3, Vue Router, Pinia, Tailwind CSS, ImageKit |
| [Pokemon Flip Card](https://github.com/PhamNgocSonTech/PokemonFlipCardNewVersion) | 2023 | Vue 3 |
| Hubly (Legacy) |  | Next.js, Prisma, PostgreSQL, tRPC |

Bài luyện giao diện: [Personal Portfolio](https://github.com/PhamNgocSonTech/portfolio_template), [eLearning](https://github.com/PhamNgocSonTech/eLearning-Landing-Page), [Lesson](https://github.com/PhamNgocSonTech/Lesson-Landing-Page), [Real Estate](https://github.com/PhamNgocSonTech/Real-Estate-Landing-Page).

<!-- /auto:projects -->

## Bài viết

<!-- auto:posts -->

- **Tech stack của Nexora: vì sao chọn từng mảnh**: Nuxt, PostgreSQL, Drizzle, Tailwind. Tôi chọn từng thứ vì lý do gì, và thứ gì tôi cố tình chưa dùng.
- **Vì sao tôi muốn tự host Nexora thay vì dùng Vercel**: Project cũ của tôi đều nằm trên Vercel và Netlify. Lần này tôi muốn tự dựng server. Ba lý do, và những gì phải đánh đổi.

<!-- /auto:posts -->

## Tình trạng

Nexora đang chạy trên máy tôi, chưa đưa lên mạng. Nhật ký từng bước nằm ở [docs/PROGRESS.md](docs/PROGRESS.md), quy tắc giao diện ở [docs/DESIGN_SYSTEM.md](docs/DESIGN_SYSTEM.md).

Các bảng và danh sách ở trên được lấy từ code bằng `pnpm readme`, đừng sửa tay phần nằm giữa hai dấu `auto`.
