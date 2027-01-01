<script setup lang="ts">
type Level = { label: string; level: number }
type Popup = { text: string; good: boolean; levels: Level[] }

const LEFT = { label: 'Trái', level: 82 }
const RIGHT = { label: 'Phải', level: 79 }
const CASE = { label: 'Hộp', level: 64 }
const POPUPS: Popup[] = [
  { text: 'Đã kết nối', good: true, levels: [LEFT, RIGHT, CASE] },
  { text: 'Tai trái đã ngắt', good: false, levels: [RIGHT, CASE] },
  { text: 'Tai trái đã kết nối lại', good: true, levels: [LEFT, RIGHT, CASE] },
]

const buddio = ISLANDS.find((i) => i.key === 'buddio')!
const step = ref(0)
const popup = computed(() => POPUPS[step.value]!)

const root = useTemplateRef<HTMLElement>('root')
const { pause, resume } = useIntervalFn(() => (step.value = (step.value + 1) % POPUPS.length), 3800, {
  immediate: false,
})
const seen = ref(false)
useIntersectionObserver(root, ([entry]) => (seen.value = entry?.isIntersecting ?? false))

// With the lid down the earbuds are off, so there is nothing to announce.
const shut = ref(false)
watch([seen, shut], () => (seen.value && !shut.value ? resume() : pause()))
function flip() {
  shut.value = !shut.value
  step.value = 0
}
</script>

<template>
  <figure ref="root">
    <div class="desk dark-scene" aria-hidden="true">
      <span class="sun" />
      <span class="wave wave-a" />
      <span class="wave wave-b" />
      <HomeIslandArt :island="buddio" :shut="shut" class="island" @click="flip" />

      <Transition name="pop" mode="out-in">
        <div v-if="!shut" :key="step" class="popup">
          <svg viewBox="0 0 64 44" class="w-14 flex-none">
            <g v-for="n in 2" :key="n" :transform="n === 1 ? 'translate(16 19)' : 'translate(48 19) scale(-1 1)'">
              <g :opacity="n === 1 && step === 1 ? 0.3 : 1">
                <ellipse cx="7" cy="9" rx="7" ry="6" fill="#4a4556" />
                <circle r="11" fill="#a8a2b2" />
                <circle cx="1" r="3.4" fill="#5b5665" />
              </g>
            </g>
          </svg>
          <span class="min-w-0">
            <span class="block text-sm font-semibold text-slate-50">LinkBuds S</span>
            <span class="block text-[13px]" :class="popup.good ? 'text-emerald-300' : 'text-slate-300'">{{ popup.text }}</span>
            <span class="mt-1 flex gap-3 text-xs text-slate-300">
              <span v-for="l in popup.levels" :key="l.label" class="whitespace-nowrap">
                {{ l.label }} <b class="font-semibold text-slate-50">{{ l.level }}%</b>
              </span>
            </span>
          </span>
        </div>
      </Transition>

      <div class="taskbar">
        <svg viewBox="0 0 24 16" class="w-6" fill="none" stroke="#6ee7b7" stroke-width="2.4" stroke-linecap="round">
          <circle cx="12" cy="8" r="1.6" fill="#6ee7b7" stroke="none" />
          <path d="M6.5 3 A7 7 0 0 0 6.5 13 M17.5 3 A7 7 0 0 1 17.5 13" />
        </svg>
        <span class="tabular">17:30</span>
      </div>
    </div>
    <figcaption class="mt-3 flex flex-wrap items-center justify-between gap-x-6 gap-y-1 text-sm text-slate-400">
      Popup dựng lại từ app. Số pin là ví dụ.
      <button type="button" class="py-2 font-medium text-rose-300 transition-colors hover:text-rose-200" @click="flip">
        {{ shut ? 'Mở nắp hộp' : 'Đóng nắp hộp' }}
      </button>
    </figcaption>
  </figure>
</template>

<style scoped>
.desk {
  position: relative;
  aspect-ratio: 16 / 11;
  overflow: hidden;
  border-radius: 1.25rem;
  background: #2a1230;
}
.sun,
.wave {
  position: absolute;
  border-radius: 50%;
}
.sun {
  width: 46%;
  aspect-ratio: 1;
  left: 8%;
  top: 9%;
  background: #7a2a4b;
}
.wave {
  width: 130%;
  aspect-ratio: 2.4;
}
.wave-a {
  left: -46%;
  top: 56%;
  background: #4b1c40;
}
.wave-b {
  left: 14%;
  top: 66%;
  background: #65264a;
}
.island {
  position: absolute;
  left: 7%;
  top: 2%;
  width: 50%;
}
.island :deep(.face) {
  cursor: pointer;
}
.popup {
  position: absolute;
  right: 4%;
  bottom: 15%;
  display: flex;
  width: min(17.5rem, 78%);
  align-items: center;
  gap: 0.75rem;
  border-radius: 0.75rem;
  background: #161b2c;
  padding: 0.8rem 0.9rem;
  box-shadow: 0 14px 32px rgb(10 2 14 / 0.5);
}
.taskbar {
  position: absolute;
  inset: auto 0 0;
  display: flex;
  height: 11%;
  align-items: center;
  justify-content: flex-end;
  gap: 0.9rem;
  background: #3a2140;
  padding: 0 1rem;
  font-size: 0.75rem;
  color: rgb(203 213 225);
}
.pop-enter-active {
  transition:
    transform 240ms cubic-bezier(0.16, 1, 0.3, 1),
    opacity 240ms;
}
.pop-leave-active {
  transition:
    transform 180ms cubic-bezier(0.5, 0, 0.75, 0),
    opacity 180ms;
}
.pop-enter-from,
.pop-leave-to {
  transform: translateX(24px);
  opacity: 0;
}
@media (prefers-reduced-motion: reduce) {
  .pop-enter-from,
  .pop-leave-to {
    transform: none;
  }
}
</style>
