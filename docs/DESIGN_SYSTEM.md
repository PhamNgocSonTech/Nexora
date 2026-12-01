# Nexora — Design System

Tokens + nguyên tắc UI cho toàn bộ dự án. Mọi branch UI phải tuân.

## Mode
- **Dark-first** (dark mặc định, light optional sau).
- Portfolio surface = `Experience` mode (theo impeccable): artifact lead, interface recedes.
- Admin/CRM = `Operate` mode: precision + restraint.

## Color tokens
- Accent: **Emerald** (Tailwind `emerald-500` làm chính, `emerald-400` highlight, `emerald-600` press).
- Neutral: Tailwind `slate` scale (bg `slate-950`, surface `slate-900`, border `slate-800`, text `slate-100/300/400`).
- Semantic: success = emerald, danger = `rose-500`, warning = `amber-500`.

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

## Components
- Base: **shadcn-vue** primitive (chưa cài — sẽ cài ở `feat/portfolio-ui`).
- Icons: Lucide qua `@nuxt/icon`.

## Rule vàng
- Không loè loẹt. Emerald là accent duy nhất.
- Dark-first, light có cũng phải sang như dark.
- Mọi edit UI: chạy `impeccable context` đầu session, đọc `reference/craft-floor.md` trước khi edit.
