<script setup lang="ts">
const props = defineProps<{ hanging: Hanging; image?: string | null; posts?: { slug: string; title: string }[]; alive?: boolean }>()

const BOATS = [
  { x: -44, y: 14, h: 0.6, c: '#fb7185' },
  { x: 34, y: -8, h: 2.6, c: '#fbbf24' },
  { x: 20, y: 46, h: -0.4, c: '#34d399' },
]
</script>

<template>
  <span class="canvas" :class="{ alive }" aria-hidden="true">
    <img v-if="!props.hanging.live && image" :src="image" alt="" width="1280" height="900" decoding="async" />

    <svg v-else-if="hanging.live === 'boats'" viewBox="-90 -60 180 119" preserveAspectRatio="xMidYMid slice" class="water">
      <path
        v-for="[x, y] in [[-74, -34], [8, -44], [62, 14], [-84, 40], [50, 44]]"
        :key="x"
        :d="`M${x} ${y}q6 -6 12 0t12 0`"
        class="wave"
      />
      <g v-for="(b, n) in BOATS" :key="n" :transform="`translate(${b.x} ${b.y})`">
        <ellipse rx="26" ry="12" class="wake" />
        <g class="rock" :style="{ '--n': n }">
          <polygon v-for="(f, i) in sailboat(b.h, b.c)" :key="i" :points="f.p" class="paint" :style="`--f:${f.f}`" />
        </g>
      </g>
    </svg>

    <span v-else-if="hanging.live === 'posts'" class="paper">
      <span v-for="p in posts?.slice(0, 3)" :key="p.slug" class="entry">{{ p.title }}</span>
      <span class="caret" />
    </span>

    <span v-else-if="hanging.live === 'nexora'" class="harbour"><HomeIslandArt :island="CORE" water /></span>
  </span>
</template>

<style scoped>
.canvas,
.canvas img,
.canvas svg.water {
  display: block;
  width: 100%;
  height: 100%;
}
.canvas {
  overflow: hidden;
  background: #0f172a;
}
.canvas img {
  object-fit: cover;
  object-position: top;
}
.water,
.harbour {
  background: var(--sea);
}
.harbour {
  display: block;
  height: 100%;
}
.harbour :deep(.stack) {
  width: 86%;
  margin: -9% auto 0;
}
.wave,
.wake {
  fill: none;
  stroke: var(--foam);
  stroke-width: 1.6;
  stroke-linecap: round;
  opacity: 0.5;
}
.paint {
  --paint: color-mix(in oklab, var(--f), var(--amb) calc(var(--amb-amt) * 0.5));
  fill: var(--paint);
  stroke: var(--paint);
  stroke-width: 0.5;
}
.rock {
  animation: rock 2.6s ease-in-out infinite alternate;
  animation-delay: calc(var(--n) * -0.9s);
}
.paper {
  display: flex;
  height: 100%;
  flex-direction: column;
  align-items: flex-start;
  gap: 0.06em;
  padding: 0.09em 0.1em;
  background: #08263c;
}
.entry {
  font-size: 0.085em;
  font-weight: 600;
  line-height: 1.3;
  letter-spacing: -0.02em;
  color: #f1f5f9;
}
.entry:first-child {
  font-size: 0.115em;
  color: #7dd3fc;
}
.caret {
  width: 0.012em;
  height: 0.09em;
  background: #38bdf8;
  animation: caret 1.1s steps(1) infinite;
}

/* Only the corner being looked at moves; the rest of the wall costs nothing. */
.canvas:not(.alive) :deep(*) {
  animation-play-state: paused;
}
@keyframes rock {
  from { transform: rotate(-3deg); }
  to { transform: rotate(3deg); }
}
@keyframes caret {
  50% { opacity: 0; }
}
@media (prefers-reduced-motion: reduce) {
  .rock,
  .caret {
    animation: none;
  }
}
</style>
