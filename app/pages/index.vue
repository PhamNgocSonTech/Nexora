<script setup lang="ts">
useHead({
  title: 'Nexora — Sơn',
  meta: [
    {
      name: 'description',
      content: 'Hệ sinh thái sản phẩm cá nhân — full-stack, self-hosted.',
    },
  ],
})
</script>

<template>
  <div class="container-page min-h-[calc(100vh-14rem)] flex flex-col justify-center py-20">
    <h1
      class="text-5xl sm:text-7xl font-semibold tracking-display text-slate-50 leading-[1.05]"
    >
      Sơn builds
      <span class="text-accent">on his own stack</span>
      — portfolio, blog, tools, hết thảy một codebase.
    </h1>
    <p class="mt-8 text-lg leading-relaxed text-slate-400 max-w-[55ch]">
      Chạy thật trên VPS mình tự dựng. Không Vercel, không Supabase, không BaaS — code,
      Docker, Nginx, CI/CD đều tay làm.
    </p>

    <div class="mt-12 flex items-center gap-6">
      <NuxtLink
        to="/portfolio"
        class="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-accent text-slate-950 font-medium text-sm hover:bg-accent-hi transition-colors"
      >
        Xem portfolio
        <Icon name="lucide:arrow-right" class="h-4 w-4" />
      </NuxtLink>
      <a
        href="https://github.com/PhamNgocSonTech/Nexora"
        target="_blank"
        rel="noopener"
        class="text-sm text-slate-400 hover:text-slate-100 transition-colors"
      >
        source code →
      </a>
    </div>
  </div>
</template>
