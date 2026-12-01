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

**Chưa làm (backlog):**
- Auth (nuxt-auth-utils) + trang `/admin` CRUD portfolio
- Blog module
- Projects module
- Deploy VPS + Nginx + GitHub Actions
