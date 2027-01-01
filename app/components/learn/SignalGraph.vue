<script setup lang="ts">
const COLORS = [
  { name: 'cam', hex: '#fb923c' },
  { name: 'xanh', hex: '#38bdf8' },
  { name: 'hồng', hex: '#f472b6' },
]
const wind = ref(2)
const sails = ref(1)
const color = ref(0)

const { ran, change, fired, round, runs } = useSignals()
const speed = computed(() => {
  ran('speed')
  return wind.value * sails.value
})
// Stand-ins for the three places on screen. Each reads only what it shows.
const screen = reactive({ boat: 0, board: '', sail: 0 })
watchEffect(() => {
  ran('boat')
  screen.boat = speed.value
})
watchEffect(() => {
  ran('board')
  screen.board = `${speed.value} hải lý/giờ`
})
watchEffect(() => {
  ran('sail')
  screen.sail = color.value
})

const windNow = computed({ get: () => wind.value, set: (v) => void change('wind', () => (wind.value = v)) })
const sailsNow = computed({ get: () => sails.value, set: (v) => void change('sails', () => (sails.value = v)) })

const nodes = computed(() => [
  { id: 'wind', label: 'wind', value: wind.value, col: 0, row: 0 },
  { id: 'sails', label: 'sails', value: sails.value, col: 0, row: 1 },
  { id: 'color', label: 'color', value: COLORS[color.value]!.name, col: 0, row: 2 },
  { id: 'speed', label: 'speed', value: speed.value, col: 1, row: 0.5, runs: runs('speed') },
  { id: 'boat', label: 'thuyền', value: 'đang chạy', col: 2, row: 0, runs: runs('boat') },
  { id: 'board', label: 'bảng số', value: `${speed.value} hải lý`, col: 2, row: 1, runs: runs('board') },
  { id: 'sail', label: 'cánh buồm', value: COLORS[color.value]!.name, col: 2, row: 2, runs: runs('sail') },
])
const WIRES = [
  { from: 'wind', to: 'speed' },
  { from: 'sails', to: 'speed' },
  { from: 'speed', to: 'boat' },
  { from: 'speed', to: 'board' },
  { from: 'color', to: 'sail' },
]
const says = computed(() => {
  if (!round.value) return 'Kéo gió hoặc đổi màu buồm, rồi nhìn tín hiệu đi tới đâu.'
  if (fired.value[0] === 'color') return 'Chỉ cánh buồm được báo. speed không đọc màu nên không phải tính lại.'
  return 'speed tính lại, rồi báo cho thuyền và bảng số. Cánh buồm không liên quan nên đứng yên.'
})
</script>

<template>
  <LearnFigure title="Đổi một thứ, tín hiệu chạy tới đâu?">
    <LearnSeaStrip class="mt-5" :color="COLORS[screen.sail]!.hex" :speed="screen.boat" />
    <div class="mt-5 grid gap-x-8 gap-y-4 sm:grid-cols-3">
      <LearnSlider v-model="windNow" label="wind" :min="1" :max="5" />
      <LearnSlider v-model="sailsNow" label="sails" :min="1" :max="3" />
      <div>
        <p class="font-mono text-sm text-slate-200">color</p>
        <div class="mt-1.5 flex gap-2">
          <button
            v-for="(c, i) in COLORS" :key="c.name" type="button" :aria-pressed="i === color" :aria-label="`Buồm ${c.name}`"
            class="h-9 w-9 rounded-lg outline-2 outline-offset-2 outline-slate-50" :class="i === color && 'outline'" :style="{ background: c.hex }"
            @click="i !== color && change('color', () => (color = i))"
          />
        </div>
      </div>
    </div>
    <LearnSignalMap class="mt-8" :nodes="nodes" :wires="WIRES" :fired="fired" :round="round" />
    <template #says>{{ says }}</template>
  </LearnFigure>
</template>
