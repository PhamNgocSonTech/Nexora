<script setup lang="ts">
const times = ref(20)
const speed = ref(0)
const busy = ref(false)
const waited = ref(false)
const result = ref<{ changes: number; draws: number }>()
// Plain on purpose: drawing it would cause the very updates it counts.
let draws = 0

async function run(wait: boolean) {
  busy.value = true
  waited.value = wait
  draws = 0
  const changes = times.value
  for (let i = 0; i < changes; i++) {
    speed.value++
    if (wait) await nextTick()
  }
  await nextTick()
  result.value = { changes, draws }
  busy.value = false
}
const rows = computed(() => [
  { label: 'Số lần gán', n: result.value?.changes ?? 0, tone: 'bg-slate-500' },
  { label: 'Số lần vẽ lại', n: result.value?.draws ?? 0, tone: 'bg-accent' },
])
const says = computed(() => {
  if (!result.value) return 'Chọn số lần, rồi chạy cả hai cách.'
  return waited.value ? 'Chờ nextTick sau mỗi lần gán nên Vue phải vẽ từng lần một.' : `Gán ${result.value.changes} lần liền nhau, màn hình chỉ vẽ một lần với số cuối cùng.`
})
</script>

<template>
  <LearnFigure title="Gán nhiều lần thì vẽ mấy lần?">
    <LearnSlider v-model="times" class="mt-5" label="số lần gán" :min="2" :max="40" />
    <div class="mt-4 flex flex-wrap gap-3">
      <button type="button" :disabled="busy" class="rounded-lg bg-accent px-4 py-2.5 text-sm font-medium text-slate-950 transition-colors hover:bg-accent-hi disabled:opacity-60" @click="run(false)">Gán liền {{ times }} lần</button>
      <button type="button" :disabled="busy" class="rounded-lg border border-slate-600 px-4 py-2.5 text-sm text-slate-100 transition-colors hover:border-slate-400 disabled:opacity-60" @click="run(true)">Gán, chờ nextTick, rồi gán tiếp</button>
    </div>
    <p class="mt-6 flex items-baseline gap-3 text-sm text-slate-300">speed trên màn hình <LearnBatchScreen :speed="speed" @drawn="draws++" /></p>
    <dl class="mt-4 space-y-4">
      <div v-for="r in rows" :key="r.label">
        <dt class="text-sm text-slate-300">{{ r.label }}: <span class="tabular font-semibold text-slate-50" :data-count="r.label">{{ r.n }}</span></dt>
        <dd class="mt-2 flex h-5 gap-1" aria-hidden="true"><span v-for="i in r.n" :key="i" class="h-full min-w-0 max-w-3 flex-1 rounded-sm" :class="r.tone" /></dd>
      </div>
    </dl>
    <template #says>{{ says }}</template>
  </LearnFigure>
</template>
