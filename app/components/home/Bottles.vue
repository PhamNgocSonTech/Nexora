<script setup lang="ts">
const props = defineProps<{ boat?: { x: number; y: number } }>()

// The first spot belongs to the golden bottle with the quote of the day.
const SPOTS: Point[] = [[18.5, 10], [10, 18.5], [-10, -19], [-15.5, -6.2], [-6.2, 6]]
const DAILY = 0
const AFLOAT = 2
const REACH = 1.7

const afloat = ref<number[]>([])
const quote = ref<Quote | null>(null)
const day = ref('')
const card = useTemplateRef<HTMLElement>('card')
let deck: Quote[] = []
let resting: number | undefined
let opener: HTMLElement | null = null

const shuffled = <T,>(list: T[]) => {
  const out = [...list]
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[out[i], out[j]] = [out[j]!, out[i]!]
  }
  return out
}
onMounted(() => (afloat.value = [DAILY, ...shuffled([1, 2, 3, 4]).slice(0, AFLOAT)]))

function open(spot: number, byHand: boolean) {
  opener = byHand ? (document.activeElement as HTMLElement) : null
  if (spot === DAILY) {
    const now = Date.now()
    quote.value = quoteOfDay(now)
    day.value = new Date(now).toLocaleDateString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh', day: 'numeric', month: 'numeric' })
  } else draw(spot)
  if (byHand) nextTick(() => card.value?.querySelector('button')?.focus())
}
function draw(spot: number) {
  day.value = ''
  if (!deck.length) deck = shuffled(QUOTES).filter((q) => q !== quote.value)
  quote.value = deck.pop()!
  // The bottle just taken drifts back somewhere else.
  const free = SPOTS.map((_, i) => i).filter((i) => !afloat.value.includes(i))
  afloat.value = afloat.value.map((i) => (i === spot ? free[Math.floor(Math.random() * free.length)]! : i))
}
function close() {
  quote.value = null
  if (opener?.isConnected) opener.focus()
}
onKeyStroke('Escape', () => quote.value && close())

watch(
  () => props.boat && [props.boat.x, props.boat.y],
  (at) => {
    if (!at || quote.value) return
    const spot = afloat.value.find((i) => Math.hypot(SPOTS[i]![0] - at[0]!, SPOTS[i]![1] - at[1]!) < REACH)
    // The golden bottle stays where it is, so a boat lying next to it must leave before it opens again.
    if (spot === undefined) resting = undefined
    else if (spot !== resting) open((resting = spot), false)
  },
)
const place = (i: number) => {
  const [x, y] = iso(...SPOTS[i]!)
  return { left: `${((x - VIEW.x) / VIEW.w) * 100}%`, top: `${((y - VIEW.y) / VIEW.h) * 100}%`, zIndex: 500 + Math.round((SPOTS[i]![0] + SPOTS[i]![1]) * 10) }
}
</script>

<template>
  <button v-for="i in afloat" :key="i" type="button" class="bottle" :class="{ gold: i === DAILY }" :style="place(i)" :aria-label="i === DAILY ? 'Vớt chai vàng, câu của hôm nay' : 'Vớt chai thư'" @click.stop="open(i, true)">
    <svg viewBox="-20 -22 40 34" aria-hidden="true" class="bob">
      <template v-if="i === DAILY">
        <radialGradient id="gold-halo">
          <stop offset="0.2" stop-color="#fde68a" stop-opacity="0.9" />
          <stop offset="1" stop-color="#fbbf24" stop-opacity="0" />
        </radialGradient>
        <circle r="24" fill="url(#gold-halo)" class="halo" />
      </template>
      <ellipse cy="5" rx="15" ry="5.5" fill="none" stroke="var(--foam)" stroke-width="1.6" opacity="0.7" />
      <g transform="rotate(-32)">
        <rect x="-11" y="-6" width="18" height="12" rx="5" class="glass" stroke-width="1.2" />
        <rect x="6" y="-3" width="6" height="6" class="glass" stroke-width="1.2" />
        <rect x="11.5" y="-3.4" width="4" height="6.8" rx="1" fill="#c98a4b" />
        <rect x="-8" y="-3.2" width="11" height="6.4" rx="1" fill="#fef3c7" />
        <path d="M-6 -1 H1 M-6 1.4 H-1" stroke="#b45309" stroke-width="1" />
      </g>
    </svg>
  </button>
  <!-- Shown outside the scene, above the rain. -->
  <Teleport defer to="#letter">
  <Transition name="unroll">
    <figure v-if="quote" ref="card" class="letter" role="dialog" aria-label="Thư trong chai" @click.stop>
      <blockquote>
        <p lang="en" class="text-lg font-semibold leading-snug">{{ quote.text }}</p>
        <p class="mt-2 leading-relaxed">{{ quote.vi }}</p>
      </blockquote>
      <figcaption class="mt-3 text-sm">{{ quote.author }}, {{ quote.source }}<template v-if="day">. Câu của ngày {{ day }}, mai sẽ có câu khác.</template></figcaption>
      <button type="button" class="done" @click="close">Thả chai lại</button>
    </figure>
  </Transition>
  </Teleport>
</template>

<style scoped>
.bottle {
  position: absolute;
  width: max(7%, 44px);
  transform: translate(-50%, -60%);
  cursor: pointer;
}
.bottle:hover svg {
  scale: 1.18;
}
.bob {
  display: block;
  width: 100%;
  overflow: visible;
  transition: scale 250ms;
  animation: bob 3.2s ease-in-out infinite alternate;
}
.glass {
  fill: #a7f3d0;
  fill-opacity: 0.75;
  stroke: #ecfdf5;
}
.gold {
  width: max(8.5%, 50px);
}
.gold .glass {
  fill: #fbbf24;
  fill-opacity: 0.9;
  stroke: #fef3c7;
}
.halo {
  opacity: 0.6;
  animation: halo 2.4s ease-in-out infinite alternate;
}
.letter {
  pointer-events: auto;
  width: min(100%, 27rem);
  border-radius: 0.9rem;
  background: #fbf1d8;
  padding: 1.2rem 1.35rem;
  color: #3b2508;
  box-shadow: 0 22px 48px rgb(2 6 23 / 0.5);
  cursor: auto;
}
.done {
  margin-top: 0.8rem;
  min-height: 2.5rem;
  border-radius: 0.55rem;
  background: #3b2508;
  padding: 0 0.95rem;
  font-size: 0.875rem;
  font-weight: 500;
  color: #fbf1d8;
}
.done:hover {
  background: #5b3a10;
}
.unroll-enter-active {
  transition: clip-path 450ms cubic-bezier(0.16, 1, 0.3, 1), opacity 200ms;
}
.unroll-leave-active {
  transition: opacity 160ms;
}
.unroll-enter-from {
  clip-path: inset(45% 0 45% 0 round 0.9rem);
  opacity: 0;
}
.unroll-enter-to {
  clip-path: inset(-20% round 0.9rem);
}
.unroll-leave-to {
  opacity: 0;
}
@keyframes halo {
  from { opacity: 0.35; }
  to { opacity: 0.8; }
}
@keyframes bob {
  from { transform: translateY(2px) rotate(-5deg); }
  to { transform: translateY(-3px) rotate(5deg); }
}
@media (prefers-reduced-motion: reduce) {
  .bob, .halo {
    animation: none;
  }
  .unroll-enter-from {
    clip-path: none;
  }
}
</style>
