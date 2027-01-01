<script setup lang="ts">
const nav = [
  { to: '/portfolio', label: 'Portfolio' },
  { to: '/blog', label: 'Blog' },
  { to: '/learn', label: 'Academy' },
]

const route = useRoute()
const section = computed(() => route.path.split('/')[1] || 'home')
const product = computed(() => productOf(section.value))

const { season, info, badge, year, now } = useSeason()
const { festive } = useAppearance()
// A page left open changes at midnight too.
useIntervalFn(() => (now.value = Date.now()), 60_000, { immediateCallback: false })
onMounted(() => (now.value = Date.now()))
</script>

<template>
  <div class="min-h-screen flex flex-col" :data-section="section">
    <header class="print:hidden sticky top-0 z-40 border-b border-slate-900/80 bg-slate-950/70 backdrop-blur">
      <div class="container-page flex h-14 items-center gap-1.5 md:gap-3.5">
        <NuxtLink to="/" aria-label="Nexora, về trang chủ" class="py-1 text-base text-slate-50 sm:text-lg">
          <BrandLogo :product="product" />
        </NuxtLink>
        <LazySeasonBadge v-if="season" :season="season" :text="badge" />
        <nav class="ml-auto flex items-center gap-3 text-sm max-[359px]:gap-2 max-[359px]:text-[0.8125rem] sm:gap-6">
          <NuxtLink
            v-for="item in nav"
            :key="item.to"
            :to="item.to"
            class="text-slate-400 hover:text-slate-100 transition-colors"
            active-class="text-slate-100"
          >
            {{ item.label }}
          </NuxtLink>
        </nav>
        <ThemeButton class="-mr-2.5 max-md:hidden" />
      </div>
    </header>

    <main class="flex-1">
      <slot />
    </main>

    <footer class="foot print:hidden relative mt-28 overflow-hidden">
      <svg
        viewBox="0 0 1200 260"
        preserveAspectRatio="none"
        class="absolute inset-0 h-full w-full"
        aria-hidden="true"
      >
        <path d="M560 260 C720 120 860 150 980 90 S1140 10 1200 30 V260 Z" class="wave-1" />
        <path d="M760 260 C880 170 960 210 1060 140 S1160 70 1200 90 V260 Z" class="wave-2" />
        <path d="M980 260 C1050 210 1110 220 1200 150 V260 Z" class="wave-3" />
      </svg>
      <LazySeasonFooter v-if="season && festive" :season="season" />
      <div class="container-page relative flex flex-col gap-10 py-12 md:flex-row md:items-end md:justify-between" :class="{ 'md:min-h-[27.5rem]': season && festive }">
        <div class="md:max-w-[33rem] md:flex-none">
          <BrandLogo class="text-3xl" />
          <p class="mt-5 text-lg">One Ecosystem. Endless Possibilities.</p>
          <div v-if="season" class="mt-6">
            <p class="text-balance text-2xl font-semibold leading-tight tracking-tight lg:text-[2rem]">{{ badge }}</p>
            <p class="soft mt-1.5">{{ info?.wish }}</p>
          </div>
          <p class="soft mt-2 text-sm">© {{ year }} Sơn</p>
          <div class="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2">
            <ThemePicker />
            <SeasonSwitch v-if="season" />
          </div>
        </div>
        <nav aria-label="Cuối trang" class="flex flex-wrap gap-x-7 gap-y-3 text-sm lg:max-w-[29rem] lg:justify-end">
          <NuxtLink to="/portfolio" class="underline-offset-4 hover:underline">Portfolio</NuxtLink>
          <NuxtLink to="/cv" class="underline-offset-4 hover:underline">CV</NuxtLink>
          <NuxtLink to="/blog" class="underline-offset-4 hover:underline">Blog</NuxtLink>
          <NuxtLink to="/learn" class="underline-offset-4 hover:underline">Academy</NuxtLink>
          <NuxtLink to="/how-it-works" class="underline-offset-4 hover:underline">Nexora chạy thế nào</NuxtLink>
          <NuxtLink to="/portfolio/buddio" class="underline-offset-4 hover:underline">Buddio</NuxtLink>
          <button type="button" popovertarget="whats-new" class="underline-offset-4 hover:underline">Có gì mới (v{{ CURRENT.version }})</button>
          <NuxtLink to="/brand" class="underline-offset-4 hover:underline">Thương hiệu</NuxtLink>
          <a
            href="https://github.com/PhamNgocSonTech"
            target="_blank"
            rel="noopener"
            class="underline-offset-4 hover:underline"
          >
            GitHub
          </a>
        </nav>
      </div>
    </footer>
    <WhatsNew />
  </div>
</template>

<style scoped>
.foot {
  background: var(--foot);
  color: var(--foot-text);
}
.soft {
  color: var(--foot-soft);
}
.wave-1 {
  fill: var(--wave-1);
}
.wave-2 {
  fill: var(--wave-2);
}
.wave-3 {
  fill: var(--wave-3);
}
</style>
