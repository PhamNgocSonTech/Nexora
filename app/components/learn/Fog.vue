<script setup lang="ts">
const foggy = ref(false)
const distance = ref(6)
const { ran, change, fired, round, runs } = useSignals()
const message = computed(() => {
  ran('message')
  return foggy.value ? 'Không thấy bờ' : `Cách bờ ${distance.value} km`
})
const board = ref('')
watchEffect(() => {
  ran('board')
  board.value = message.value
})

const far = computed({ get: () => distance.value, set: (v) => void change('distance', () => (distance.value = v)) })
const nodes = computed(() => [
  { id: 'foggy', label: 'foggy', value: String(foggy.value), col: 0, row: 0 },
  { id: 'distance', label: 'distance', value: distance.value, col: 0, row: 1 },
  { id: 'message', label: 'message', value: foggy.value ? 'không thấy' : `${distance.value} km`, col: 1, row: 0.5, runs: runs('message') },
  { id: 'board', label: 'bảng báo', value: foggy.value ? 'không thấy' : `${distance.value} km`, col: 2, row: 0.5, runs: runs('board') },
])
const wires = computed(() => [
  { from: 'foggy', to: 'message' },
  ...(foggy.value ? [] : [{ from: 'distance', to: 'message' }]),
  { from: 'message', to: 'board' },
])
const says = computed(() => {
  if (foggy.value) return fired.value[0] === 'distance' ? 'distance đổi mà không ai chạy lại, vì lúc này không ai đọc nó.' : 'Dây từ distance đã mất. Giờ kéo thử khoảng cách.'
  return fired.value[0] === 'foggy' ? 'Sương tan, message đọc distance trở lại nên dây nối lại.' : 'Trời quang, message đọc cả hai. Thử bật sương mù.'
})
</script>

<template>
  <LearnFigure title="Có sương thì ai còn cần khoảng cách?">
    <div class="mt-5 grid items-center gap-x-8 gap-y-4 sm:grid-cols-[auto_minmax(0,1fr)]">
      <button
        type="button" :aria-pressed="foggy" class="inline-flex items-center gap-2 justify-self-start rounded-lg px-4 py-2.5 text-sm font-medium transition-colors"
        :class="foggy ? 'bg-slate-200 text-slate-950 hover:bg-slate-50' : 'bg-accent text-slate-950 hover:bg-accent-hi'"
        @click="change('foggy', () => (foggy = !foggy))"
      >
        <Icon :name="foggy ? 'lucide:sun' : 'lucide:cloud-fog'" class="h-4 w-4" />{{ foggy ? 'Tan sương' : 'Bật sương mù' }}
      </button>
      <LearnSlider v-model="far" label="distance" :min="1" :max="12" :shown="`${distance} km`" />
    </div>
    <LearnSignalMap class="mt-7" :nodes="nodes" :wires="wires" :fired="fired" :round="round" />
    <template #says>{{ says }}</template>
  </LearnFigure>
</template>
