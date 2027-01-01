<script setup lang="ts">
const REPO = 'https://github.com/PhamNgocSonTech/Nexora/blob/main/'

const route = useRoute()
const { data, error, refresh } = await useFetch(`/api/learn/${route.params.track as string}`)
if (error.value?.statusCode === 404) throw createError({ statusCode: 404, statusMessage: 'Chưa có chủ đề này', fatal: true })

const stages = computed(() => data.value?.stages ?? [])
const total = computed(() => stages.value.reduce((n, s) => n + s.chapters.length, 0))
const checked = computed(() => data.value?.checkedOn.split('-').reverse().join('/'))
// A link to a chapter arrives with that chapter open.
const isOpen = (id: string) => route.hash === `#${id}`

const lessonOf = (chapter: string) => data.value?.lessons.find((l) => l.chapter === chapter)

const list = useTemplateRef('list')
const allOpen = ref(false)
const toggleAll = () => {
  allOpen.value = !allOpen.value
  for (const d of list.value?.querySelectorAll('details') ?? []) d.open = allOpen.value
}

// The server never sees the hash.
onMounted(() => {
  if (!route.hash) return
  const chapter = document.getElementById(route.hash.slice(1))
  if (chapter instanceof HTMLDetailsElement) {
    chapter.open = true
    chapter.scrollIntoView()
  }
})

useSeoMeta({
  title: () => `Lộ trình ${data.value?.name ?? 'học'} — Nexora`,
  description: () => `Lộ trình học ${data.value?.name} bằng tiếng Việt: ${stages.value.length} chặng, ${total.value} chương, mỗi chương có code mẫu và dẫn về tài liệu chính thức.`,
})
</script>

<template>
  <div class="container-page pb-10 pt-16 sm:pt-20">
    <NuxtLink to="/learn" class="mb-8 inline-flex items-center gap-2 py-1 text-sm text-slate-300 transition-colors hover:text-accent-hi">
      <Icon name="lucide:arrow-left" class="h-4 w-4" /> Mọi chủ đề
    </NuxtLink>
    <header>
      <h1 class="max-w-[18ch] text-4xl font-semibold leading-[1.1] tracking-display text-slate-50 sm:text-5xl">
        {{ data?.question ?? 'Lộ trình học' }}
      </h1>
      <p v-if="data" class="mt-5 max-w-[60ch] text-lg leading-relaxed text-slate-300">{{ data.intro }}</p>
      <p v-if="data" class="mt-4 max-w-[65ch] text-sm leading-relaxed text-slate-400">
        Thứ tự chủ đề dựa theo lộ trình Vue/Nuxt của F8. Phần giải thích viết từ tài liệu chính thức ghi ở cuối mỗi chương, đối chiếu ngày {{ checked }}.
      </p>
    </header>

    <div v-if="error" class="mt-14">
      <p class="text-lg text-slate-200">Chưa tải được lộ trình.</p>
      <button type="button" class="mt-4 rounded-lg border border-slate-700 px-4 py-2.5 text-sm text-slate-100 transition-colors hover:border-slate-500" @click="refresh()">
        Thử lại
      </button>
    </div>

    <div v-else class="mt-14 grid gap-x-16 gap-y-10 lg:grid-cols-[15rem_minmax(0,1fr)]">
      <nav aria-label="Các chặng" class="self-start lg:sticky lg:top-24">
        <ol class="space-y-1 text-sm">
          <li v-for="(s, i) in stages" :key="s.id">
            <a :href="`#${s.id}`" class="tabular grid grid-cols-[1.5rem_1fr] rounded-md py-1.5 leading-snug text-slate-300 transition-colors hover:text-accent-hi">
              <span class="text-slate-500">{{ i + 1 }}</span>{{ s.title }}
            </a>
          </li>
        </ol>
        <button type="button" class="mt-4 inline-flex items-center gap-2 py-2 text-sm text-slate-200 underline decoration-accent underline-offset-[6px] transition-colors hover:text-accent-hi" @click="toggleAll">
          {{ allOpen ? 'Đóng tất cả' : `Mở cả ${total} chương` }}
        </button>
      </nav>

      <div ref="list" class="min-w-0 space-y-20">
        <section v-for="(s, i) in stages" :id="s.id" :key="s.id" class="scroll-mt-24">
          <h2 class="text-2xl font-semibold tracking-display text-slate-50 sm:text-3xl">{{ i + 1 }}. {{ s.title }}</h2>
          <p class="mt-2 text-slate-400">{{ s.goal }}</p>

          <div class="mt-6 divide-y divide-slate-800 border-y border-slate-800">
            <details v-for="c in s.chapters" :id="c.id" :key="c.id" :open="isOpen(c.id)" class="group scroll-mt-20">
              <summary class="flex cursor-pointer list-none items-start justify-between gap-6 py-5 [&::-webkit-details-marker]:hidden">
                <span>
                  <span class="block text-lg font-medium text-slate-50 transition-colors group-hover:text-accent-hi">{{ c.title }}</span>
                  <span class="mt-1 block leading-relaxed text-slate-300">{{ c.gist }}</span>
                </span>
                <Icon name="lucide:chevron-down" class="mt-1.5 h-5 w-5 shrink-0 text-slate-400 transition-transform duration-200 group-open:rotate-180 motion-reduce:transition-none" />
              </summary>

              <div class="pb-10">
                <NuxtLink v-if="lessonOf(c.id)" :to="`/learn/${data!.id}/${lessonOf(c.id)!.id}`" class="mb-7 inline-flex items-center gap-2 rounded-lg bg-accent px-5 py-3 text-sm font-medium text-slate-950 transition-colors hover:bg-accent-hi">
                  <Icon name="lucide:mouse-pointer-click" class="h-4 w-4" /> Mở bài tương tác
                </NuxtLink>
                <div class="prose-editorial"><MDCRenderer v-if="c.body" :body="c.body" /></div>
                <component :is="demoOf(d)" v-for="d in c.demos" :key="d" class="mt-8" />

                <p v-if="c.nexora" class="mt-8 max-w-[65ch] leading-relaxed text-slate-300">
                  <strong class="font-semibold text-slate-50">Trong Nexora:</strong> {{ c.nexora.text }}
                  <a :href="REPO + c.nexora.file.split('/').map(encodeURIComponent).join('/')" target="_blank" rel="noopener" class="text-accent-hi underline decoration-slate-600 underline-offset-4 transition-colors hover:decoration-accent-hi">Xem code</a>
                </p>

                <h3 class="mt-8 text-base font-semibold text-slate-50">Đọc bản gốc</h3>
                <LearnSourceList class="mt-2" :sources="c.sources" />
              </div>
            </details>
          </div>
        </section>

        <section v-if="data?.compares.length">
          <h2 class="text-2xl font-semibold tracking-display text-slate-50 sm:text-3xl">So sánh các phiên bản</h2>
          <LearnCompareLinks class="mt-6" :compares="data.compares" />
        </section>

        <p v-if="data?.next ?? data?.after" class="text-lg text-slate-300">
          <template v-if="data?.next">Xong {{ data.name }} thì sang <NuxtLink :to="`/learn/${data.next.id}`" class="font-medium text-slate-50 underline decoration-accent underline-offset-[6px] transition-colors hover:text-accent-hi">{{ data.next.name }}</NuxtLink>.</template>
          <template v-else-if="data?.after">Chưa vững phần nền? Xem lại <NuxtLink :to="`/learn/${data.after.id}`" class="font-medium text-slate-50 underline decoration-accent underline-offset-[6px] transition-colors hover:text-accent-hi">{{ data.after.name }}</NuxtLink>.</template>
        </p>
      </div>
    </div>
  </div>
</template>
