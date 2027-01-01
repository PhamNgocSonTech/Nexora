<script setup lang="ts">
const props = defineProps<{ eras: Era[]; weather?: Weather | null }>()
const step = defineModel<number>({ required: true })

const last = computed(() => props.eras.length - 1)
const era = computed(() => props.eras[step.value]!)
// A year is written under the first stop that falls in it.
const years = computed(() => props.eras.map((e, i) => (e.year !== props.eras[i - 1]?.year ? e.year : null)))

const { isActive: playing, pause, resume } = useIntervalFn(() => {
  if (step.value >= last.value) pause()
  else step.value++
  if (step.value >= last.value) pause()
}, 1900, { immediate: false })

function play() {
  if (playing.value) return pause()
  step.value = 0
  resume()
}
const story = computed(() => {
  if (step.value === 0) return 'Một túp lều và một bãi cát. Kéo thanh bên cạnh để đi tiếp.'
  const n = era.value.gained.length
  return n ? `Thêm ${n} công nghệ: ${era.value.gained.join(', ')}.` : 'Dùng lại những gì đã biết.'
})
</script>

<template>
  <section aria-label="Cỗ máy thời gian" class="machine">
    <HomeRankBadge :level="era.level" class="h-16 w-16 flex-none sm:h-20 sm:w-20" />
    <div class="min-w-0 flex-1 lg:max-w-[25rem]">
      <p class="truncate text-lg font-semibold text-slate-50">
        <span class="tabular text-slate-300">{{ era.year }}</span> {{ era.title }}
      </p>
      <p class="mt-0.5 line-clamp-2 min-h-[2.5rem] text-sm leading-5 text-slate-200">{{ story }}</p>
    </div>
    <div class="track">
      <button type="button" class="play" :aria-label="playing ? 'Dừng' : 'Xem từ đầu'" @click="play">
        <Icon :name="playing ? 'lucide:pause' : 'lucide:play'" class="h-5 w-5" />
      </button>
      <div class="min-w-0 flex-1">
        <input
          v-model.number="step"
          type="range"
          min="0"
          :max="last"
          step="1"
          aria-label="Đi ngược thời gian"
          :aria-valuetext="`${era.year}, ${era.title}, cấp ${era.level}`"
          :style="{ '--done': `${(step / last) * 100}%` }"
          @input="pause()"
        />
        <div class="ticks tabular" aria-hidden="true">
          <span v-for="(y, i) in years" :key="i" :style="{ left: `${(i / last) * 100}%` }" :class="{ on: i <= step }">{{ y }}</span>
        </div>
      </div>
    </div>
    <p v-if="weather" class="hidden flex-none text-right text-sm leading-5 text-slate-200 xl:block">
      {{ WEATHER_PLACE.name }} {{ WEATHER_TEXT[weather.kind] }}<br /><span class="tabular">{{ weather.temperature }}°C</span>
    </p>
  </section>
</template>

<style scoped>
.machine {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.75rem 1.25rem;
  border-radius: 1.1rem;
  background: var(--panel);
  padding: 0.7rem 1.1rem;
}
.track {
  display: flex;
  flex: 1 1 20rem;
  align-items: flex-start;
  gap: 0.9rem;
}
.play {
  display: grid;
  height: 2.75rem;
  width: 2.75rem;
  flex: none;
  place-items: center;
  border-radius: 50%;
  background: rgb(var(--slate-50));
  color: rgb(var(--slate-950));
  transition: background-color 200ms;
}
.play:hover {
  background: rgb(var(--slate-300));
}
input {
  display: block;
  width: 100%;
  height: 2rem;
  appearance: none;
  background: transparent;
  cursor: pointer;
}
input::-webkit-slider-runnable-track {
  height: 6px;
  border-radius: 3px;
  background: linear-gradient(90deg, #fbbf24 var(--done), var(--track) var(--done));
}
input::-moz-range-track {
  height: 6px;
  border-radius: 3px;
  background: linear-gradient(90deg, #fbbf24 var(--done), var(--track) var(--done));
}
input::-webkit-slider-thumb {
  height: 22px;
  width: 22px;
  margin-top: -8px;
  appearance: none;
  border: 4px solid #fff;
  border-radius: 50%;
  background: #d97706;
}
input::-moz-range-thumb {
  height: 14px;
  width: 14px;
  border: 4px solid #fff;
  border-radius: 50%;
  background: #d97706;
}
/* Ticks line up with the thumb's centre, which stops half its width short of each end. */
.ticks {
  position: relative;
  height: 1.1rem;
  margin: 0 11px;
  font-size: 0.75rem;
  color: rgb(var(--slate-400));
}
.ticks span {
  position: absolute;
  transform: translateX(-50%);
  transition: color 300ms;
}
@media (max-width: 639px) {
  .ticks {
    font-size: 0.6875rem;
    letter-spacing: -0.02em;
  }
}
.ticks .on {
  color: var(--track-year);
}
</style>
