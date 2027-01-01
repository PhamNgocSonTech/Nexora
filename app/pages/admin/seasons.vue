<script setup lang="ts">
// Shows the site on any occasion, in either theme, at any hour. For whoever builds it, never for
// visitors: until there is a login, the real site answers 404 here.
definePageMeta({ layout: false, middleware: () => (useRuntimeConfig().public.preview ? true : abortNavigation(createError({ statusCode: 404 }))) })
useSeoMeta({ title: 'Xem trước theo dịp — Nexora', robots: 'noindex' })

const pages = { '/': 'Trang chủ', '/blog': 'Blog', '/learn': 'Academy', '/portfolio': 'Portfolio', '/cv': 'CV' }
const pick = reactive({ season: 'tet' as SeasonKey | 'none', theme: 'dark' as Theme, sky: 'night' as Sky, page: '/', phone: false })

const now = useState('season-now', () => Date.now())
const day = (d: string) => d.split('-').reverse().join('/')
const when = computed(() => {
  if (pick.season === 'none') return 'Giao diện ngày thường.'
  const next = nextDays(seasonInfo(pick.season), now.value)
  return next ? `Hiện từ ${day(next.days[0])} đến hết ${day(next.days[1])}.` : 'Chưa bật: chờ lịch chính thức.'
})
const src = computed(() => `${pick.page}?${new URLSearchParams({ season: pick.season, theme: pick.theme, sky: pick.sky })}`)

const GROUPS = [
  { key: 'season', name: 'Dịp lễ', options: [...SEASONS.filter((s) => s.kind === 'holiday').map((s) => [s.key, s.name]), ['none', 'Ngày thường']] },
  { key: 'season', name: 'Thể thao', options: SEASONS.filter((s) => s.kind === 'sport').map((s) => [s.key, s.name]) },
  { key: 'theme', name: 'Nền', options: [['dark', 'Tối'], ['light', 'Sáng']] },
  { key: 'sky', name: 'Giờ', options: [['day', 'Ngày'], ['dusk', 'Hoàng hôn'], ['night', 'Đêm']] },
  { key: 'page', name: 'Trang', options: Object.entries(pages) },
  { key: 'phone', name: 'Màn hình', options: [[false, 'Máy tính'], [true, 'Điện thoại']] },
] as { key: keyof typeof pick; name: string; options: [string | boolean, string][] }[]
</script>

<template>
  <div class="flex h-dvh flex-col bg-slate-950 text-slate-200">
    <form class="flex flex-wrap items-center gap-x-6 gap-y-1 border-b border-slate-800 px-4 py-2 text-sm" aria-label="Xem trước giao diện" @submit.prevent>
      <h1 class="sr-only">Xem trước giao diện theo dịp</h1>
      <fieldset v-for="g in GROUPS" :key="g.name" class="flex items-center gap-1">
        <legend class="float-left mr-2 text-slate-400">{{ g.name }}</legend>
        <label v-for="[value, text] in g.options" :key="String(value)">
          <input v-model="pick[g.key]" type="radio" :name="g.key" :value="value" class="peer sr-only" />
          <span class="flex min-h-10 cursor-pointer items-center rounded-lg px-3 hover:bg-slate-800 peer-checked:bg-accent peer-checked:font-medium peer-checked:text-ink peer-focus-visible:outline peer-focus-visible:outline-2">{{ text }}</span>
        </label>
      </fieldset>
      <p class="text-slate-400" role="status">{{ when }}</p>
    </form>
    <div class="grid min-h-0 flex-1 place-items-center bg-slate-900">
      <iframe :key="String(pick.phone)" :src="src" title="Trang xem trước" class="border-0" :class="pick.phone ? 'h-[min(48rem,96%)] w-[390px] rounded-3xl' : 'h-full w-full'" />
    </div>
  </div>
</template>
