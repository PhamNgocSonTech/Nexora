<script setup lang="ts">
const props = defineProps<{ boat: SeaBoat; mine?: boolean }>()

const SPRITE = 90
const SIZE = `${((SPRITE * 1.2) / VIEW.w) * 100}cqw`
// Redrawing for every tiny change of heading is wasted work; 16 directions look continuous.
const bearing = computed(() => (Math.round((props.boat.h / Math.PI) * 8) * Math.PI) / 8)
const faces = computed(() => sailboat(bearing.value, props.boat.color))
const place = computed(() => {
  const [x, y] = iso(props.boat.x, props.boat.y)
  return `translate(${(((x - VIEW.x) / VIEW.w) * 100).toFixed(3)}cqw, ${(((y - VIEW.y) / VIEW.w) * 100).toFixed(3)}cqw)`
})
const depth = computed(() => 500 + Math.round((props.boat.x + props.boat.y) * 10))
</script>

<template>
  <div class="boat" :style="{ transform: place, zIndex: depth }" aria-hidden="true">
    <div class="body" :style="{ width: SIZE }">
      <svg viewBox="-45 -65 90 90" class="rock block w-full overflow-visible">
        <ellipse rx="26" ry="13" class="wake" :class="{ mine }" />
        <ellipse v-if="boat.honks" :key="boat.honks" rx="30" ry="15" class="honk" />
        <polygon v-for="(f, i) in faces" :key="i" :points="f.p" class="hull" :style="`--f:${f.f}`" />
      </svg>
    </div>
  </div>
  <!-- Names float above the buildings, so a boat behind an island can still be found. -->
  <div class="boat flag" :style="{ transform: place, zIndex: mine ? 1501 : 1500 }" aria-hidden="true">
    <span class="name" :class="{ mine }">{{ mine ? 'Bạn' : boat.name }}</span>
  </div>
</template>

<style scoped>
.boat {
  position: absolute;
  left: 0;
  top: 0;
  pointer-events: none;
  will-change: transform;
}
/* The hull sits at 0,0 of the drawing, which is 50% across and 72.2% down the sprite. */
.body {
  position: relative;
  transform: translate(-50%, -72.2%);
}
.hull {
  --paint: color-mix(in oklab, var(--f), var(--amb) calc(var(--amb-amt) * 0.5));
  fill: var(--paint);
  stroke: var(--paint);
  stroke-width: 0.5;
  stroke-linejoin: round;
}
.wake {
  fill: none;
  stroke: var(--foam);
  stroke-width: 1.6;
  opacity: 0.55;
}
.wake.mine {
  stroke: #fff;
  stroke-width: 2.6;
  opacity: 0.95;
}
/* Turns around the waterline, where the hull meets the sea. */
.rock {
  transform-origin: 50% 72.2%;
  animation: rock 2.6s ease-in-out infinite alternate;
}
.honk {
  fill: none;
  stroke: #fff;
  stroke-width: 3;
  animation: honk 1.4s cubic-bezier(0.16, 1, 0.3, 1) forwards;
}
.name {
  position: absolute;
  left: 0;
  bottom: 9cqw;
  transform: translateX(-50%);
  white-space: nowrap;
  border-radius: 6px;
  padding: 1px 7px;
  font-size: 12px;
  font-weight: 500;
  background: rgb(4 10 28 / 0.72);
  color: rgb(226 232 240);
}
.name.mine {
  background: #fff;
  color: rgb(2 6 23);
  font-weight: 600;
}
@keyframes rock {
  from { transform: rotate(-2deg); }
  to { transform: rotate(2deg); }
}
@keyframes honk {
  from { transform: scale(0.6); opacity: 1; }
  to { transform: scale(3.4); opacity: 0; }
}
@media (prefers-reduced-motion: reduce) {
  .rock {
    animation: none;
  }
}
</style>
