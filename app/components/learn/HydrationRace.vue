<script setup lang="ts">
// Made-up but fair timings in tenths of a second: the same network and the same code on both sides.
const NETS = [
  { value: 1, text: 'Mạng nhanh' },
  { value: 3, text: 'Mạng chậm' },
]
const net = ref(1)
const t = ref(0)
const taps = ref('')
const sides = computed(() => {
  const k = net.value
  return [
    { name: 'Server dựng sẵn', seen: 2 + 2 * k, alive: 2 + 7 * k },
    { name: 'Chỉ dựng ở trình duyệt', seen: 9 * k + 2, alive: 9 * k + 2 },
  ]
})
const end = computed(() => Math.max(...sides.value.map((s) => s.alive)) + 3)
watch(net, () => {
  t.value = 0
  taps.value = ''
})
watch(t, () => (taps.value = ''))
const stage = (s: { seen: number; alive: number }) => (t.value < s.seen ? 'blank' : t.value < s.alive ? 'still' : 'alive')
const LABEL = { blank: 'Trang trắng', still: 'Đọc được, chưa tương tác được', alive: 'Tương tác được' }
const sec = (n: number) => `${(n / 10).toLocaleString('vi-VN')} giây`
</script>

<template>
  <LearnFigure title="Khách thấy gì ở từng thời điểm?">
    <LearnPick v-model="net" class="mt-5" label="Tốc độ mạng" :options="NETS" />
    <LearnSlider v-model="t" class="mt-5" label="thời gian" :max="end" :shown="sec(t)" />
    <div class="mt-5 grid gap-x-8 gap-y-7 sm:grid-cols-2">
      <div v-for="s in sides" :key="s.name">
        <p class="flex flex-wrap items-baseline justify-between gap-x-4"><span class="font-medium text-slate-50">{{ s.name }}</span><span class="text-sm text-slate-300" data-stage>{{ LABEL[stage(s)] }}</span></p>
        <div class="mt-3 h-36 rounded-lg p-4 transition-colors duration-200" :class="stage(s) === 'blank' ? 'bg-slate-200' : 'bg-slate-950'">
          <template v-if="stage(s) !== 'blank'">
            <p class="font-semibold text-slate-50">Quần đảo Nexora</p>
            <p class="mt-1 text-sm text-slate-300">8 đảo, 1 bến cảng</p>
            <LearnButton class="mt-3" :class="stage(s) === 'still' && 'opacity-60'" @click="taps = stage(s) === 'alive' ? 'Thuyền đã ra khơi.' : 'Không có gì xảy ra: HTML có rồi nhưng Vue chưa tiếp quản.'">Ra khơi</LearnButton>
          </template>
        </div>
        <div class="relative mt-3 h-2 overflow-hidden rounded-full bg-slate-700" aria-hidden="true">
          <span class="absolute inset-y-0 right-0 bg-accent/40" :style="{ left: `${(s.seen / end) * 100}%` }" />
          <span class="absolute inset-y-0 right-0 bg-accent" :style="{ left: `${(s.alive / end) * 100}%` }" />
          <span class="absolute inset-y-0 w-1 bg-slate-50" :style="{ left: `calc(${(t / end) * 100}% - ${(t / end) * 4}px)` }" />
        </div>
      </div>
    </div>
    <template #says>{{ taps || 'Kéo thời gian, và nhấn nút Ra khơi khi trang vừa hiện. Số giây chỉ để minh họa.' }}</template>
  </LearnFigure>
</template>
