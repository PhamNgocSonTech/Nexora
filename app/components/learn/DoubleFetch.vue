<script setup lang="ts">
type Way = 'fetch' | 'useFetch'
const way = ref<Way>('fetch')
const STEPS: Record<Way, { at: string; does: string; asks?: boolean }[]> = {
  fetch: [
    { at: 'Server', does: 'Chạy setup, gọi API lấy bài viết.', asks: true },
    { at: 'Trên đường', does: 'Chỉ gửi HTML. Dữ liệu thì bỏ lại.' },
    { at: 'Trình duyệt', does: 'Chạy lại setup để hydration, và gọi API lần nữa.', asks: true },
  ],
  useFetch: [
    { at: 'Server', does: 'Chạy setup, gọi API lấy bài viết.', asks: true },
    { at: 'Trên đường', does: 'Gửi HTML kèm theo dữ liệu vừa lấy.' },
    { at: 'Trình duyệt', does: 'Chạy lại setup, thấy dữ liệu có sẵn nên dùng luôn.' },
  ],
}
const step = ref(0)
watch(way, () => (step.value = 0))
const steps = computed(() => STEPS[way.value])
const calls = computed(() => steps.value.slice(0, step.value).filter((s) => s.asks).length)
const CODE: Record<Way, string> = {
  fetch: "const posts = await $fetch('/api/posts')",
  useFetch: "const { data: posts } = await useFetch('/api/posts')",
}
</script>

<template>
  <LearnFigure title="Mở trang một lần, API bị gọi mấy lần?">
    <LearnPick v-model="way" class="mt-5" label="Cách lấy dữ liệu" code :options="[{ value: 'fetch', text: '$fetch' }, { value: 'useFetch', text: 'useFetch' }]" />
    <LearnCodeLines class="mt-4" :lines="[CODE[way]]" />
    <LearnSlider v-model="step" class="mt-5" label="đi từng bước" :max="3" :shown="`${step}/3`" />
    <ol class="mt-4 grid gap-4 sm:grid-cols-3">
      <li v-for="(s, i) in steps" :key="s.at" class="rounded-lg border p-4 transition-colors duration-200" :class="i < step ? 'border-accent bg-accent/15' : 'border-slate-800'">
        <p class="flex items-center justify-between gap-3 font-medium" :class="i < step ? 'text-slate-50' : 'text-slate-400'">{{ s.at }}<Icon v-if="s.asks" name="lucide:database" class="h-4 w-4" aria-label="gọi API" /></p>
        <p class="mt-1.5 text-sm leading-relaxed" :class="i < step ? 'text-slate-200' : 'text-slate-400'">{{ s.does }}</p>
      </li>
    </ol>
    <p class="tabular mt-5 text-slate-200">Số lần gọi API: <strong class="text-xl font-semibold" :class="calls > 1 ? 'text-amber-300' : 'text-slate-50'" data-calls>{{ calls }}</strong></p>
    <template #says>{{ step < 3 ? 'Kéo hết ba bước, rồi đổi sang cách còn lại.' : way === 'fetch' ? 'Gọi hai lần cho một trang. Dùng $fetch khi bấm nút thì không sao, vì lúc đó chỉ trình duyệt chạy.' : 'Một lần gọi là đủ cho cả hai phía.' }}</template>
  </LearnFigure>
</template>
