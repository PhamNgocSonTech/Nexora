<script setup lang="ts">
const nav = [
  { to: '/portfolio', label: 'Portfolio' },
  { to: '/blog', label: 'Blog' },
  { to: '/learn', label: 'Academy' },
]

const route = useRoute()
const section = computed(() => route.path.split('/')[1] || 'home')
const product = computed(() => productOf(section.value))
</script>

<template>
  <div class="min-h-screen flex flex-col" :data-section="section">
    <header class="print:hidden sticky top-0 z-40 border-b border-slate-900/80 bg-slate-950/70 backdrop-blur">
      <div class="container-page flex h-14 items-center justify-between">
        <NuxtLink to="/" aria-label="Nexora, về trang chủ" class="py-1 text-base text-slate-50 sm:text-lg">
          <BrandLogo :product="product" />
        </NuxtLink>
        <nav class="flex items-center gap-4 text-sm sm:gap-6">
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
      </div>
    </header>

    <main class="flex-1">
      <slot />
    </main>

    <footer class="print:hidden relative mt-28 overflow-hidden bg-[#0d0b2b]">
      <svg
        viewBox="0 0 1200 260"
        preserveAspectRatio="none"
        class="absolute inset-0 h-full w-full"
        aria-hidden="true"
      >
        <path d="M560 260 C720 120 860 150 980 90 S1140 10 1200 30 V260 Z" fill="#15114a" />
        <path d="M760 260 C880 170 960 210 1060 140 S1160 70 1200 90 V260 Z" fill="#20186e" />
        <path d="M980 260 C1050 210 1110 220 1200 150 V260 Z" fill="#33259a" />
      </svg>
      <div class="container-page relative flex flex-col gap-10 py-12 md:flex-row md:items-end md:justify-between">
        <div>
          <BrandLogo class="text-3xl text-slate-50" />
          <p class="mt-5 text-lg text-indigo-100">One Ecosystem. Endless Possibilities.</p>
          <p class="mt-2 text-sm text-indigo-200">© 2026 Sơn</p>
        </div>
        <nav aria-label="Cuối trang" class="flex flex-wrap gap-x-7 gap-y-3 text-sm text-indigo-50">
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
