<script setup lang="ts">
const route = useRoute()
const { data, error, refresh } = await useFetch(`/api/learn/compare/${route.params.id as string}`)
if (error.value?.statusCode === 404) throw createError({ statusCode: 404, statusMessage: 'Chưa có bài so sánh này', fatal: true })

const KIND = { removed: 'thay bằng', added: 'mới có' }
const checked = computed(() => data.value?.checkedOn.split('-').reverse().join('/'))

useSeoMeta({
  title: () => (data.value ? `${data.value.from} và ${data.value.to} khác nhau thế nào — Nexora` : 'So sánh — Nexora'),
  description: () => data.value?.verdict,
})
</script>

<template>
  <div class="container-page pb-10 pt-16 sm:pt-20">
    <div v-if="!data">
      <p class="text-lg text-slate-200">Chưa tải được bài so sánh.</p>
      <button type="button" class="mt-4 rounded-lg border border-slate-700 px-4 py-2.5 text-sm text-slate-100 transition-colors hover:border-slate-500" @click="refresh()">Thử lại</button>
    </div>
    <template v-else>
      <NuxtLink :to="`/learn/${data.track.id}`" class="mb-8 inline-flex items-center gap-2 py-1 text-sm text-slate-300 transition-colors hover:text-accent-hi">
        <Icon name="lucide:arrow-left" class="h-4 w-4" /> Lộ trình {{ data.track.name }}
      </NuxtLink>
      <h1 class="max-w-[20ch] text-4xl font-semibold leading-[1.1] tracking-display text-slate-50 sm:text-5xl">{{ data.question }}</h1>
      <p class="mt-5 max-w-[62ch] text-lg leading-relaxed text-slate-300">{{ data.intro }}</p>
      <p class="mt-4 max-w-[62ch] text-lg leading-relaxed text-slate-50">{{ data.verdict }}</p>

      <component :is="demoOf(data.demo)" v-if="demoOf(data.demo)" class="mt-12" />

      <section class="mt-20 grid gap-x-16 gap-y-5 lg:grid-cols-[15rem_minmax(0,1fr)]">
        <h2 class="text-2xl font-semibold tracking-display text-slate-50 sm:text-3xl">Giống nhau</h2>
        <ul class="max-w-[68ch] space-y-3 text-lg leading-relaxed text-slate-200">
          <li v-for="s in data.same" :key="s" class="grid grid-cols-[1.75rem_1fr]"><Icon name="lucide:equal" class="mt-1.5 h-4 w-4 text-accent-hi" />{{ s }}</li>
        </ul>
      </section>

      <section class="mt-20">
        <h2 class="text-2xl font-semibold tracking-display text-slate-50 sm:text-3xl">Khác nhau</h2>
        <nav aria-label="Các điểm khác nhau" class="mt-4 flex flex-wrap gap-x-6 gap-y-1">
          <a v-for="c in data.changes" :key="c.id" :href="`#${c.id}`" class="py-1.5 text-sm text-slate-200 underline decoration-slate-600 underline-offset-4 transition-colors hover:text-accent-hi hover:decoration-accent-hi">{{ c.title }}</a>
        </nav>

        <article v-for="c in data.changes" :id="c.id" :key="c.id" class="mt-16 scroll-mt-24">
          <h3 class="text-xl font-semibold text-slate-50 sm:text-2xl">{{ c.title }}</h3>
          <p class="mt-2 max-w-[65ch] text-lg leading-relaxed text-slate-300">{{ c.gist }}</p>
          <div class="mt-6 grid gap-x-8 gap-y-6" :class="c.before && 'lg:grid-cols-2'">
            <div v-if="c.before" class="min-w-0">
              <h4 class="text-sm font-medium text-slate-300">{{ data.from }}</h4>
              <div class="prose-editorial code mt-2"><MDCRenderer :body="c.before" /></div>
            </div>
            <div class="min-w-0">
              <h4 class="text-sm font-medium text-accent-hi">{{ data.to }}<template v-if="c.kind !== 'changed'">: {{ KIND[c.kind] }}</template></h4>
              <div class="prose-editorial code mt-2"><MDCRenderer :body="c.after" /></div>
            </div>
          </div>
          <p v-if="c.note" class="mt-5 max-w-[65ch] leading-relaxed text-slate-300">{{ c.note }}</p>
          <LearnSourceList class="mt-3" :sources="c.sources" />
        </article>
      </section>

      <section class="mt-24 grid gap-x-16 gap-y-6 lg:grid-cols-[15rem_minmax(0,1fr)]">
        <h2 class="text-2xl font-semibold tracking-display text-slate-50 sm:text-3xl">{{ data.steps.title }}</h2>
        <div>
          <ol class="max-w-[68ch] space-y-4 text-lg leading-relaxed text-slate-200">
            <li v-for="(s, i) in data.steps.items" :key="s" class="tabular grid grid-cols-[1.75rem_1fr]"><span class="text-accent-hi">{{ i + 1 }}</span>{{ s }}</li>
          </ol>
          <h3 class="mt-10 text-base font-semibold text-slate-50">Đọc bản gốc</h3>
          <LearnSourceList class="mt-2" :sources="data.sources" />
          <p class="mt-3 text-sm text-slate-400">Đối chiếu với tài liệu ngày {{ checked }}.</p>
        </div>
      </section>

      <section class="mt-24">
        <h2 class="text-2xl font-semibold tracking-display text-slate-50 sm:text-3xl">So sánh khác</h2>
        <LearnCompareLinks class="mt-6" :compares="data.others" />
      </section>
    </template>
  </div>
</template>

<style scoped>
.code :deep(pre) {
  margin-top: 0;
}
</style>
