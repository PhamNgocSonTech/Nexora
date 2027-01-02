<script setup lang="ts">
import { NuxtLink } from '#components'

type LatestPost = { id: string; slug: string; title: string; excerpt: string | null; readingTime: number | null; publishedAt: string | null }

const sky = useSky()
const { season } = useSeason()
const { festive } = useAppearance()
const harbor = useHarbor()
const { data: world } = await useFetch<World>('/api/world')
const { data: eras } = await useFetch<Era[]>('/api/timeline')
const { data: sensor } = await useFetch<{ weather: Weather | null }>('/api/weather')
const { data: blog } = await useFetch<{ items: LatestPost[] }>('/api/blog')
const step = ref(Math.max(0, (eras.value?.length ?? 1) - 1))

const present = computed(() => step.value >= (eras.value?.findIndex((e) => e.slug === 'nexora') ?? 0))

const islands = useTemplateRef<{ visit: (key: IslandKey) => void; shores: Shore[]; waters: HTMLElement | null }>('islands')
const painted = ref(false)
const departing = ref(false)

const route = useRoute()
// `?weather=rain` previews another sky.
const weather = computed<Weather | null>(() => {
  const forced = route.query.weather
  const now = sensor.value?.weather ?? null
  return typeof forced === 'string' && forced in WEATHER_TEXT
    ? { temperature: now?.temperature ?? 27, windy: false, kind: forced as Weather['kind'] }
    : now
})
const latest = computed(() => blog.value?.items.slice(0, 3) ?? [])
const fmt = (iso: string | null) => (iso ? new Date(iso).toLocaleDateString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' }) : '')

useHead({
  title: 'Nexora — Sơn',
  meta: [
    {
      name: 'description',
      content: 'Quần đảo sản phẩm cá nhân của Sơn: portfolio, blog, app Windows cho tai nghe Sony.',
    },
  ],
})
</script>

<template>
  <div class="overflow-x-clip">
    <div class="sea home-sea under-bar relative overflow-hidden" :class="{ 'live-water': painted }" :data-sky="sky">
      <div v-if="!painted" class="waves" aria-hidden="true" />
      <ClientOnly><LazyHomeWater :shores="islands?.shores" :world="islands?.waters" :boats="harbor.boats" :mood="`${sky} ${festive ? season?.key : ''}`" @painted="painted = $event" /></ClientOnly>
      <HomeSkyWeather v-if="weather" :kind="weather.kind" />
      <LazySeasonSky v-if="season && festive" :season="season.key" />
      <section
        class="container-page relative grid items-center gap-10 py-12 lg:min-h-[calc(100svh-3.5rem)] lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:gap-4 lg:py-6"
      >
        <div class="relative z-[12] transition-opacity duration-300" :class="{ 'opacity-0': departing }">
          <h1 class="text-5xl font-semibold leading-[1.08] tracking-display text-slate-50 xl:text-6xl">
            Nexora là quần đảo tôi tự tay dựng.
          </h1>
          <p class="mt-6 max-w-[44ch] text-lg leading-relaxed text-slate-300">
            Tôi là Sơn, lập trình viên full-stack. Mỗi đảo ở đây là một sản phẩm. Đảo có cầu tàu thì ghé
            được, đảo còn giàn giáo thì tôi đang xây.
          </p>
          <div class="mt-9 flex flex-wrap items-center gap-x-6 gap-y-4">
            <NuxtLink
              to="/portfolio"
              class="inline-flex items-center gap-2 rounded-lg bg-accent px-5 py-3 text-sm font-medium text-ink transition-colors hover:bg-accent-hover"
            >
              Xem portfolio
              <Icon name="lucide:arrow-right" class="h-4 w-4" />
            </NuxtLink>
            <NuxtLink to="/cv" class="inline-flex items-center gap-2 py-3 text-sm text-slate-300 transition-colors hover:text-slate-50">
              <Icon name="lucide:file-text" class="h-4 w-4" />
              Xem CV
            </NuxtLink>
            <a
              href="https://github.com/PhamNgocSonTech/Nexora"
              target="_blank"
              rel="noopener"
              class="inline-flex items-center gap-2 py-3 text-sm text-slate-300 transition-colors hover:text-slate-50"
            >
              <Icon name="lucide:github" class="h-4 w-4" />
              Mã nguồn
            </a>
          </div>
          <HomeHelm :harbor="harbor" :away="!present" class="mt-8" @dock="islands?.visit($event)" />
        </div>

        <HomeArchipelago ref="islands" :world="world" :harbor="harbor" :eras="eras" :step="step" :season="festive ? season : null" class="z-10 lg:max-w-[calc((100svh-13rem)*1.034)] min-[1440px]:w-[111%]" @depart="departing = true" />
        <div id="letter" class="pointer-events-none absolute inset-x-5 bottom-52 z-30 flex justify-center lg:bottom-36 lg:left-[42%] lg:right-8" />
        <HomeTimeMachine v-if="eras && eras.length > 1" v-model="step" :eras="eras" :weather="weather" class="relative z-20 transition-opacity duration-300 lg:col-span-2" :class="{ 'opacity-0': departing }" />
      </section>
    </div>

    <section class="container-page pt-16">
      <h2 class="text-3xl font-semibold tracking-display text-slate-50">Trên mỗi đảo có gì</h2>
      <ul class="mt-8 divide-y divide-slate-800/80 border-y border-slate-800/80">
        <li v-for="i in [CORE, ...ISLANDS]" :key="i.key">
          <component
            :is="i.to ? NuxtLink : 'div'"
            :to="i.to"
            class="group grid grid-cols-[1fr_auto] items-baseline gap-x-6 gap-y-1 py-5 sm:grid-cols-[12rem_1fr_auto]"
            :style="{ '--c': i.color }"
          >
            <span
              class="text-xl font-semibold tracking-tight transition-colors"
              :class="i.to ? 'text-slate-50 group-hover:text-tint' : 'text-slate-400'"
            >
              {{ i.name }}
            </span>
            <span class="order-last col-span-2 text-slate-400 sm:order-none sm:col-span-1">{{ i.tagline }}</span>
            <span class="text-sm" :class="i.to ? 'text-tint' : 'text-slate-400'">
              {{ STATE_LABEL[i.state] }}
            </span>
          </component>
        </li>
      </ul>
    </section>

    <section class="container-page pt-28">
      <h2 class="max-w-[20ch] text-3xl font-semibold tracking-display text-slate-50 sm:text-4xl">
        Chung một nhà, mỗi đứa một nét chữ.
      </h2>
      <p class="mt-4 max-w-[60ch] text-lg leading-relaxed text-slate-400">
        Chữ N ẩn dấu vô cực là Nexora. Sản phẩm nào cũng mang nó, rồi tự ký tên mình bên cạnh.
      </p>
      <HomeFamily class="mt-10" />
    </section>

    <section class="container-page grid items-center gap-10 pt-32 lg:grid-cols-[5fr_7fr] lg:gap-16">
      <div>
        <h2 class="text-3xl font-semibold tracking-display text-slate-50 sm:text-4xl">
          Tai nghe còn bao nhiêu pin, liếc là biết.
        </h2>
        <p class="mt-5 max-w-[52ch] text-lg leading-relaxed text-slate-300">
          Tôi đeo LinkBuds S hằng ngày, nhưng Sony không làm app cho Windows. Không biết pin từng bên, kết nối
          xong cũng chẳng có gì báo. Nên tôi tự viết Buddio bằng Rust và Tauri.
        </p>
        <p class="mt-4 max-w-[52ch] text-lg leading-relaxed text-slate-300">
          App nằm ở khay hệ thống, đóng cửa sổ thì chỉ còn khoảng 28 MB bộ nhớ.
        </p>
        <div class="mt-7 flex flex-wrap gap-x-7 gap-y-3">
          <NuxtLink
            to="/portfolio/buddio"
            class="inline-flex items-center gap-2 py-2 font-medium text-rose-300 transition-colors hover:text-rose-200"
          >
            Xem Buddio
            <Icon name="lucide:arrow-right" class="h-4 w-4" />
          </NuxtLink>
          <a
            href="https://github.com/PhamNgocSonTech/mdr-companion"
            target="_blank"
            rel="noopener"
            class="inline-flex items-center gap-2 py-2 text-slate-300 transition-colors hover:text-slate-50"
          >
            <Icon name="lucide:github" class="h-4 w-4" />
            Mã nguồn Buddio
          </a>
        </div>
      </div>
      <HomeBuddioDemo />
    </section>

    <section class="container-page pt-32">
      <h2 class="max-w-[22ch] text-3xl font-semibold tracking-display text-slate-50 sm:text-4xl">
        Dưới mặt nước là một codebase duy nhất.
      </h2>
      <p class="mt-4 max-w-[60ch] text-lg leading-relaxed text-slate-400">
        Các đảo web đều đứng trên bốn lớp này. Riêng Buddio là app Windows nên có repo riêng.
      </p>
      <HomeStackLayers class="mt-10" />
      <NuxtLink to="/how-it-works" class="mt-8 inline-flex items-center gap-2 py-2 font-medium text-accent-hi transition-colors hover:text-slate-50">
        Xem một request đi qua những đâu
        <Icon name="lucide:arrow-right" class="h-4 w-4" />
      </NuxtLink>
    </section>

    <section v-if="latest.length" class="container-page pt-32">
      <div class="flex flex-wrap items-baseline justify-between gap-4">
        <h2 class="text-3xl font-semibold tracking-display text-slate-50 sm:text-4xl">Mới viết gần đây</h2>
        <NuxtLink to="/blog" class="inline-flex items-center gap-2 py-2 font-medium text-sky-300 hover:text-sky-200">
          Tất cả bài viết
          <Icon name="lucide:arrow-right" class="h-4 w-4" />
        </NuxtLink>
      </div>
      <ul class="mt-8 grid gap-x-12 gap-y-10 md:grid-cols-2">
        <li v-for="post in latest" :key="post.id">
          <NuxtLink :to="`/blog/${post.slug}`" class="group block">
            <h3 class="text-2xl font-semibold tracking-tight text-slate-50 transition-colors group-hover:text-sky-300">
              {{ post.title }}
            </h3>
            <p class="mt-3 max-w-[55ch] leading-relaxed text-slate-400">{{ post.excerpt }}</p>
            <p class="mt-4 text-sm text-slate-400">{{ fmt(post.publishedAt) }}, đọc {{ post.readingTime }} phút</p>
          </NuxtLink>
        </li>
      </ul>
    </section>
  </div>
</template>

<style scoped>
.sea {
  background: radial-gradient(64rem 46rem at 70% 46%, var(--near), var(--far) 78%);
}
.sea::before {
  content: '';
  position: absolute;
  inset: 0;
  z-index: 1;
  background: linear-gradient(90deg, var(--far) 34%, transparent 56%);
  pointer-events: none;
}
@media (max-width: 1023px) {
  .sea::before {
    background: linear-gradient(var(--far) 34%, transparent 52%);
  }
}
.sea::after {
  content: '';
  position: absolute;
  inset: auto 0 0;
  z-index: 2;
  height: 9rem;
  background: linear-gradient(transparent, rgb(var(--slate-950)));
  pointer-events: none;
}
</style>
