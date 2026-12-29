<script setup lang="ts">
const props = defineProps<{ level: number }>()

const rank = computed(() => rankOf(props.level))
const METALS = [
  { edge: '#64748b', face: '#1e293b', shine: '#94a3b8', ink: '#e2e8f0' },
  { edge: '#8a4b1f', face: '#c9793f', shine: '#f0b27a', ink: '#2b1204' },
  { edge: '#64748b', face: '#b6c2d4', shine: '#f1f5f9', ink: '#0f172a' },
  { edge: '#a16207', face: '#fbbf24', shine: '#fef3c7', ink: '#3b1d02' },
  { edge: '#fbbf24', face: '#6d3cf0', shine: '#c4b0ff', ink: '#ffffff' },
] as const
const m = computed(() => METALS[rank.value])
</script>

<template>
  <svg viewBox="-50 -50 100 100" role="img" :aria-label="`Cấp ${level}, hạng ${RANKS[rank]}`" class="badge overflow-visible">
    <g :key="rank" class="arrive">
      <path v-if="rank === 4" class="burst" d="M0 -49 L7 -30 L25 -42 L22 -22 L43 -24 L30 -8 L49 0 L30 8 L43 24 L22 22 L25 42 L7 30 L0 49 L-7 30 L-25 42 L-22 22 L-43 24 L-30 8 L-49 0 L-30 -8 L-43 -24 L-22 -22 L-25 -42 L-7 -30Z" fill="#fbbf24" opacity="0.35" />
      <g v-if="rank >= 3" :fill="m.shine" :stroke="m.edge" stroke-width="1.6" stroke-linejoin="round">
        <g v-for="side in [1, -1]" :key="side" :transform="`scale(${side} 1)`">
          <path d="M22 -14 Q42 -26 48 -20 Q44 -8 26 0Z" />
          <path d="M23 -2 Q40 -9 45 -3 Q39 8 25 9Z" />
          <path v-if="rank === 4" d="M21 9 Q34 6 38 12 Q32 20 21 19Z" />
        </g>
      </g>
      <circle v-if="rank === 0" r="25" :fill="m.face" :stroke="m.edge" stroke-width="3" />
      <path v-else-if="rank === 1" d="M0 -29 L25 -14.5 V14.5 L0 29 L-25 14.5 V-14.5Z" :fill="m.face" :stroke="m.edge" stroke-width="4" stroke-linejoin="round" />
      <template v-else>
        <path d="M0 -32 L27 -22 V4 Q25 23 0 34 Q-25 23 -27 4 V-22Z" :fill="m.face" :stroke="m.edge" stroke-width="4" stroke-linejoin="round" />
        <path d="M0 -25 L20 -17.5 V3 Q18 17 0 26Z" :fill="m.shine" opacity="0.4" />
      </template>
      <path v-if="rank === 2" d="M-11 -20 L0 -26 L11 -20" fill="none" :stroke="m.edge" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" />
      <path v-if="rank >= 3" d="M-15 -30 L-17 -45 L-7 -37 L0 -49 L7 -37 L17 -45 L15 -30Z" :fill="rank === 4 ? '#fde68a' : m.shine" :stroke="m.edge === '#fbbf24' ? '#b45309' : m.edge" stroke-width="1.8" stroke-linejoin="round" />
      <text y="9" text-anchor="middle" :fill="m.ink" :font-size="level > 99 ? 21 : 25" font-weight="700" class="tabular">{{ level }}</text>
    </g>
  </svg>
</template>

<style scoped>
.arrive {
  animation: arrive 600ms cubic-bezier(0.16, 1, 0.3, 1);
}
.burst {
  animation: turn 24s linear infinite;
}
@keyframes arrive {
  from { transform: scale(0.55) rotate(-14deg); opacity: 0.2; }
}
@keyframes turn {
  to { transform: rotate(360deg); }
}
@media (prefers-reduced-motion: reduce) {
  .arrive, .burst {
    animation: none;
  }
}
</style>
