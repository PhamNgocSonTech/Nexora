<script setup lang="ts">
const BLOCKS = ['Ảnh đầu trang', 'Mục lục', 'Nội dung', 'Bản đồ', 'Bình luận', 'Bài liên quan']
const lazy = ref(true)
const awake = ref<number[]>([])
const box = useTemplateRef('box')
let watcher: IntersectionObserver | undefined

function start() {
  watcher?.disconnect()
  box.value?.scrollTo({ top: 0 })
  awake.value = lazy.value ? [] : BLOCKS.map((_, i) => i)
  if (!lazy.value || !box.value) return
  // The same signal hydrate-on-visible waits for: the block entering the view.
  watcher = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        const i = Number((e.target as HTMLElement).dataset.i)
        if (e.isIntersecting && !awake.value.includes(i)) awake.value.push(i)
      }
    },
    { root: box.value, threshold: 0.3 },
  )
  for (const el of box.value.querySelectorAll('[data-i]')) watcher.observe(el)
}
onMounted(start)
watch(lazy, start, { flush: 'post' })
onBeforeUnmount(() => watcher?.disconnect())
</script>

<template>
  <LearnFigure title="Phần chưa ai nhìn tới có cần chạy không?">
    <LearnPick v-model="lazy" class="mt-5" label="Cách nạp" code :options="[{ value: true, text: 'hydrate-on-visible' }, { value: false, text: 'bình thường' }]" />
    <div class="mt-5 grid gap-x-10 gap-y-6 sm:grid-cols-[minmax(0,1fr)_14rem]">
      <div ref="box" class="h-60 space-y-3 overflow-y-auto overscroll-contain rounded-lg bg-slate-950 p-3" tabindex="0" aria-label="Trang mẫu, cuộn được">
        <div
          v-for="(b, i) in BLOCKS" :key="b" :data-i="i" class="flex h-28 items-end justify-between rounded-md p-4 transition-colors duration-500 motion-reduce:transition-none"
          :class="awake.includes(i) ? 'bg-accent/25 text-slate-50' : 'bg-slate-900 text-slate-300'"
        ><span>{{ b }}</span><span class="text-sm">{{ awake.includes(i) ? 'đang hoạt động' : 'mới có HTML' }}</span></div>
      </div>
      <div>
        <p class="tabular text-slate-200"><strong class="text-2xl font-semibold text-slate-50" data-awake>{{ awake.length }}</strong>/{{ BLOCKS.length }} phần đã chạy JavaScript</p>
        <div class="mt-3 flex gap-1.5" aria-hidden="true"><span v-for="(b, i) in BLOCKS" :key="b" class="h-3 flex-1 rounded-sm transition-colors" :class="awake.includes(i) ? 'bg-accent' : 'bg-slate-700'" /></div>
      </div>
    </div>
    <template #says>{{ lazy ? 'Cuộn trang mẫu. Chữ có sẵn từ server, còn JavaScript đợi tới lúc phần đó hiện ra.' : 'Mọi phần chạy ngay khi mở trang, kể cả phần khách không cuộn tới.' }}</template>
  </LearnFigure>
</template>
