<script setup lang="ts">
// A real Pinia store, used in the wrong way and in the right way.
const useCargo = defineStore('learn-cargo', () => {
  const count = ref(2)
  return { count, load: () => count.value++ }
})
const cargo = useCargo()
const { count: copy } = cargo
const { count: linked } = storeToRefs(cargo)
const SIDES = computed(() => [
  { code: 'const { count } = cargo', shows: copy },
  { code: 'const { count } = storeToRefs(cargo)', shows: linked.value },
])
</script>

<template>
  <LearnFigure title="Lấy count ra khỏi store, ai còn nghe được?">
    <div class="mt-5 flex flex-wrap items-center gap-x-6 gap-y-3">
      <LearnButton @click="cargo.load()">Chất thêm một thùng</LearnButton>
      <p class="tabular text-slate-200">Trong store: <strong class="font-semibold text-slate-50">{{ cargo.count }}</strong></p>
    </div>
    <ul class="mt-6 grid gap-6 sm:grid-cols-2">
      <li v-for="s in SIDES" :key="s.code">
        <p class="break-words font-mono text-[13px] text-slate-200">{{ s.code }}</p>
        <div class="mt-3 flex min-h-20 flex-wrap content-start gap-1.5 rounded-lg bg-slate-950 p-3" :data-shows="s.shows">
          <span v-for="i in Math.min(s.shows, 24)" :key="i" class="h-6 w-8 rounded-sm bg-accent" />
        </div>
        <p class="tabular mt-2 text-sm" :class="s.shows === cargo.count ? 'text-slate-300' : 'text-amber-300'">Màn hình thấy {{ s.shows }} thùng</p>
      </li>
    </ul>
    <template #says>
      {{ copy === cargo.count ? 'Cả hai đang thấy 2 thùng. Thử chất thêm.' : 'Bên trái chỉ giữ giá trị tại thời điểm lấy ra. storeToRefs trả về ref nối với store nên vẫn theo kịp.' }}
    </template>
  </LearnFigure>
</template>
