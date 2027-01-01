<script setup lang="ts">
const props = defineProps<{ season: SeasonKey }>()

const sky = computed(() => seasonSky[props.season]())
const drops = computed(() => seasonDrops(props.season))

const root = useTemplateRef<HTMLElement>('root')
const visible = ref(true)
useIntersectionObserver(root, ([entry]) => {
  visible.value = entry?.isIntersecting ?? true
})
</script>

<template>
  <!-- eslint-disable vue/no-v-html -- drawings from seasonArt.ts -->
  <div ref="root" class="season-sky" :class="{ paused: !visible }" aria-hidden="true">
    <div v-if="sky.back" class="layer back" v-html="sky.back" />
    <div class="layer drops">
      <svg v-for="d in drops" :key="d.key" viewBox="-30 0 60 110" class="drop" :class="`drop-${d.key}`" :style="{ left: `${d.x}%`, '--size': d.size, '--n': d.key }" v-html="d.art" />
    </div>
    <div v-if="sky.front" class="layer front" v-html="sky.front" />
  </div>
</template>

<style scoped>
.season-sky {
  position: absolute;
  inset: 0;
  pointer-events: none;
}
.layer {
  position: absolute;
  inset: 0;
  overflow: hidden;
}
/* Above the waves, below the islands. */
.back {
  z-index: 3;
}
.drops {
  z-index: 6;
}
.front {
  z-index: 11;
}
.drop {
  position: absolute;
  top: -2px;
  width: calc(60px * var(--size));
  margin-left: calc(-30px * var(--size));
  overflow: visible;
  transform-origin: 50% 0;
  animation: sway 3.6s calc(var(--n) * -0.9s) ease-in-out infinite alternate;
}
/* Beside the headline there is only room for one. */
@media (max-width: 1399px) {
  .drop-1 {
    display: none;
  }
}
@media (max-width: 1100px) {
  .drop-0 {
    display: none;
  }
}
@media (max-width: 1023px) {
  .drop {
    --scale: 0.55;
    width: calc(60px * var(--size) * var(--scale));
    margin-left: calc(-30px * var(--size) * var(--scale));
  }
  .drop-2 {
    display: none;
  }
  .drop-3 {
    left: 90% !important;
  }
  .drop-4 {
    left: 79% !important;
  }
}
/* The headline runs the whole width here. */
@media (min-width: 640px) and (max-width: 1023px) {
  .drop-3 {
    display: none;
  }
}
.paused :deep(*) {
  animation-play-state: paused !important;
}
@media (prefers-reduced-motion: reduce) {
  .drop {
    animation: none;
  }
}
</style>
