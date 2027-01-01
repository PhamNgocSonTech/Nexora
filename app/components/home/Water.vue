<script setup lang="ts">
// The sea of the front page on the graphics card. Until it has painted, and wherever it cannot, the
// page keeps the waves drawn in CSS.
const props = defineProps<{
  shores?: Shore[]
  // The islands lean with the pointer, and the sea has to lean with them.
  world?: HTMLElement | null
  boats: Record<string, SeaBoat>
  // Changes when the colours do.
  mood: string
}>()
const emit = defineEmits<{ painted: [on: boolean] }>()

const canvas = useTemplateRef<HTMLCanvasElement>('canvas')
const probes = useTemplateRef<HTMLElement[]>('probes')
const ready = ref(false)
const calm = usePreferredReducedMotion()
const html = typeof document === 'undefined' ? undefined : document.documentElement

let sea: Sea | undefined
let frame = 0
let visible = true

const now = new Float32Array(MAX_SHORES * 4)
const goal = new Float32Array(MAX_SHORES * 4)
const wakes = new Float32Array(MAX_WAKES * 3).fill(1)
const colors = Object.fromEntries(SEA_COLORS.map((k) => [k, [0, 0, 0]])) as unknown as Record<SeaColor, Rgb>
const wanted = structuredClone(colors)

// Lets the browser work out variables and color-mix(), then reads the result as plain numbers.
const pixel = typeof document === 'undefined' ? null : Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d', { willReadFrequently: true })
function readColors() {
  probes.value?.forEach((el) => {
    pixel!.fillStyle = getComputedStyle(el).color
    pixel!.fillRect(0, 0, 1, 1)
    const [r, g, b] = pixel!.getImageData(0, 0, 1, 1).data
    wanted[el.dataset.color as SeaColor] = [r! / 255, g! / 255, b! / 255]
  })
}

// Fewer pixels when frames come late; the picture is soft, so it hardly shows.
const SHARPNESS = [1, 0.7, 0.5]
let level = 0
function resize() {
  const el = canvas.value
  if (!el) return
  const r = el.getBoundingClientRect()
  // A phone draws everything smaller, so thin lines need its finer pixels.
  const k = SHARPNESS[level]! * (r.width < 768 ? Math.min(devicePixelRatio || 1, 1.75) : 1)
  el.width = Math.max(1, Math.round(r.width * k))
  el.height = Math.max(1, Math.round(r.height * k))
}

const ease = (from: Float32Array | number[], to: ArrayLike<number>, k: number) => {
  for (let i = 0; i < from.length; i++) from[i]! += (to[i]! - from[i]!) * k
}

const trail = new Map<string, Point>()
let slot = 0
function leaveWakes(dt: number) {
  for (let i = 2; i < wakes.length; i += 3) wakes[i] = Math.min(1, wakes[i]! + dt * 0.5)
  for (const b of Object.values(props.boats)) {
    const last = trail.get(b.id)
    if (last && Math.hypot(b.x - last[0], b.y - last[1]) < 0.55) continue
    trail.set(b.id, [b.x, b.y])
    if (!last) continue
    wakes.set([b.x, b.y, 0], slot * 3)
    slot = (slot + 1) % MAX_WAKES
  }
}

let before = 0
let clock = 0
let late = 0
function paint(at: number) {
  frame = requestAnimationFrame(paint)
  // Water does not need more than 60 pictures a second.
  if (at - before < 14 || !sea || !props.world) return
  const gap = at - before
  const dt = Math.min(0.05, gap / 1000)
  before = at
  clock += dt

  // A few late frames in a row, not one hiccup.
  late = gap > 24 && gap < 500 ? late + 1 : Math.max(0, late - 2)
  if (late > 45) {
    late = 0
    if (level < SHARPNESS.length - 1) {
      level++
      resize()
    } else if (gap > 50) return stop()
  }

  const k = ready.value ? 1 - Math.exp(-dt * 5) : 1
  packShores(props.shores ?? [], goal)
  ease(now, goal, k)
  for (const c of SEA_COLORS) ease(colors[c], wanted[c], k)
  leaveWakes(dt)

  const box = canvas.value!.getBoundingClientRect()
  const world = props.world.getBoundingClientRect()
  const s = canvas.value!.width / box.width
  const scale = (world.width / VIEW.w) * s
  sea.draw([(world.left - box.left) * s - VIEW.x * scale, (world.top - box.top) * s - VIEW.y * scale, scale], clock, now, wakes, colors)
  if (!ready.value) {
    ready.value = true
    emit('painted', true)
  }
}

function start() {
  if (frame || !visible || calm.value === 'reduce' || !canvas.value) return
  sea ??= createSea(canvas.value)
  if (!sea) return
  before = performance.now()
  frame = requestAnimationFrame(paint)
}
function pause() {
  cancelAnimationFrame(frame)
  frame = 0
}
// For good: back to the drawn waves.
function stop() {
  pause()
  ready.value = false
  visible = false
  emit('painted', false)
}

useResizeObserver(canvas, resize)
useIntersectionObserver(canvas, ([entry]) => {

  visible = entry?.isIntersecting ?? true
  if (visible) start()
  else pause()
})
watch(calm, (v) => (v === 'reduce' ? stop() : undefined))
watch(() => props.mood, readColors, { flush: 'post' })
// The theme is a class on <html>, and may follow the device without anyone here knowing.
useMutationObserver(html, readColors, { attributes: true, attributeFilter: ['class', 'data-season'] })
onMounted(() => {
  resize()
  readColors()
  start()
})
onBeforeUnmount(() => {
  pause()
  sea?.dispose()
})
</script>

<template>
  <div class="water" :class="{ ready }" aria-hidden="true">
    <canvas ref="canvas" @webglcontextlost.prevent="stop" />
    <i v-for="c in SEA_COLORS" :key="c" ref="probes" :data-color="c" :style="{ color: `var(--${c})` }" />
  </div>
</template>

<style scoped>
.water,
canvas {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}
.water {
  pointer-events: none;
  opacity: 0;
}
.ready {
  opacity: 1;
}
i {
  display: none;
}
</style>
