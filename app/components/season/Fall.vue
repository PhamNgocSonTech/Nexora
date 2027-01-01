<script setup lang="ts">
// Petals or snow that come down on the islands and lie there for a moment. Never over the words:
// the canvas is part of the archipelago and uses its units.
const props = defineProps<{ kind: 'petal' | 'snow'; shores: Shore[] }>()

const ABOVE = 60
const COUNT = { petal: 500, snow: 500 }
const TINTS = { petal: ['#fbbf24', '#f9a8d4', '#fde047', '#f472b6'], snow: ['#ffffff'] }

type Flake = { x: number; y: number; wet: boolean; height: number; from: number; speed: number; rest: number; size: number; turn: number; spin: number; phase: number; stamp: number }

const canvas = useTemplateRef<HTMLCanvasElement>('canvas')
const calm = usePreferredReducedMotion()
let pen: CanvasRenderingContext2D | null = null
let stamps: HTMLCanvasElement[] = []
let flakes: Flake[] = []
let scale = 1
let frame = 0
let before = 0
let clock = 0
let late = 0

// Each colour is drawn once and then copied, which is far cheaper than drawing 500 shapes.
function stamp(color: string) {
  const c = Object.assign(document.createElement('canvas'), { width: 32, height: 32 })
  const g = c.getContext('2d')!
  g.fillStyle = color
  if (props.kind === 'petal') g.fill(new Path2D('M16 1C28 9 29 22 16 31 3 22 4 9 16 1Z'))
  else {
    const soft = g.createRadialGradient(16, 16, 0, 16, 16, 16)
    soft.addColorStop(0.5, color)
    soft.addColorStop(1, 'transparent')
    g.fillStyle = soft
    g.fillRect(0, 0, 32, 32)
  }
  return c
}

// Bigger islands catch more.
const land = computed(() => props.shores.filter((s) => s.corner > 0).flatMap((s) => Array<Shore>(Math.max(1, Math.round((s.half + s.corner) * 1.6))).fill(s)))
function drop(f: Partial<Flake> = {}): Flake {
  const on = land.value[Math.floor(Math.random() * land.value.length)]!
  const from = 150 + Math.random() * 120
  return Object.assign(f, landing(on, Math.random() < 0.8 ? 0.85 : 1.3), { from, height: from, rest: 0, speed: 24 + Math.random() * 20 }) as Flake
}
const make = (): Flake => {
  const f = drop({ size: (props.kind === 'petal' ? 7.5 : 4) * (0.7 + Math.random() * 0.6), turn: Math.random() * 6.3, spin: Math.random() * 2 - 1, phase: Math.random() * 6.3, stamp: Math.floor(Math.random() * stamps.length) })
  f.height *= Math.random()
  return f
}

function resize() {
  const el = canvas.value
  if (!el?.clientWidth) return
  scale = (el.clientWidth / VIEW.w) * Math.min(devicePixelRatio || 1, 1.5)
  el.width = Math.round(VIEW.w * scale)
  el.height = Math.round((VIEW.h + ABOVE) * scale)
}

function paint(at: number) {
  frame = requestAnimationFrame(paint)
  const gap = at - before
  if (gap < 14 || !pen) return
  before = at
  const dt = Math.min(0.05, gap / 1000)
  clock += dt
  late = gap > 24 && gap < 500 ? late + 1 : Math.max(0, late - 2)
  // A slow machine gets fewer, never none.
  if (late > 40) {
    late = 0
    flakes.length = Math.max(100, Math.round(flakes.length * 0.7))
  }

  pen.setTransform(1, 0, 0, 1, 0, 0)
  pen.clearRect(0, 0, pen.canvas.width, pen.canvas.height)
  for (const f of flakes) {
    let alpha = 1
    let x = f.x
    let squeeze = 1
    if (f.height > 0) {
      f.height = Math.max(0, f.height - f.speed * dt)
      x += Math.sin(clock * 1.1 + f.phase) * 13 * Math.min(1, f.height / 40)
      alpha = Math.min(1, (f.from - f.height) / 45)
      if (props.kind === 'petal') {
        f.turn += f.spin * dt
        squeeze = Math.cos(clock * 1.6 + f.phase)
      }
    } else {
      f.rest += dt
      alpha = Math.min(1, 1 - (f.rest - (f.wet ? 0.3 : 3.5)) / 1.2)
      if (alpha <= 0) {
        drop(f)
        continue
      }
    }
    const [cos, sin] = [Math.cos(f.turn) * scale, Math.sin(f.turn) * scale]
    pen.globalAlpha = alpha
    pen.setTransform(cos * squeeze, sin * squeeze, -sin, cos, (x - VIEW.x) * scale, (f.y - f.height - VIEW.y + ABOVE) * scale)
    pen.drawImage(stamps[f.stamp]!, -f.size / 2, -f.size / 2, f.size, f.size)
  }
}

function start() {
  if (frame || !pen || calm.value === 'reduce' || !land.value.length) return
  before = performance.now()
  frame = requestAnimationFrame(paint)
}
function pause() {
  cancelAnimationFrame(frame)
  frame = 0
}

useResizeObserver(canvas, resize)
useIntersectionObserver(canvas, ([entry]) => (entry?.isIntersecting ? start() : pause()))
onMounted(() => {
  pen = canvas.value?.getContext('2d') ?? null
  if (!pen) return
  stamps = TINTS[props.kind].map(stamp)
  // A phone shows the same islands four times smaller.
  if (land.value.length) flakes = Array.from({ length: COUNT[props.kind] * (innerWidth < 768 ? 0.45 : 1) }, make)
  resize()
})
onBeforeUnmount(pause)
</script>

<template>
  <canvas ref="canvas" class="fall" :style="{ top: `${(-ABOVE / VIEW.h) * 100}%`, height: `${((VIEW.h + ABOVE) / VIEW.h) * 100}%` }" />
</template>

<style scoped>
.fall {
  position: absolute;
  left: 0;
  z-index: 1350;
  width: 100%;
  pointer-events: none;
}
@media (prefers-reduced-motion: reduce) {
  .fall {
    display: none;
  }
}
</style>
