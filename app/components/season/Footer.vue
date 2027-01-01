<script setup lang="ts">
defineProps<{ season: Season }>()

const root = useTemplateRef<HTMLElement>('root')
const visible = ref(true)
useIntersectionObserver(root, ([entry]) => {
  visible.value = entry?.isIntersecting ?? true
})
</script>

<template>
  <!-- eslint-disable vue/no-v-html -- drawings from seasonArt.ts -->
  <div ref="root" class="dress" :class="{ paused: !visible }" aria-hidden="true">
    <div class="garland">
      <svg v-for="n in 9" :key="n" viewBox="0 0 260 62" v-html="seasonSwag(season.key)" />
    </div>
    <svg viewBox="-125 -130 250 215" class="raft" v-html="seasonRaft(season.key, season.year, 'raft-foot')" />
  </div>
</template>

<style scoped>
.dress {
  position: relative;
  z-index: 1;
  height: 5.75rem;
  pointer-events: none;
}
.garland {
  position: absolute;
  left: 50%;
  top: 0;
  display: flex;
  transform: translateX(-50%);
}
.garland svg {
  width: 390px;
  flex: none;
  overflow: visible;
}
.raft {
  --amb-amt: 0%;
  --glow: 0.8;
  --shelf: var(--wave-3);
  --foam: color-mix(in oklab, var(--wave-3), #fff 55%);
  position: absolute;
  right: max(20px, calc(50vw - 590px));
  top: 7rem;
  width: min(29vw, 345px);
  overflow: visible;
  animation: afloat 4.5s ease-in-out infinite alternate;
}
.paused :deep(*),
.paused * {
  animation-play-state: paused !important;
}
@media (max-width: 767px) {
  .dress {
    height: auto;
  }
  .garland svg {
    width: 325px;
  }
  .raft {
    position: static;
    width: 15.5rem;
    margin: 0 auto;
    padding-top: 5rem;
  }
}
@media (prefers-reduced-motion: reduce) {
  .raft {
    animation: none;
  }
}
</style>
