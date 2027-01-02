# Nexora — Design System

Tokens + nguyên tắc UI cho toàn bộ dự án. Mọi branch UI phải tuân.

## Mode
- Có nền tối và nền sáng. Mặc định theo thiết bị, khách chọn khác thì nhớ bằng cookie (`useAppearance`). Lớp `.light` nằm trên `<html>`, do `app/plugins/appearance.ts` đặt trước khi trang hiện.
- Dùng thang `slate` như bình thường, nền sáng tự đảo (`--slate-*` trong `main.css`). Số nhỏ là chữ, số lớn là nền, ở cả hai nền.
- Chữ trên nền accent dùng `text-ink`, nút accent khi rê chuột dùng `hover:bg-accent-hover`. Chữ mang màu riêng đặt `--c` rồi dùng `text-tint`.
- Cảnh vẽ luôn tối (quần đảo, phòng tranh, thẻ sản phẩm) thì thêm lớp `dark-scene`.
- Portfolio surface = `Experience` mode (theo impeccable): artifact lead, interface recedes.
- Admin/CRM = `Operate` mode: precision + restraint.

## Color tokens
- Accent mặc định: **Emerald** (`emerald-500` làm chính, `emerald-400` highlight, `emerald-600` press).
- Mỗi khu có accent riêng: Portfolio = amber, Blog = sky, Academy = orange. Đặt bằng `--accent*` theo `data-section` trong `main.css`; component chỉ dùng `accent`, `accent-hi`, `accent-lo`, không ghi mã màu.
- Neutral: Tailwind `slate` scale (bg `slate-950`, surface `slate-900`, border `slate-800`, text `slate-100/300/400`).
- Semantic: success = emerald, danger = `rose-500`, warning = `amber-500`.

## Thương hiệu
- Logo mẹ: chữ N đặc, rõ; hai móc mờ nối chân chữ N về giữa để gợi dấu vô cực (sáng tạo không ngừng, không giới hạn, không bỏ cuộc) + NEXORA (font Outfit). Dùng `<BrandLogo>`, chỉ chữ N thì `<BrandMark>`.
- Sản phẩm con: `<BrandLogo :product="...">`, chữ N giữ nguyên, tên viết tay (font Oooh Baby), màu và nét gạch riêng. Dữ liệu ở `app/utils/brand.ts`; màu lấy từ đảo trong `islands.ts`.
- Nền sáng thì thêm `on-light`, một màu thì `mono`. Cỡ logo theo `font-size`.
- Trang mẫu và cách dùng: `/brand`.

## Typography
- Sans: **Inter** (qua `@nuxt/fonts`).
- Mono: **JetBrains Mono** cho code, tech stack chip, số liệu.
- Scale: Tailwind default. Heading dùng `font-semibold tracking-tight`.

## Spacing / radius
- Tailwind default scale.
- Radius mặc định: `rounded-lg` (8px). Card lớn: `rounded-2xl`.

## Layout / container
- **Dùng plugin `impeccable`** cho layout + container. KHÔNG tự viết grid thô.
- Max-width container: 1200px (desktop), padding responsive.
- Shell: `app/layouts/default.vue` — header + main + footer; mọi page dùng layout này trừ khi có lý do rõ.

## Trang chủ: quần đảo isometric
- Mỗi module là một đảo. Thêm module: thêm vào `ISLANDS` và hình vào `art` trong `app/utils/islands.ts`; làm xong thì đổi `state` và thêm `to`.
- Hình dựng bằng SVG từ các khối trong `app/utils/iso.ts` (`box`, `cyl`, `loft`, `slab`…). Vẽ từ sau ra trước. Sáng từ phía dưới bên trái.
- Mỗi đảo có bờ riêng (`COASTS`) và độ cao riêng (`rise`). Đảo ghé được thì có cầu tàu, đảo đang xây thì có giàn giáo.
- Dữ liệu thật từ `/api/world`: mỗi bài blog là một ngôi nhà (tối đa 5), mỗi commit Nexora trong 30 ngày là một container (tối đa 9), bài dưới 7 ngày thì hải đăng quay nhanh. GitHub lỗi thì không hiện số.
- Đảo đang xây: chỉnh `progress` (0 đến 1) trong `islands.ts`, công trình cao dần theo số này.
- Giờ Việt Nam (`useSky`): ngày 6h–17h, hoàng hôn 17h–18h30 và bình minh 5h–6h, còn lại là đêm. Màu ở `[data-sky]` trong `main.css`. Xem trước bằng `/?sky=day|dusk|night`.
- Cỗ máy thời gian: các mốc và cấp độ tính từ dữ liệu portfolio (`shared/utils/timeline.ts`). Cấp = phần trăm công nghệ đã biết tới lúc đó, không đặt tay. Dự án mới muốn có đảo thì thêm vào `ORDER`.
- Đảo Nexora có 5 bậc theo cấp (`HARBOR_COASTS`, `harborLand`, `art.core`), huy hiệu ở `RankBadge`. Đảo dự án cũ vẽ trong `app/utils/past.ts`, hiện tại thì lùi ra rìa.
- Thời tiết thật từ Open-Meteo, đổi nơi ở `WEATHER_PLACE` trong `shared/utils/weather.ts`. Xem trước bằng `/?weather=clear|cloud|drizzle|rain|storm`.
- Danh ngôn trong chai (`app/utils/quotes.ts`) phải nguyên văn và có nguồn rõ ràng.
- Mỗi khách là một thuyền buồm (`Sailboat`), khác với thuyền chở hàng của cảnh (`Boat`). Không bao giờ giả thuyền có người lái.
- Phần đứng yên và phần chuyển động của đảo nằm ở hai lớp SVG khác nhau (`sheets` trong `IslandArt.vue`). Đừng thêm animation vào lớp đứng yên: trình duyệt sẽ vẽ lại cả hòn đảo ở mỗi khung hình.
- Mặt biển vẽ bằng WebGL, không dùng thư viện: shader ở `app/utils/waterGl.ts`, vòng lặp ở `HomeWater`. Màu lấy từ biến CSS `--near`, `--far`, `--shelf`, `--foam`, `--wave` nên tự đổi theo giờ, nền và dịp. Máy không có WebGL, hoặc khách chọn giảm chuyển động, thì dùng sóng CSS (`.waves`).
- Đường bờ cho nước và cho hạt rơi nằm ở `app/utils/shores.ts`. Đổi hình đảo trong `COASTS` thì sửa cả ở đây, test sẽ báo nếu lệch.
- Cánh hoa và tuyết (`SeasonFall`): tối đa 500 hạt, chỉ rơi trên quần đảo, máy chậm thì tự giảm.
- Dời hay đổi cỡ đảo thì sửa cả bản đồ biển trong `shared/utils/harbor.ts`. Khung nhìn là `VIEW` trong `iso.ts`; Nexora nằm lệch trái vì đảo Academy chiếm phía phải.
- Đảo giữa (Nexora) mở `/how-it-works`.
- Mặt nào là kính hoặc đèn thì đánh dấu `lit`, còn lại tự nhuộm theo trời. Đừng ghi màu ban đêm vào hình.
- Chuyển động phải kể gì đó về đảo (hải đăng = blog, thuyền chở hàng = các đảo nối với Nexora). Mọi vòng lặp có bản `prefers-reduced-motion` và dừng khi cuộn khỏi màn hình.
- Chỉ trang chủ và phòng tranh có cảnh isometric. Trang đọc giữ yên tĩnh.

## Dịp lễ và thể thao
- Ngày, lời chúc, thứ tự ưu tiên: `shared/utils/seasons.ts`. Hình: `app/utils/seasonArt.ts`. Màu: `app/assets/css/seasons.css`. Thêm dịp mới là thêm một mục ở ba nơi này.
- Ngày tính theo giờ Việt Nam. Tết và Trung thu ghi sẵn từng năm theo lịch Việt Nam (Tết 2030 sớm hơn Trung Quốc một ngày), test đối chiếu với ngày trăng non.
- Mỗi dịp có cùng các chỗ: huy hiệu, món treo trên cột đèn, dây nối các đảo, bè lễ hội, bầu trời, footer.
- Huy hiệu và footer hiện ở mọi trang, cảnh chỉ ở trang chủ. `/cv` và bản in không hiện gì. Khách tắt hiệu ứng thì vẫn còn lời chúc.
- Giải thể thao chỉ ghi tên kèm năm, không dùng logo, cúp, linh vật hay cờ quốc gia. Chỉ thêm ngày khi ban tổ chức đã công bố; World Cup 2030 đang chờ lịch.
- Xem trước ở `/admin/seasons`, hoặc `?season=tet&theme=light`. Chỉ chạy ở `pnpm dev` hoặc khi có `NUXT_PUBLIC_PREVIEW=true`. Không đặt biến này trên trang thật; khi có đăng nhập thì đổi sang kiểm tra tài khoản admin.

## Kính lỏng và cài đặt giao diện
- Mọi lựa chọn của khách nằm trong `useAppearance()`, bảng chỉnh là `<ThemeSettings>`. Thêm lựa chọn mới: thêm ở hai nơi này và một thuộc tính `data-*` trong `app/plugins/appearance.ts`.
- Kính chỉ dùng cho thứ nổi trên trang: header, bảng, nút nổi. Không dùng cho thẻ nội dung hay bài viết. Thêm lớp `glass` cho phần tử đã có `position`; nền riêng của nó là lúc khách tắt kính.
- Viền cong (`useLens`) chạy trên Chromium từ 768px trở lên. Safari, Firefox và điện thoại dùng bản mờ có viền sáng.
- Cảnh tràn hết bề ngang ở đầu trang thì thêm `under-bar` để cảnh chạy tiếp ra sau header.
- Chuyển động viết bằng JavaScript phải hỏi `useCalm()`; CSS đã tự dừng theo `data-motion`.

## Phòng tranh (`/portfolio`)
- Tranh treo ở đâu, chữ của từng góc: sửa `CORNERS` trong `app/utils/gallery.ts`. Tên, năm và ảnh lấy từ database; dự án chưa đăng thì tự bỏ trống chỗ đó.
- Góc có dây vàng (`thread`) chỉ dành cho hai lần giải cùng một bài toán: cũ bên trái, mới bên phải. Không ghép gượng; không hợp thì treo ở góc luyện tay.
- Dự án mới có ảnh phải có chỗ treo, test sẽ báo nếu thiếu.
- Khung xám là việc cũ, khung vàng là việc năm nay. Chỉ tranh hiện tại chuyển động, và chỉ khi đang đứng ở góc đó.
- Cỡ phòng tính bằng `em` (1em = 100 đơn vị của `iso()`), nên đổi `font-size` của `.stage` là đổi cả phòng.
- Ảnh Buddio nằm ở `public/img/buddio/`, chụp từ app thật ở tỉ lệ 2x, không dựng lại bằng HTML. Trang: `<PortfolioBuddioTour>`.
- Trang nào muốn chuyển cảnh liền mạch thì đặt `viewTransition` trong `definePageMeta` và `view-transition-name: painting` cho hình chính.
- Biến CSS đổi trên cả cảnh thì khai báo `@property` với `inherits: false`, nếu không trình duyệt tính lại màu mọi mặt vẽ.

## CV và kinh nghiệm
- Nơi làm, học vấn, chức danh: chỉ sửa trên FlowCV, trang tự cập nhật sau khoảng 1 phút. Kỹ năng mới trên FlowCV được thêm vào nhóm tương ứng.
- `shared/utils/cv.ts` giữ phần FlowCV không có: bản tiếng Việt, dự án cá nhân, dẫn chứng kỹ năng, và bản dự phòng khi FlowCV lỗi. Câu tiếng Anh ở đó phải giống hệt FlowCV thì bản dịch mới khớp; câu chưa dịch thì hiện tiếng Anh.
- Việc ở công ty chỉ kể thứ đã công khai trên web, không nêu tính năng chưa ra mắt, đối tác hay chi tiết nội bộ.
- Không đưa số điện thoại, ngày sinh, địa chỉ nhà lên trang hay repo.
- `/cv` hiện đúng những gì có trên FlowCV: chữ, thứ tự, font, màu (`shared/utils/flowsheet.ts`). Không dịch, không thêm bớt. Ba thứ duy nhất bị giữ lại là số điện thoại, ngày sinh và địa chỉ.

## Ảnh xem trước khi gửi link
- `/og/<trang>.png` do server vẽ (`server/utils/ogImage.ts`), dùng lại hình đảo. Trang mới thì khai báo trong `server/routes/og/[...path].get.ts`; bài viết và dự án lấy từ database nên tự có.
- Khi lên mạng phải đặt `NUXT_PUBLIC_SITE_URL`, nếu không link ảnh có thể sai địa chỉ.

## Có gì mới
- Version theo semver, đang ở `0.x` vì chưa ra mắt: PR có tính năng mới tăng số giữa (`0.10.0` lên `0.11.0`), PR chỉ sửa lỗi hay chỉnh nhỏ tăng số cuối (`0.10.1`). `1.0.0` là ngày trang chạy trên tên miền thật.
- Một số version, ba nơi: `releases.ts`, `package.json` (test báo nếu lệch), và git tag. Merge vào `main` mà CI xanh thì GitHub Actions tự tạo tag `vX.Y.Z` và trang Release từ nội dung đó.
- Câu chữ trên trang: rõ và gọn, không dùng từ suồng sã. Gọi là "minh họa tương tác", "bài tương tác".
- Mỗi PR thêm một mục ở đầu `shared/utils/releases.ts`, viết cho người xem trang, không dùng từ của commit. Chia vào `added` (Mới), `better` (Cải thiện), `fixed` (Sửa lỗi), và chọn `island` là đảo thay đổi nhiều nhất. Trang web và README cùng đọc từ đây.
- `SOON` chỉ ghi việc đã chốt, xong thì xóa khỏi danh sách.
- Nút nằm ở góc trái dưới trên mọi màn hình: từ 1440px có chữ, hẹp hơn chỉ còn icon (mở chữ vài giây ở lượt ghé đầu), dưới 1280px thì ẩn khi cuộn xuống để không che nội dung. Báo bản mới bằng thanh nhỏ, không chặn màn hình, không tự tải lại khi khách đang xem.

## Academy (`/learn`)
- Thêm chủ đề mới (React, CSS...): viết một file trong `server/learn/tracks/`, thêm một dòng ở `server/learn/index.ts`. Trang, mục lục và trang chủ của Academy tự có. Cần nguồn mới thì thêm ở `sources.ts`.
- Thêm bài so sánh: một file trong `server/learn/compares/`, thêm một dòng ở `index.ts`.
- Thêm bài tương tác: một file trong `server/learn/lessons/`, thêm một dòng ở `index.ts`. Bài tự có trang `/learn/<chủ đề>/<bài>` và nút mở ở chương tương ứng.
- Bộ dùng chung cho hình: `LearnFigure` (khung), `LearnSlider` (thanh kéo), `LearnPick` (chọn một trong vài cái), `LearnButton`, `LearnCodeLines` (code có dòng sáng), `LearnSignalMap` (sơ đồ tín hiệu, tự xếp dọc trên điện thoại), `LearnSeaStrip` (thuyền), `useSignals` (đếm số lần chạy thật). Số trên hình phải đo từ code đang chạy, không ghi sẵn.
- Thêm minh họa tương tác: một component trong `app/components/learn/`, đặt tên cho nó ở `app/utils/learnDemos.ts`, rồi điền tên đó vào `demos` của chương (hoặc `demo` của bài tương tác, bài so sánh). Chương nào cũng phải có ít nhất một hình, test sẽ báo nếu thiếu. Mỗi phần chỉ giải thích một ý và phải chạy đúng như lời nói, có test đi kèm.
- Mỗi câu khẳng định phải có trong tài liệu chính thức ở `sources`; sửa nội dung thì đọc lại nguồn và đổi `checkedOn`.
- Chỉ lấy thứ tự chủ đề từ lộ trình của F8 và ghi rõ nguồn trên trang. Không chép lời của khóa học.
- `nexora` chỉ điền khi trang này thật sự dùng, và trỏ tới file có trên nhánh `main`.

## Nexora chạy thế nào (`/how-it-works`)
- Các chặng trong `RequestTrace.vue` phải khớp code của API đó; đổi thời gian nhớ đệm thì sửa cả ở đây. Số mili giây đo thật, không ghi sẵn.

## Components
- Base: **shadcn-vue** primitive (chưa cài — sẽ cài ở `feat/portfolio-ui`).
- Icons: Lucide qua `@nuxt/icon`.

## Rule vàng
- Không loè loẹt. Ngoài trang chủ, mỗi trang chỉ một accent.
- Nền sáng và nền tối đều phải được xem trước khi gộp.
- Mọi edit UI: chạy `impeccable context` đầu session, đọc `reference/craft-floor.md` trước khi edit.
