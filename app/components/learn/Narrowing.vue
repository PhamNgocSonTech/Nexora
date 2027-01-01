<script setup lang="ts">
const LINES = [
  'function message(l: Loading) {',
  "  if (l.state === 'pending') return 'Đang tải'",
  "  if (l.state === 'failed') return l.reason",
  '  return `${l.posts.length} bài`',
  '}',
]
const TYPES = [
  { state: 'pending', has: 'không có gì thêm' },
  { state: 'done', has: 'posts: string[]' },
  { state: 'failed', has: 'reason: string' },
]
// What is still possible just before each line runs.
const LEFT = [['pending', 'done', 'failed'], ['pending', 'done', 'failed'], ['done', 'failed'], ['done']]
const SAYS = [
  'Mới vào hàm, l có thể là cả ba dạng. Lúc này chưa được đọc posts hay reason.',
  'Dòng này hỏi nhãn. Nếu là pending thì hàm trả về luôn.',
  'pending đã bị loại. Qua được dấu hỏi thì l chắc chắn là failed, nên đọc reason được.',
  'Chỉ còn done. TypeScript cho đọc posts mà không cần kiểm tra thêm.',
]
const line = ref(0)
</script>

<template>
  <LearnFigure title="TypeScript đang biết gì ở dòng này?">
    <LearnSlider v-model="line" class="mt-5" label="đi tới dòng" :max="3" :shown="String(line + 1)" />
    <LearnCodeLines class="mt-4" :lines="LINES" :lit="[line]" />
    <p class="mt-5 text-sm text-slate-300">l còn có thể là:</p>
    <ul class="mt-2 grid gap-3 sm:grid-cols-3">
      <li
        v-for="t in TYPES" :key="t.state" class="rounded-lg border p-3 transition-colors duration-200"
        :class="LEFT[line]!.includes(t.state) ? 'border-accent bg-accent/15 text-slate-50' : 'border-slate-800 text-slate-500 line-through'"
        :data-left="LEFT[line]!.includes(t.state)"
      >
        <span class="block font-mono text-sm font-medium">{{ t.state }}</span>
        <span class="mt-1 block font-mono text-[13px]">{{ t.has }}</span>
      </li>
    </ul>
    <template #says>{{ SAYS[line] }}</template>
  </LearnFigure>
</template>
