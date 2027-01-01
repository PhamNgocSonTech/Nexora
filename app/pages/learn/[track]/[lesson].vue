<script setup lang="ts">
const route = useRoute()
// The address also fits /api/learn/compare/:id, so say which route this is.
const url = `/api/learn/${route.params.track as string}/${route.params.lesson as string}` as '/api/learn/:track/:lesson'
const { data, error, refresh } = await useFetch(url)
if (error.value?.statusCode === 404) throw createError({ statusCode: 404, statusMessage: 'Chưa có bài này', fatal: true })

const checked = computed(() => data.value?.checkedOn.split('-').reverse().join('/'))

useSeoMeta({
  title: () => `${data.value?.title ?? 'Bài tương tác'} — Nexora`,
  description: () => data.value?.intro,
})
</script>

<template>
  <div class="container-page pb-10 pt-16 sm:pt-20">
    <div v-if="!data">
      <p class="text-lg text-slate-200">Chưa tải được bài này.</p>
      <button type="button" class="mt-4 rounded-lg border border-slate-700 px-4 py-2.5 text-sm text-slate-100 transition-colors hover:border-slate-500" @click="refresh()">Thử lại</button>
    </div>
    <article v-else class="mx-auto max-w-[52rem]">
      <NuxtLink :to="`/learn/${data.track.id}#${data.chapter}`" class="mb-8 inline-flex items-center gap-2 py-1 text-sm text-slate-300 transition-colors hover:text-accent-hi">
        <Icon name="lucide:arrow-left" class="h-4 w-4" /> Lộ trình {{ data.track.name }}
      </NuxtLink>
      <h1 class="text-4xl font-semibold leading-[1.1] tracking-display text-slate-50 sm:text-5xl">{{ data.title }}</h1>
      <p class="mt-5 max-w-[60ch] text-lg leading-relaxed text-slate-300">{{ data.intro }}</p>
      <ol class="mt-8 grid gap-x-10 sm:grid-cols-2">
        <li v-for="(s, i) in data.sections" :key="s.id">
          <a :href="`#${s.id}`" class="tabular grid grid-cols-[1.5rem_1fr] py-1.5 leading-snug text-slate-200 transition-colors hover:text-accent-hi"><span class="text-slate-500">{{ i + 1 }}</span>{{ s.title }}</a>
        </li>
      </ol>

      <section v-for="s in data.sections" :id="s.id" :key="s.id" class="mt-20 scroll-mt-24">
        <h2 class="text-2xl font-semibold tracking-display text-slate-50 sm:text-3xl">{{ s.title }}</h2>
        <div class="prose-editorial mt-5"><MDCRenderer :body="s.body" /></div>
        <component :is="demoOf(s.demo)" v-if="demoOf(s.demo)" class="mt-8" />
        <div v-if="s.after" class="prose-editorial mt-8"><MDCRenderer :body="s.after" /></div>
        <LearnSourceList class="mt-4" :sources="s.sources" />
      </section>

      <section class="mt-24">
        <h2 class="text-2xl font-semibold tracking-display text-slate-50 sm:text-3xl">Nhớ bấy nhiêu là đủ</h2>
        <ul class="mt-6 space-y-3 text-lg leading-relaxed text-slate-200">
          <li v-for="r in data.recap" :key="r" class="grid grid-cols-[1.75rem_1fr]"><Icon name="lucide:check" class="mt-1.5 h-4 w-4 text-accent-hi" />{{ r }}</li>
        </ul>
        <p class="mt-10 text-sm text-slate-400">Viết từ tài liệu chính thức của {{ data.track.name }}, đối chiếu ngày {{ checked }}.</p>
      </section>
    </article>
  </div>
</template>
