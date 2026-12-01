<script setup lang="ts">
type PortfolioItem = {
  id: string
  slug: string
  title: string
  description: string | null
  techStack: string[] | null
  link: string | null
  imageUrl: string | null
}

const route = useRoute()
const { data, error } = await useFetch<PortfolioItem>(`/api/portfolio/${route.params.slug}`)

useHead({
  title: computed(() => (data.value ? `${data.value.title} — Nexora` : 'Not found')),
})
</script>

<template>
  <div class="container-page py-20">
    <NuxtLink
      to="/portfolio"
      class="inline-flex items-center gap-1.5 font-mono text-xs text-slate-500 hover:text-accent-hi transition-colors"
    >
      <Icon name="lucide:arrow-left" class="h-3.5 w-3.5" />
      portfolio
    </NuxtLink>

    <div v-if="error" class="mt-12">
      <p class="font-mono text-xs text-rose-400">404</p>
      <h1 class="mt-3 text-4xl font-semibold tracking-display text-slate-50">
        Không tìm thấy dự án này
      </h1>
      <p class="mt-4 text-slate-400">Có thể slug sai, hoặc dự án chưa publish.</p>
    </div>

    <article v-else-if="data" class="mt-12 max-w-[48rem]">
      <h1 class="text-4xl sm:text-5xl font-semibold tracking-display text-slate-50">
        {{ data.title }}
      </h1>

      <p
        v-if="data.description"
        class="mt-6 text-lg leading-relaxed text-slate-300 max-w-[65ch]"
      >
        {{ data.description }}
      </p>

      <div v-if="data.techStack?.length" class="mt-10">
        <p class="font-mono text-[11px] uppercase tracking-wider text-slate-500 mb-3">stack</p>
        <ul class="flex flex-wrap gap-1.5">
          <li
            v-for="t in data.techStack"
            :key="t"
            class="font-mono text-xs px-2.5 py-1 rounded-md bg-slate-900 border border-slate-800 text-slate-300"
          >
            {{ t }}
          </li>
        </ul>
      </div>

      <a
        v-if="data.link"
        :href="data.link"
        target="_blank"
        rel="noopener"
        class="mt-12 inline-flex items-center gap-2 text-sm font-medium text-accent-hi hover:text-accent transition-colors"
      >
        Xem dự án
        <Icon name="lucide:arrow-up-right" class="h-4 w-4" />
      </a>
    </article>
  </div>
</template>
