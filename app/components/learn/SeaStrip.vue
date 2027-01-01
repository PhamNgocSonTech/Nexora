<script setup lang="ts">
// A strip of sea with one boat: parked at `at` percent, or crossing it over and over at `speed`.
const props = defineProps<{ color: string; at?: number; speed?: number }>()
const faces = computed(() => sailboat(-Math.PI / 4, props.color))

const lane = useTemplateRef('lane')
let trip: Animation | undefined
onMounted(() => {
  if (props.speed === undefined || matchMedia('(prefers-reduced-motion: reduce)').matches) return
  trip = lane.value?.animate([{ transform: 'translateX(-8%)' }, { transform: 'translateX(108%)' }], { duration: 48_000, iterations: Infinity })
  if (!trip) return
  trip.currentTime = 16_000
  trip.playbackRate = props.speed
})
watch(() => props.speed, (s) => trip && s !== undefined && (trip.playbackRate = s))
onBeforeUnmount(() => trip?.cancel())
</script>

<template>
  <div class="sea relative h-24 overflow-hidden rounded-lg" aria-hidden="true">
    <div ref="lane" class="absolute inset-0" :style="{ transform: `translateX(${speed === undefined ? 6 + (at ?? 0) * 0.88 : 30}%)` }">
      <svg viewBox="-45 -65 90 90" class="absolute -left-12 bottom-1 h-24 w-24 overflow-visible">
        <ellipse rx="26" ry="12" fill="#fff" opacity="0.18" />
        <polygon v-for="(f, i) in faces" :key="i" :points="f.p" :fill="f.f" class="face" />
      </svg>
    </div>
  </div>
</template>

<style scoped>
.sea {
  background: linear-gradient(#0e7490, #155e75);
}
.face {
  transition: fill 0.3s;
}
</style>
