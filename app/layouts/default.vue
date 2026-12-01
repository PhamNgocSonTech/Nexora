<script setup lang="ts">
const nav = [
  { to: '/', label: 'Home' },
  { to: '/portfolio', label: 'Portfolio' },
  { to: '/blog', label: 'Blog' },
]
</script>

<template>
  <div class="min-h-screen flex flex-col">
    <header class="sticky top-0 z-40 border-b border-slate-900/80 bg-slate-950/70 backdrop-blur">
      <div class="container-page flex h-14 items-center justify-between">
        <NuxtLink
          to="/"
          class="font-mono text-sm font-medium text-slate-100 hover:text-accent-hi transition-colors"
        >
          nexora<span class="text-accent">.</span>
        </NuxtLink>
        <nav class="flex items-center gap-6 text-sm">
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

    <footer class="border-t border-slate-900/80 mt-24">
      <div class="container-page py-8 text-xs text-slate-500 flex items-center justify-between">
        <span class="font-mono">© 2026 Sơn — self-hosted on VPS</span>
        <a
          href="https://github.com/PhamNgocSonTech/Nexora"
          target="_blank"
          rel="noopener"
          class="hover:text-slate-300 transition-colors"
        >
          github
        </a>
      </div>
    </footer>
  </div>
</template>
