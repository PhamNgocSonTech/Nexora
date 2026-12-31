<script setup lang="ts">
const REPO = 'https://github.com/PhamNgocSonTech/Nexora/blob/main/'

const route = useRoute()
const { data, error, refresh } = await useFetch('/api/learn')

const stages = computed(() => data.value?.stages ?? [])
const total = computed(() => stages.value.reduce((n, s) => n + s.chapters.length, 0))
const checked = computed(() => data.value?.checkedOn.split('-').reverse().join('/'))
// A link to a chapter arrives with that chapter open.
const isOpen = (id: string) => route.hash === `#${id}`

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
  title: 'Lộ trình Vue và Nuxt — Nexora',
  description: 'Lộ trình học Vue và Nuxt bằng tiếng Việt: 8 chặng, 19 chương, mỗi chương có code mẫu và dẫn về tài liệu chính thức.',
})
</script>

<template>
  <div class="container-page pb-10 pt-16 sm:pt-20">
    <header>
      <h1 class="max-w-[18ch] text-4xl font-semibold leading-[1.1] tracking-display text-slate-50 sm:text-5xl">
        Học Vue và Nuxt theo thứ tự nào?
      </h1>
      <p class="mt-5 max-w-[60ch] text-lg leading-relaxed text-slate-300">
        Từ JavaScript tới một trang Nuxt chạy thật. Mỗi chương nói điều cần nhớ nhất, kèm code mẫu và đường dẫn tới tài liệu chính thức để đọc sâu hơn.
      </p>
      <p v-if="data" class="mt-4 max-w-[65ch] text-sm leading-relaxed text-slate-400">
        Thứ tự chủ đề dựa theo lộ trình Vue/Nuxt của F8. Phần giải thích viết từ tài liệu của Vue, Nuxt, MDN, TypeScript và OWASP, đối chiếu ngày {{ checked }}.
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
                <div class="prose-editorial"><MDCRenderer v-if="c.body" :body="c.body" /></div>
                <LearnComputedDemo v-if="c.demo === 'computed'" />
                <LearnHydrationDemo v-if="c.demo === 'hydration'" />

                <p v-if="c.nexora" class="mt-8 max-w-[65ch] leading-relaxed text-slate-300">
                  <strong class="font-semibold text-slate-50">Trong Nexora:</strong> {{ c.nexora.text }}
                  <a :href="REPO + c.nexora.file" target="_blank" rel="noopener" class="text-accent-hi underline decoration-slate-600 underline-offset-4 transition-colors hover:decoration-accent-hi">Xem code</a>
                </p>

                <h3 class="mt-8 text-base font-semibold text-slate-50">Đọc bản gốc</h3>
                <ul class="mt-2 flex flex-wrap gap-x-6">
                  <li v-for="l in c.sources" :key="l.url">
                    <a :href="l.url" target="_blank" rel="noopener" class="inline-block py-1.5 text-sm text-slate-200 underline decoration-slate-600 underline-offset-4 transition-colors hover:text-accent-hi hover:decoration-accent-hi">{{ l.label }}</a>
                  </li>
                </ul>
              </div>
            </details>
          </div>
        </section>
      </div>
    </div>
  </div>
</template>
