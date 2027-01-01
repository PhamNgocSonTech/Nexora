<script setup lang="ts">
const { data: tracks, error, refresh } = await useFetch('/api/learn')

useSeoMeta({
  title: 'Academy: học lập trình web — Nexora',
  description: 'Lộ trình Vue rồi tới Nuxt bằng tiếng Việt, so sánh Vue 2 với Vue 3, Options API với Composition API, Nuxt 3 với Nuxt 4. Mọi phần đều dẫn về tài liệu chính thức.',
})
</script>

<template>
  <div class="container-page pb-10 pt-16 sm:pt-20">
    <h1 class="max-w-[20ch] text-4xl font-semibold leading-[1.1] tracking-display text-slate-50 sm:text-5xl">Học Vue trước, rồi tới Nuxt</h1>
    <p class="mt-5 max-w-[60ch] text-lg leading-relaxed text-slate-300">
      Mỗi phần có code mẫu và đường dẫn tới tài liệu chính thức. Chương nào cũng có hình để kéo và bấm thử ngay trên trang.
    </p>

    <div v-if="error" class="mt-14">
      <p class="text-lg text-slate-200">Chưa tải được danh sách.</p>
      <button type="button" class="mt-4 rounded-lg border border-slate-700 px-4 py-2.5 text-sm text-slate-100 transition-colors hover:border-slate-500" @click="refresh()">Thử lại</button>
    </div>

    <section v-for="t in tracks ?? []" v-else :key="t.id" class="mt-20 grid gap-x-16 gap-y-8 lg:grid-cols-[18rem_minmax(0,1fr)]">
      <div>
        <h2 class="text-4xl font-semibold tracking-display text-slate-50">{{ t.name }}</h2>
        <p class="mt-4 leading-relaxed text-slate-300">{{ t.intro }}</p>
        <NuxtLink :to="`/learn/${t.id}`" class="mt-6 inline-flex items-center gap-2 rounded-lg bg-accent px-5 py-3 text-sm font-medium text-slate-950 transition-colors hover:bg-accent-hi">
          Học {{ t.name }} <Icon name="lucide:arrow-right" class="h-4 w-4" />
        </NuxtLink>
      </div>
      <div class="min-w-0">
        <h3 class="text-base font-semibold text-slate-50">{{ t.stages.length }} chặng, {{ t.chapters }} chương</h3>
        <ol class="mt-3">
          <li v-for="(s, i) in t.stages" :key="s.id">
            <NuxtLink :to="`/learn/${t.id}#${s.id}`" class="tabular inline-grid grid-cols-[1.75rem_1fr] py-1.5 text-lg text-slate-200 transition-colors hover:text-accent-hi">
              <span class="text-slate-500">{{ i + 1 }}</span>{{ s.title }}
            </NuxtLink>
          </li>
        </ol>
        <template v-if="t.lessons.length">
          <h3 class="mt-9 text-base font-semibold text-slate-50">Bài tương tác</h3>
          <NuxtLink v-for="l in t.lessons" :key="l.id" :to="`/learn/${t.id}/${l.id}`" class="group mt-4 flex items-start justify-between gap-6 rounded-xl bg-slate-900 p-6 transition-colors hover:bg-slate-800">
            <span>
              <span class="block text-xl font-semibold text-slate-50 transition-colors group-hover:text-accent-hi">{{ l.title }}</span>
              <span class="mt-2 block max-w-[60ch] leading-relaxed text-slate-300">{{ l.intro }}</span>
            </span>
            <Icon name="lucide:mouse-pointer-click" class="mt-1 h-6 w-6 shrink-0 text-accent-hi" />
          </NuxtLink>
        </template>
        <template v-if="t.compares.length">
          <h3 class="mt-9 text-base font-semibold text-slate-50">Khác nhau giữa các phiên bản và cách viết</h3>
          <LearnCompareLinks class="mt-4" :compares="t.compares" />
        </template>
      </div>
    </section>
  </div>
</template>
