<script setup lang="ts">
export type SignalNode = { id: string; label: string; value: string | number; col: number; row: number; runs?: number }
export type SignalWire = { from: string; to: string }

// Who reads whom. After a change, pass the ids it reached in `fired` and raise `round`:
// a light travels those wires, and the nodes it reached stay lit until the next change.
const props = defineProps<{ nodes: SignalNode[]; wires: SignalWire[]; fired: string[]; round: number }>()

const STEP = 0.4 // seconds for a signal to cross one wire
const cols = computed(() => Math.max(...props.nodes.map((n) => n.col)) + 1)
const rows = computed(() => Math.ceil(Math.max(...props.nodes.map((n) => n.row)) + 1))

// Left to right where there is room, top to bottom on a phone.
const views = computed(() =>
  [false, true].map((tall) => {
    const [w, h, gapX, gapY] = tall ? [106, 78, 11, 50] : [188, 78, 86, 18]
    const across = tall ? rows.value : cols.value
    const down = tall ? cols.value : rows.value
    const spot = (n: SignalNode) => ({ x: (tall ? n.row : n.col) * (w + gapX), y: (tall ? n.col : n.row) * (h + gapY) })
    const nodeOf = (id: string) => props.nodes.find((n) => n.id === id)!
    return {
      tall, w, h,
      // A few columns keep their real size instead of stretching to fill the frame.
      width: across * (w + gapX) - gapX,
      height: down * (h + gapY) - gapY,
      nodes: props.nodes.map((n) => ({ ...n, ...spot(n) })),
      wires: props.wires.map(({ from, to }) => {
        const a = nodeOf(from)
        const p = spot(a)
        const q = spot(nodeOf(to))
        const d = tall
          ? `M${p.x + w / 2} ${p.y + h} C${p.x + w / 2} ${p.y + h + gapY / 2} ${q.x + w / 2} ${q.y - gapY / 2} ${q.x + w / 2} ${q.y}`
          : `M${p.x + w} ${p.y + h / 2} C${p.x + w + gapX / 2} ${p.y + h / 2} ${q.x - gapX / 2} ${q.y + h / 2} ${q.x} ${q.y + h / 2}`
        return { key: `${from}-${to}`, d, lit: props.fired.includes(from) && props.fired.includes(to), delay: a.col * STEP }
      }),
    }
  }),
)
const summary = computed(() => props.nodes.map((n) => `${n.label}: ${n.value}`).join(', '))
</script>

<template>
  <div>
    <svg
      v-for="v in views" :key="String(v.tall)" :viewBox="`-3 -3 ${v.width + 6} ${v.height + 6}`" role="img" :aria-label="summary"
      class="mx-auto w-full" :class="v.tall ? 'sm:hidden' : 'hidden sm:block'" :style="{ maxWidth: `${v.width}px` }"
    >
      <g v-for="w in v.wires" :key="w.key" fill="none" stroke-linecap="round">
        <path :d="w.d" stroke="rgb(var(--slate-600))" stroke-width="2" />
        <path v-if="w.lit" :key="round" :d="w.d" pathLength="1" class="pulse" :style="{ animationDelay: `${w.delay}s` }" />
      </g>
      <g v-for="n in v.nodes" :key="n.id" :transform="`translate(${n.x} ${n.y})`" :data-node="n.id" :data-fired="fired.includes(n.id)">
        <rect :width="v.w" :height="v.h" rx="10" fill="rgb(var(--slate-950))" stroke="rgb(var(--slate-700))" stroke-width="1.5" />
        <rect v-if="fired.includes(n.id)" :key="round" :width="v.w" :height="v.h" rx="10" class="lit" :style="{ animationDelay: `${n.col * STEP}s` }" />
        <text :x="v.tall ? 10 : 15" y="23" class="label" :class="{ small: v.tall }">{{ n.label }}</text>
        <text :x="v.tall ? 10 : 15" y="45" class="value" :class="{ small: v.tall }">{{ n.value }}</text>
        <text v-if="n.runs !== undefined" :x="v.tall ? 10 : 15" y="66" class="runs" :class="{ small: v.tall }">chạy lại {{ n.runs }} lần</text>
      </g>
    </svg>
  </div>
</template>

<style scoped>
.label {
  font: 500 13px 'JetBrains Mono', ui-monospace, monospace;
  fill: rgb(var(--slate-300));
}
.value {
  font-size: 17px;
  font-weight: 600;
  fill: rgb(var(--slate-50));
}
.runs {
  font-size: 12.5px;
  fill: rgb(var(--slate-400));
  font-variant-numeric: tabular-nums;
}
.label.small {
  font-size: 11.5px;
}
.value.small {
  font-size: 14px;
}
.runs.small {
  font-size: 11.5px;
}
.lit {
  fill: rgb(var(--accent) / 0.16);
  stroke: rgb(var(--accent-hi));
  stroke-width: 2;
  animation: arrive 0.5s cubic-bezier(0.16, 1, 0.3, 1) backwards;
}
.pulse {
  stroke: rgb(var(--accent-hi));
  stroke-width: 4;
  stroke-dasharray: 0.3 1.3;
  stroke-dashoffset: -1.3;
  animation: travel 0.45s linear backwards;
}
@keyframes travel {
  from {
    stroke-dashoffset: 0.3;
  }
  to {
    stroke-dashoffset: -1;
  }
}
@keyframes arrive {
  from {
    opacity: 0;
    stroke-width: 9;
  }
}
@media (prefers-reduced-motion: reduce) {
  .lit,
  .pulse {
    animation: none;
  }
}
</style>
