<script setup lang="ts">
type PortfolioItem = {
  id: string
  slug: string
  title: string
  description: string | null
  techStack: string[] | null
  order: number | null
}

const { data, pending, error } = await useFetch<{ items: PortfolioItem[] }>('/api/portfolio')

useHead({
  title: 'Portfolio — Nexora',
  meta: [{ name: 'description', content: 'Dự án của Sơn — full-stack, self-hosted, không BaaS.' }],
})
</script>

<template>
  <div class="container-page py-20">
    <header class="max-w-[48rem]">
      <h1 class="text-4xl sm:text-5xl font-semibold tracking-display text-slate-50">
        Dự án tôi đã làm
        <span class="text-accent">.</span>
      </h1>
      <p class="mt-5 text-base leading-relaxed text-slate-400 max-w-[65ch]">
        Full-stack solo, chạy thật trên VPS. Không Vercel, không Supabase — tự host từ Docker, Nginx,
        CI/CD.
      </p>
    </header>

    <section class="mt-16">
      <div v-if="pending" class="text-sm text-slate-500 font-mono">loading…</div>
      <div v-else-if="error" class="text-sm text-rose-400 font-mono">failed to load</div>
      <div
        v-else-if="!data?.items.length"
        class="text-sm text-slate-500 font-mono"
      >
        nothing published yet
      </div>
      <ul v-else class="grid gap-5 sm:grid-cols-2">
        <li v-for="(item, i) in data.items" :key="item.id">
          <PortfolioCard
            :slug="item.slug"
            :title="item.title"
            :description="item.description"
            :tech-stack="item.techStack"
            :index="i"
          />
        </li>
      </ul>
    </section>
  </div>
</template>
