<script setup lang="ts">
// Boats circle the harbour on a square lane. Each side of the square is its own sprite, because the
// hull has to face a new way after every corner; only the side being sailed is visible.
const props = defineProps<{ side: 0 | 1 | 2 | 3; offset: number; cargo: string }>()

const LANE = 6.2
const LOOP = 56
const CORNERS: [number, number][] = [[-LANE, -LANE], [LANE, -LANE], [LANE, LANE], [-LANE, LANE]]
const SPRITE = 80
const HEADINGS = [['x', 1], ['y', 1], ['x', -1], ['y', -1]] as const

const from = iso(...CORNERS[props.side]!)
const to = iso(...CORNERS[(props.side + 1) % 4]!)
const [axis, dir] = HEADINGS[props.side]
const faces = barge(axis, dir, props.cargo)

const style = {
  left: `${((from[0] - SPRITE / 2 - VIEW.x) / VIEW.w) * 100}%`,
  top: `${((from[1] - SPRITE / 2 - VIEW.y) / VIEW.h) * 100}%`,
  width: `${(SPRITE / VIEW.w) * 100}%`,
  '--dx': `${((to[0] - from[0]) / SPRITE) * 100}%`,
  '--dy': `${((to[1] - from[1]) / SPRITE) * 100}%`,
  animationDuration: `${LOOP}s`,
  animationDelay: `${-LOOP + (props.side * LOOP) / 4 - props.offset * LOOP}s`,
}
</script>

<template>
  <svg viewBox="-40 -40 80 80" class="boat absolute overflow-visible" :style="style" aria-hidden="true">
    <ellipse rx="27" ry="13" fill="none" class="wake" />
    <polygon v-for="(f, i) in faces" :key="i" :points="f.p" class="hull" :style="`--f:${f.f}`" />
  </svg>
</template>

<style scoped>
.boat {
  pointer-events: none;
  opacity: 0;
  animation: sail linear infinite;
}
.wake {
  stroke: var(--foam);
  stroke-width: 1.6;
  opacity: 0.5;
}
.hull {
  --paint: color-mix(in oklab, var(--f), var(--amb) var(--amb-amt));
  fill: var(--paint);
  stroke: var(--paint);
  stroke-width: 0.5;
  stroke-linejoin: round;
}
@keyframes sail {
  0% {
    transform: none;
    opacity: 1;
    animation-timing-function: cubic-bezier(0.3, 0.3, 0.4, 1);
  }
  11% {
    transform: translate(calc(var(--dx) / 2), calc(var(--dy) / 2));
    animation-timing-function: linear;
  }
  14% {
    transform: translate(calc(var(--dx) / 2), calc(var(--dy) / 2));
    animation-timing-function: cubic-bezier(0.6, 0, 0.7, 0.7);
  }
  25% {
    transform: translate(var(--dx), var(--dy));
    opacity: 1;
  }
  25.01%,
  100% {
    transform: translate(var(--dx), var(--dy));
    opacity: 0;
  }
}
@media (prefers-reduced-motion: reduce) {
  .boat {
    animation-play-state: paused;
  }
}
</style>
