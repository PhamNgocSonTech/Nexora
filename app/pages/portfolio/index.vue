<script setup lang="ts">
definePageMeta({ viewTransition: { enabled: true } })

const route = useRoute()
const sky = useSky()
const { data, error, refresh } = await useFetch<{ items: PortfolioItem[] }>('/api/portfolio')
const { data: cv } = await useFetch<Cv>('/api/cv')
const { data: blog } = await useFetch<{ items: { slug: string; title: string }[] }>('/api/blog')

const items = computed(() => data.value?.items ?? [])
const filter = computed(() => toFilter(route.query.loai))
const shown = computed(() => filterItems(items.value, filter.value))

useHead({
  title: 'Portfolio — Nexora',
  meta: [
    {
      name: 'description',
      content: 'Phạm Ngọc Sơn, lập trình viên full-stack quen tay nhất với Vue. Dự án, kỹ năng và cách liên hệ.',
    },
  ],
})
</script>

<template>
  <div>
    <PortfolioGallery :items="items" :posts="blog?.items" :data-sky="sky">
      <div class="container-page pt-8 sm:pt-10">
        <h1 class="text-4xl font-semibold leading-[1.1] tracking-display text-slate-50 sm:text-5xl">
          Tôi là Sơn, tôi làm web.
        </h1>
        <p class="mt-3 max-w-[58ch] leading-relaxed text-slate-100 sm:text-lg">
          Lập trình viên full-stack, quen tay nhất với Vue. Đi theo sợi dây vàng: bên trái là bản tôi làm trước
          đây, bên phải là bản bây giờ.
        </p>
        <div class="mt-3 flex flex-wrap items-center gap-x-6">
          <NuxtLink to="/cv" class="inline-flex items-center gap-2 py-2.5 text-sm font-medium text-slate-50 underline decoration-accent underline-offset-[6px] transition-colors hover:text-accent-hi">Xem CV</NuxtLink>
          <a href="#du-an" class="inline-flex items-center gap-2 py-2.5 text-sm font-medium text-slate-50 underline decoration-accent underline-offset-[6px] transition-colors hover:text-accent-hi">
            Xem dạng danh sách
          </a>
          <a :href="`mailto:${PERSON.email}`" class="inline-flex items-center gap-2 py-2.5 text-sm font-medium text-slate-50 underline decoration-accent underline-offset-[6px] transition-colors hover:text-accent-hi">
            Viết cho tôi
          </a>
        </div>
      </div>
    </PortfolioGallery>

    <section class="container-page grid gap-x-16 gap-y-8 pt-20 lg:grid-cols-[5fr_7fr] lg:items-end">
      <div>
        <h2 class="max-w-[16ch] text-3xl font-semibold tracking-display text-slate-50 sm:text-5xl">
          Tôi đang tìm việc frontend.
        </h2>
        <div class="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3">
          <NuxtLink
            to="/cv"
            class="inline-flex items-center gap-2 rounded-lg bg-accent px-5 py-3 text-sm font-medium text-ink transition-colors hover:bg-accent-hover"
          >
            <Icon name="lucide:file-text" class="h-4 w-4" />
            Xem CV
          </NuxtLink>
          <a :href="`mailto:${PERSON.email}`" class="inline-flex items-center gap-2 py-3 text-sm text-slate-200 transition-colors hover:text-slate-50">
            <Icon name="lucide:mail" class="h-4 w-4" />
            Viết cho tôi
          </a>
        </div>
      </div>
      <dl class="divide-y divide-slate-800/80 border-y border-slate-800/80">
        <div class="grid grid-cols-[7rem_1fr] gap-x-4 py-3.5">
          <dt class="text-slate-400">Vị trí</dt>
          <dd class="font-medium text-slate-100">{{ cv?.title ?? PERSON.title }}</dd>
        </div>
        <div v-for="l in LOOKING_FOR" :key="l.label" class="grid grid-cols-[7rem_1fr] gap-x-4 py-3.5">
          <dt class="text-slate-400">{{ l.label }}</dt>
          <dd class="font-medium text-slate-100">{{ l.value }}</dd>
        </div>
      </dl>
    </section>

    <section id="kinh-nghiem" class="container-page scroll-mt-14 pt-28">
      <h2 class="text-3xl font-semibold tracking-display text-slate-50 sm:text-4xl">Đường đã đi</h2>
      <p class="mt-3 max-w-[58ch] text-lg leading-relaxed text-slate-400">
        Việc đang làm ở Long Vân, hai lần thực tập trước đó, và những dự án cá nhân tôi làm bên cạnh.
      </p>
      <PortfolioJourney :stints="cv?.stints ?? STINTS" class="mt-10" />
    </section>

    <div v-if="error" class="container-page py-10">
      <p class="text-lg text-slate-200">Chưa tải được danh sách dự án.</p>
      <button
        type="button"
        class="mt-4 rounded-lg border border-slate-700 px-4 py-2.5 text-sm text-slate-100 transition-colors hover:border-slate-500"
        @click="refresh()"
      >
        Thử lại
      </button>
    </div>

    <section v-else id="du-an" class="container-page scroll-mt-14 pt-24">
      <div class="flex flex-wrap items-end justify-between gap-6">
        <h2 class="text-3xl font-semibold tracking-display text-slate-50 sm:text-4xl">Tất cả dự án</h2>
        <nav aria-label="Lọc dự án" class="flex flex-wrap gap-1 rounded-xl bg-slate-900 p-1">
          <NuxtLink
            v-for="f in FILTERS"
            :key="f.value"
            :to="{ path: '/portfolio', query: f.value === 'all' ? {} : { loai: f.value }, hash: '#du-an' }"
            replace
            :aria-current="filter === f.value ? 'true' : undefined"
            class="rounded-lg px-3 py-2 text-sm sm:px-3.5 font-medium transition-colors"
            :class="filter === f.value ? 'bg-accent text-ink' : 'text-slate-300 hover:text-slate-50'"
          >
            {{ f.label }}
            <span class="tabular ml-1 opacity-75">{{ filterItems(items, f.value).length }}</span>
          </NuxtLink>
        </nav>
      </div>
      <ul class="mt-8 divide-y divide-slate-800/80 border-y border-slate-800/80">
        <li v-for="item in shown" :key="item.id">
          <PortfolioRow :item="item" />
        </li>
      </ul>
    </section>

    <section class="container-page grid items-center gap-10 pt-32 md:grid-cols-[4fr_7fr] md:gap-16">
      <img
        src="/img/author/son.webp"
        alt="Phạm Ngọc Sơn"
        width="720"
        height="840"
        loading="lazy"
        class="aspect-square w-40 rounded-[1.75rem] object-cover object-[50%_30%] md:aspect-[6/7] md:w-full"
      />
      <div>
        <h2 class="max-w-[18ch] text-3xl font-semibold tracking-display text-slate-50 sm:text-4xl">
          Giao diện gọn, code dễ đọc.
        </h2>
        <p class="mt-5 max-w-[54ch] text-lg leading-relaxed text-slate-300">
          Tôi thích giao diện gọn, dễ dùng, và code mà người khác mở ra vẫn hiểu. Trang này là những gì tôi đã
          làm, từ những trang HTML và CSS thuần tới app đang dùng mỗi ngày.
        </p>
        <a
          href="https://github.com/PhamNgocSonTech"
          target="_blank"
          rel="noopener"
          class="mt-6 inline-flex items-center gap-2 py-3 text-sm text-slate-200 transition-colors hover:text-slate-50"
        >
          <Icon name="lucide:github" class="h-4 w-4" />
          GitHub
        </a>
      </div>
    </section>

    <section class="container-page pt-32">
      <h2 class="text-3xl font-semibold tracking-display text-slate-50 sm:text-4xl">Tôi dùng gì để làm</h2>
      <dl class="mt-8 divide-y divide-slate-800/80 border-y border-slate-800/80">
        <div v-for="s in cv?.skills ?? SKILLS" :key="s.name.en" class="grid gap-x-8 gap-y-2 py-6 md:grid-cols-[10rem_1fr_1fr]">
          <dt class="text-lg font-semibold text-accent-hi">{{ s.name.vi }}</dt>
          <dd class="leading-relaxed text-slate-100">{{ s.items }}</dd>
          <dd class="leading-relaxed text-slate-400">{{ s.proof }}</dd>
        </div>
      </dl>
    </section>

    <section class="container-page pt-32">
      <div class="contact dark-scene rounded-[1.75rem] px-6 py-14 sm:px-12 sm:py-20">
        <h2 class="max-w-[18ch] text-3xl font-semibold tracking-display text-slate-50 sm:text-5xl">
          Có việc phù hợp? Viết cho tôi nhé.
        </h2>
        <p class="mt-5 max-w-[50ch] text-lg leading-relaxed text-amber-50/90">
          Tôi đang tìm việc, và cũng thích nói chuyện về mấy thứ đang làm ở đây.
        </p>
        <a
          :href="`mailto:${PERSON.email}`"
          class="mt-8 inline-block break-all text-xl font-medium text-accent-hi underline decoration-accent/50 underline-offset-[6px] transition-colors hover:decoration-accent-hi sm:text-2xl"
        >
          {{ PERSON.email }}
        </a>
        <NuxtLink to="/cv" class="mt-6 flex w-fit items-center gap-2 py-2 text-amber-50 underline-offset-4 hover:underline">
          <Icon name="lucide:file-text" class="h-4 w-4" />
          Xem CV
        </NuxtLink>
      </div>
    </section>
  </div>
</template>

<style scoped>
.contact {
  background:
    radial-gradient(circle at 100% 120%, #7a4a10 0 22%, transparent 22.2%),
    radial-gradient(circle at 100% 120%, #573410 0 38%, transparent 38.2%),
    radial-gradient(circle at 100% 120%, #3d2610 0 56%, transparent 56.2%),
    #27190d;
}
</style>
