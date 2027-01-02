<script setup lang="ts">
definePageMeta({ viewTransition: { enabled: true } })

const route = useRoute()
const { data, error } = await useFetch<PortfolioItem>(`/api/portfolio/${route.params.slug}`)
const { data: list } = await useFetch<{ items: PortfolioItem[] }>('/api/portfolio')

// Going back to the room returns this project to the place it hangs.
const { opened } = useGalleryDoor()
opened.value = String(route.params.slug)

const event = useRequestEvent()
if (event && error.value) setResponseStatus(event, error.value.statusCode ?? 500)

const island = computed(() => (data.value ? islandOf(data.value.slug) : undefined))
const next = computed(() => {
  const items = list.value?.items ?? []
  const at = items.findIndex((i) => i.slug === data.value?.slug)
  return at < 0 || items.length < 2 ? undefined : items[(at + 1) % items.length]
})

useHead({
  title: computed(() => (data.value ? `${data.value.title} — Portfolio Nexora` : 'Không tìm thấy dự án')),
  meta: [{ name: 'description', content: () => data.value?.description ?? '' }],
})
</script>

<template>
  <div class="container-page py-14 sm:py-20">
    <NuxtLink
      to="/portfolio"
      class="inline-flex items-center gap-2 py-2 text-sm text-slate-400 transition-colors hover:text-accent-hi"
    >
      <Icon name="lucide:arrow-left" class="h-4 w-4" />
      Về phòng tranh
    </NuxtLink>

    <div v-if="error" class="mt-10">
      <h1 class="text-4xl font-semibold tracking-display text-slate-50">Không tìm thấy dự án này</h1>
      <p class="mt-4 text-lg text-slate-400">Đường dẫn có thể sai, hoặc dự án chưa được đăng.</p>
    </div>

    <article v-else-if="data">
      <div class="mt-8 grid gap-x-16 gap-y-8 lg:grid-cols-[7fr_5fr] lg:items-end">
        <h1 class="text-5xl font-semibold leading-[1.05] tracking-display text-slate-50 sm:text-7xl">
          {{ data.title }}
        </h1>
        <div>
          <p v-if="data.description" class="max-w-[56ch] text-lg leading-relaxed text-slate-300">
            {{ data.description }}
          </p>
          <div v-if="data.demoUrl || data.repoUrl" class="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
            <a
              v-if="data.demoUrl"
              :href="data.demoUrl"
              target="_blank"
              rel="noopener"
              class="inline-flex items-center gap-2 rounded-lg bg-accent px-5 py-3 text-sm font-medium text-ink transition-colors hover:bg-accent-hover"
            >
              Mở trang demo
              <Icon name="lucide:arrow-up-right" class="h-4 w-4" />
            </a>
            <a
              v-if="data.repoUrl"
              :href="data.repoUrl"
              target="_blank"
              rel="noopener"
              class="inline-flex items-center gap-2 py-3 text-sm text-slate-200 transition-colors hover:text-slate-50"
            >
              <Icon name="lucide:github" class="h-4 w-4" />
              Mã nguồn
            </a>
          </div>
        </div>
      </div>

      <PortfolioBuddioTour v-if="data.slug === PLINTH.slug" class="mt-12" />
      <div v-else-if="island" class="stage painting mt-12" :style="{ '--c': island.color }">
        <HomeIslandArt :island="island" class="mx-auto max-w-[30rem]" />
      </div>
      <img
        v-else-if="data.imageUrl"
        :src="data.imageUrl"
        :alt="`Ảnh chụp màn hình ${data.title}`"
        class="painting mt-12 w-full rounded-2xl"
      />

      <div class="mt-14 grid gap-x-16 gap-y-12 lg:grid-cols-[7fr_5fr]">
        <section v-if="data.highlights.length">
          <h2 class="text-2xl font-semibold tracking-tight text-slate-50">{{ data.slug === PLINTH.slug ? 'Bên trong app' : 'Làm được gì' }}</h2>
          <ul class="mt-5 space-y-4">
            <li v-for="h in data.highlights" :key="h" class="flex gap-3 text-lg leading-relaxed text-slate-300">
              <Icon name="lucide:check" class="mt-1.5 h-5 w-5 flex-none text-accent-hi" />
              {{ h }}
            </li>
          </ul>
        </section>
        <dl class="space-y-6">
          <div v-if="data.techStack?.length">
            <dt class="text-2xl font-semibold tracking-tight text-slate-50">Công nghệ</dt>
            <dd class="mt-4 flex flex-wrap gap-2">
              <span v-for="t in data.techStack" :key="t" class="rounded-md bg-slate-800/80 px-2.5 py-1 text-sm text-slate-200">
                {{ t }}
              </span>
            </dd>
          </div>
          <div v-if="data.year">
            <dt class="text-2xl font-semibold tracking-tight text-slate-50">Bắt đầu</dt>
            <dd class="tabular mt-2 text-lg text-slate-300">{{ data.year }}</dd>
          </div>
        </dl>
      </div>

      <NuxtLink
        v-if="next"
        :to="`/portfolio/${next.slug}`"
        class="group mt-24 flex items-center justify-between gap-6 border-t border-slate-800 pt-8"
      >
        <span>
          <span class="block text-sm text-slate-400">Dự án tiếp theo</span>
          <span class="mt-1 block text-3xl font-semibold tracking-display text-slate-50 transition-colors group-hover:text-accent-hi">
            {{ next.title }}
          </span>
        </span>
        <Icon name="lucide:arrow-right" class="h-7 w-7 flex-none text-slate-400 transition-transform group-hover:translate-x-1" />
      </NuxtLink>
    </article>
  </div>
</template>

<style scoped>
/* The picture that hung on the wall. */
.painting {
  view-transition-name: painting;
}
.stage {
  overflow: hidden;
  border-radius: 1.25rem;
  padding: 1rem 1rem 2rem;
  background:
    radial-gradient(circle at 50% 125%, color-mix(in oklab, var(--c) 40%, #060814) 0 42%, transparent 42.2%),
    radial-gradient(circle at 50% 125%, color-mix(in oklab, var(--c) 27%, #060814) 0 66%, transparent 66.2%),
    color-mix(in oklab, var(--c) 17%, #060814);
}
</style>
