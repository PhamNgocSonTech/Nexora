<script setup lang="ts">
type Mode = 'plain' | 'scoped' | 'deep'
const mode = ref<Mode>('plain')
const OPTIONS: { value: Mode; text: string }[] = [
  { value: 'plain', text: '<style>' },
  { value: 'scoped', text: '<style scoped>' },
  { value: 'deep', text: 'scoped + :deep()' },
]
// What you write, and what Vue sends to the browser.
const CSS: Record<Mode, [string, string]> = {
  plain: ['.card a { color: orange }', '.card a { color: orange }'],
  scoped: ['.card a { color: orange }', '.card a[data-v-7ba5] { color: orange }'],
  deep: ['.card :deep(a) { color: orange }', '.card[data-v-7ba5] a { color: orange }'],
}
const SAYS: Record<Mode, string> = {
  plain: 'Không có gì giữ lại, nên CSS áp dụng cho mọi .card a trên trang, kể cả ở component khác.',
  scoped: 'Vue thêm data-v-7ba5 vào thẻ của component này và vào CSS. Link nằm sâu trong component con không có dấu đó nên không bị tô.',
  deep: 'Dấu chuyển sang .card. Mọi link nằm trong nó đều được tô, kể cả của component con.',
}
const LINKS: { where: string; own: boolean; inside: boolean }[] = [
  { where: 'Link của component này', own: true, inside: true },
  { where: 'Link trong component con', own: false, inside: true },
  { where: 'Link trong .card của component khác', own: false, inside: false },
]
const hit = (l: (typeof LINKS)[number]) => mode.value === 'plain' || (mode.value === 'scoped' ? l.own : l.inside)
</script>

<template>
  <LearnFigure title="Một dòng CSS tô màu những link nào?">
    <LearnPick v-model="mode" class="mt-5" label="Cách viết style" code :options="OPTIONS" />
    <dl class="mt-5 grid gap-x-8 gap-y-4 sm:grid-cols-2">
      <div v-for="(c, i) in CSS[mode]" :key="i" class="min-w-0">
        <dt class="mb-2 text-sm text-slate-300">{{ i ? 'Trình duyệt nhận' : 'Bạn viết' }}</dt>
        <dd><LearnCodeLines :lines="[c]" /></dd>
      </div>
    </dl>
    <ul class="mt-5 space-y-2">
      <li v-for="l in LINKS" :key="l.where" class="flex flex-wrap items-baseline justify-between gap-x-4 rounded-lg bg-slate-950 px-4 py-3" :data-hit="hit(l)">
        <span class="underline underline-offset-4 transition-colors duration-200" :class="hit(l) ? 'text-accent-hi' : 'text-slate-200'">{{ l.where }}</span>
        <span class="font-mono text-[13px] text-slate-400">{{ mode !== 'plain' && l.own ? '<a data-v-7ba5>' : '<a>' }}</span>
      </li>
    </ul>
    <template #says>{{ SAYS[mode] }}</template>
  </LearnFigure>
</template>
