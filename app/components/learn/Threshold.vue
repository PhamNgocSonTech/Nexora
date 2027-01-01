<script setup lang="ts">
const LIMIT = 10
const speed = ref(6)
const { ran, change, fired, round, runs } = useSignals()
const isFast = computed(() => {
  ran('isFast')
  return speed.value > LIMIT
})
const flag = ref(false)
watchEffect(() => {
  ran('flag')
  flag.value = isFast.value
})

const now = computed({ get: () => speed.value, set: (v) => void change('speed', () => (speed.value = v)) })
const nodes = computed(() => [
  { id: 'speed', label: 'speed', value: speed.value, col: 0, row: 0 },
  { id: 'isFast', label: 'isFast', value: isFast.value ? 'true' : 'false', col: 1, row: 0, runs: runs('isFast') },
  { id: 'flag', label: 'lá cờ', value: flag.value ? 'đang kéo lên' : 'đang hạ', col: 2, row: 0, runs: runs('flag') },
])
const WIRES = [{ from: 'speed', to: 'isFast' }, { from: 'isFast', to: 'flag' }]
const says = computed(() => {
  if (!round.value) return 'Kéo chậm qua mốc 10 để thấy lúc nào tín hiệu đi hết đường.'
  return fired.value.includes('flag') ? 'Vừa vượt mốc: kết quả đổi, nên lá cờ được báo.' : `isFast tính lại nhưng vẫn là ${isFast.value}. Tín hiệu dừng ở đó.`
})
</script>

<template>
  <LearnFigure title="Lúc nào lá cờ phải vẽ lại?">
    <p class="mt-3 font-mono text-sm text-slate-300">const isFast = computed(() => speed.value > {{ LIMIT }})</p>
    <LearnSlider v-model="now" class="mt-5" label="speed" :max="20" />
    <LearnSignalMap class="mt-7" :nodes="nodes" :wires="WIRES" :fired="fired" :round="round" />
    <template #says>{{ says }}</template>
  </LearnFigure>
</template>
