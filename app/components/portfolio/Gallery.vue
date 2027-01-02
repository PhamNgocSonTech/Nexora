<script setup lang="ts">
// Nuxt's scanner misses this one export, so it is imported by hand.
import { units } from '~/utils/gallery'

const props = defineProps<{ items: PortfolioItem[]; posts?: { slug: string; title: string }[] }>()

const NARROW = '(max-width: 767px)'
const LAST = CORNERS.length - 1

const bySlug = computed(() => new Map(props.items.map((i) => [i.slug, i])))
const corners = computed(() =>
  CORNERS.map((c, n) => ({
    ...c,
    n,
    hangings: c.hangings.flatMap((h) => {
      const item = h.slug ? bySlug.value.get(h.slug) : undefined
      if (h.slug && !item) return []
      return [{ ...h, name: item?.title ?? h.title!, date: item?.year ?? h.year, image: item?.imageUrl, place: hang(n, h.side, h.u, h.z, h.w, h.h) }]
    }),
  })),
)
const buddio = computed(() => bySlug.value.get(PLINTH.slug))
const buddioIsland = islandOf(PLINTH.slug)

const faces = roomFaces()
const { arriving, opened } = useGalleryDoor()

const room = useTemplateRef<HTMLElement>('room')
const frame = useTemplateRef<HTMLElement>('frame')
const stage = useTemplateRef<HTMLElement>('stage')
const visible = ref(true)
useIntersectionObserver(room, ([entry]) => {
  visible.value = entry?.isIntersecting ?? true
})

const calm = useCalm()
// The corner in front of the camera, or -1 for the whole room.
const at = ref(cornerOf(opened.value))
const narrow = ref(false)
const camera = ref<{ transform: string; scale: number }>()
// Off for the first placement, so a visitor coming back is already where they left.
const gliding = ref(false)
const shown = computed(() => corners.value[at.value])
const story = computed(() => shown.value ?? (narrow.value ? corners.value[0] : undefined))

function aim() {
  const [r, f, s] = [room.value, frame.value, stage.value]
  if (!r || !f || !s || narrow.value || at.value < 0) {
    camera.value = undefined
    return
  }
  const unit = s.offsetWidth / STAGE.w
  const left = r.clientWidth * 0.37
  const area = { w: r.clientWidth * 0.98 - left, h: r.clientHeight - 104 }
  const scale = Math.min(area.w / 290, area.h / 268) / unit
  const x = left + area.w / 2 - f.offsetLeft - s.offsetLeft - cornerX(at.value) * unit * scale
  const y = 12 + area.h / 2 - f.offsetTop - s.offsetTop - 140 * unit * scale
  camera.value = { transform: `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) scale(${scale.toFixed(4)})`, scale }
}

function look(n: number) {
  if (narrow.value) {
    const f = frame.value
    if (f) f.scrollTo({ left: scrollFor(n), behavior: calm.value ? 'auto' : 'smooth' })
    return
  }
  gliding.value = true
  at.value = n
}

const scrollFor = (n: number) => {
  const s = stage.value!
  return (cornerX(n) / STAGE.w) * s.offsetWidth - frame.value!.clientWidth / 2
}
function onScroll() {
  if (!narrow.value || !frame.value || !stage.value) return
  const step = scrollFor(1) - scrollFor(0)
  at.value = Math.min(LAST, Math.max(0, Math.round(frame.value.scrollLeft / step)))
}

watch(at, aim)
useResizeObserver(room, () => measure())
function measure() {
  const was = narrow.value
  narrow.value = window.matchMedia(NARROW).matches
  if (was && !narrow.value) at.value = -1
  aim()
}

onMounted(() => {
  const start = at.value
  measure()
  if (narrow.value) {
    at.value = Math.max(0, start)
    frame.value?.scrollTo({ left: scrollFor(at.value) })
  }
  if (arriving.value) setTimeout(() => (arriving.value = false), 900)
})
onBeforeUnmount(() => (arriving.value = false))

// Tabbing through the paintings walks the camera along the wall.
function follow(e: FocusEvent, n: number) {
  if (!narrow.value && (e.target as Element).matches(':focus-visible')) look(n)
}
function onKey(e: KeyboardEvent) {
  if (e.ctrlKey || e.metaKey || e.altKey || narrow.value || at.value < 0) return
  if (e.key === 'Escape') look(-1)
  else if (e.key === 'ArrowRight') look(Math.min(LAST, at.value + 1))
  else if (e.key === 'ArrowLeft') look(Math.max(0, at.value - 1))
  else return
  e.preventDefault()
  if ((e.target as Element).closest('.bar')) nextTick(() => room.value?.querySelector<HTMLElement>('.bar [aria-pressed="true"]')?.focus())
}
const open = (e: MouseEvent, slug?: string) => {
  if (!e.metaKey && !e.ctrlKey && !e.shiftKey) opened.value = slug ?? null
}

const label = (h: { name: string; date?: number | null; note: string }) => `${h.name}${h.date ? `, ${h.date}` : ''}. ${h.note}`
</script>

<template>
  <section
    ref="room"
    class="room dark-scene"
    :class="{ near: at >= 0, gliding, arriving, paused: !visible }"
    :style="{ '--back': camera ? 1 / camera.scale : 1 }"
    aria-label="Phòng tranh"
    @keydown="onKey"
  >
    <div class="waves" aria-hidden="true" />

    <div class="intro" :inert="!narrow && at >= 0">
      <slot />
    </div>

    <div ref="frame" class="frame" @scroll.passive="onScroll">
      <div ref="stage" class="stage" :style="{ width: units(STAGE.w), height: units(STAGE.h), transform: camera?.transform }">
        <span v-for="c in corners" :key="c.key" class="stop" :style="{ left: units(cornerX(c.n)) }" />
        <svg :viewBox="`${STAGE.x} ${STAGE.y} ${STAGE.w} ${STAGE.h}`" class="walls" aria-hidden="true">
          <defs>
            <linearGradient id="spot" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stop-color="#ffe9b0" stop-opacity="0.55" />
              <stop offset="1" stop-color="#ffe9b0" stop-opacity="0" />
            </linearGradient>
            <radialGradient id="pool">
              <stop offset="0" stop-color="#ffd27a" stop-opacity="0.75" />
              <stop offset="1" stop-color="#ffd27a" stop-opacity="0" />
            </radialGradient>
          </defs>
          <polygon :points="shoreline(3)" class="shelf" opacity="0.22" />
          <polygon :points="shoreline(1.7)" class="shelf" opacity="0.4" />
          <polygon :points="shoreline(0.8)" class="foam" />
          <polygon v-for="(f, i) in faces" :key="i" :points="f.p" :class="f.lit ? 'face lit' : 'face'" :style="f.lit ? undefined : `--f:${f.f}`" />
          <g class="pools">
            <g v-for="([x, y], n) in lampGlows()" :key="n" :transform="planeAt(x, y, 0)"><circle r="2.2" fill="url(#pool)" /></g>
          </g>
          <g v-for="c in corners" :key="c.key">
            <polygon v-for="side in (['l', 'r'] as const)" :key="side" :points="spotOf(c.n, side)" fill="url(#spot)" class="spot" />
            <g v-if="c.thread" class="thread" :class="{ lively: at === c.n }">
              <polyline :points="threadOf(c.n).line" />
              <polyline :points="threadOf(c.n).line" class="pulse" />
              <polygon :points="threadOf(c.n).tip" />
            </g>
          </g>
        </svg>

        <div v-for="c in corners" :key="c.key" class="corner" @focusin="follow($event, c.n)">
          <!-- The whole corner brings the camera closer; the button below does the same for keyboards. -->
          <span class="approach" :style="{ left: units(cornerX(c.n) - 133), width: units(266) }" @click="look(c.n)" />
          <ul :aria-label="c.name">
            <li v-for="h in c.hangings" :key="h.key">
              <NuxtLink
                :to="h.to"
                :aria-label="label(h)"
                class="painting"
                :class="{ now: h.date === 2026 }"
                :style="{ ...h.place, viewTransitionName: h.slug && h.slug === opened ? 'painting' : undefined }"
                @click="open($event, h.slug)"
              >
                <PortfolioPainting :hanging="h" :image="h.image" :posts="posts" :alive="visible && at === c.n" />
              </NuxtLink>
              <span class="tag" :style="{ left: `calc(${h.place.left} + ${h.place.width} * 0.433)`, top: h.place.top, '--drop': units(h.side === 'l' ? -h.w * 5.5 : h.w * 5.5) }" aria-hidden="true">
                {{ h.name }}<template v-if="h.date">, {{ h.date }}</template>
              </span>
            </li>
            <li v-if="c.n === 0">
              <NuxtLink
                :to="DESK.to"
                aria-label="Xem CV của Sơn"
                class="sheet"
                :style="{ ...deskSheet(), viewTransitionName: opened === DESK.key ? 'painting' : undefined }"
                @click="open($event, DESK.key)"
              >
                <span aria-hidden="true">CV</span>
              </NuxtLink>
              <span class="tag" :style="{ left: deskSheet().left, top: deskSheet().top, '--drop': '0px' }" aria-hidden="true">Xem CV của tôi</span>
            </li>
            <li v-if="c.n === LAST && buddio">
              <NuxtLink
                :to="PLINTH.to"
                :aria-label="label({ name: buddio.title, date: buddio.year, note: PLINTH.note })"
                class="model"
                :style="{ ...plinthTop(), viewTransitionName: opened === PLINTH.slug ? 'painting' : undefined }"
                @click="open($event, PLINTH.slug)"
              >
                <HomeIslandArt :island="buddioIsland" :class="{ still: !visible || at !== LAST }" />
              </NuxtLink>
              <span class="tag" :style="{ ...plinthTop(), '--drop': units(-68) }" aria-hidden="true">{{ buddio.title }}, {{ buddio.year }}</span>
            </li>
          </ul>
        </div>
      </div>
    </div>

    <div v-if="story" :key="story.key" class="story">
      <h2>{{ story.title }}</h2>
      <p class="lead">{{ story.text }}</p>
      <dl v-if="story.thread">
        <div v-for="h in story.hangings" :key="h.key">
          <dt><span class="tabular">{{ h.date }}</span> {{ h.name }}</dt>
          <dd>{{ h.note }}</dd>
        </div>
      </dl>
    </div>

    <div class="bar">
      <button v-if="at >= 0" type="button" class="whole" @click="look(-1)">
        <Icon name="lucide:zoom-out" class="h-4 w-4" />
        Toàn cảnh
      </button>
      <ul>
        <li v-for="c in corners" :key="c.key">
          <button type="button" :aria-pressed="at === c.n" @click="look(c.n)">{{ c.name }}</button>
        </li>
      </ul>
    </div>
  </section>
</template>

<style scoped>
.room {
  --glide: 900ms cubic-bezier(0.22, 1, 0.36, 1);
  position: relative;
  height: calc(100svh - 3.5rem);
  min-height: 38rem;
  /* A tall tablet would leave the wall lost in open sea. */
  max-height: max(38rem, 100vw);
  overflow: clip;
  /* The sea goes on behind the floating header. */
  box-shadow: 0 calc(-3.5rem - 1px) var(--sea-far);
  background: radial-gradient(70rem 40rem at 56% 66%, var(--sea), var(--sea-far) 82%);
}
/* Keeps the words readable over whichever wall slides behind them. */
.room::after {
  content: '';
  position: absolute;
  inset: 0;
  z-index: 2;
  background: linear-gradient(90deg, var(--sea-far) 35%, transparent 51%);
  opacity: 0;
  transition: opacity 500ms;
  pointer-events: none;
}
.near::after {
  opacity: 1;
}

.intro {
  position: relative;
  z-index: 3;
  pointer-events: none;
  transition: opacity 350ms, translate 600ms cubic-bezier(0.22, 1, 0.36, 1);
}
.intro :deep(a) {
  pointer-events: auto;
}

/* Quieter than at sea: there are words in front of it. */
.room .waves {
  opacity: 0.14;
}

/* The font size is the scale of the room: 1em is a hundred of its units. */
.frame {
  position: absolute;
  inset: 13.5rem 0 5.5rem;
  z-index: 1;
  display: grid;
  place-items: center;
  container-type: size;
}
.stage {
  position: relative;
  flex: none;
  font-size: min(100cqw / 11.1, 100cqh / 3.5);
  transform-origin: 0 0;
}
.gliding .stage {
  transition: transform var(--glide);
}
.arriving .stage {
  animation: descend 850ms cubic-bezier(0.22, 1, 0.36, 1) backwards;
}
.arriving .intro,
.arriving .bar {
  animation: settle 500ms 350ms ease-out backwards;
}
.walls {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  overflow: visible;
}
.stop {
  position: absolute;
  top: 0;
  width: 1px;
  height: 1px;
}

.face {
  --paint: color-mix(in oklab, var(--f), var(--amb) calc(var(--amb-amt) * 0.7));
  fill: var(--paint);
  stroke: var(--paint);
  stroke-width: 0.6;
  stroke-linejoin: round;
}
.lit {
  --paint: var(--lit);
}
.shelf {
  fill: var(--shelf);
}
.foam {
  fill: none;
  stroke: var(--foam);
  stroke-width: 2;
  opacity: 0.7;
}
.pools {
  opacity: var(--glow);
}
.spot {
  opacity: calc(0.35 + var(--glow) * 0.55);
}
.thread {
  fill: #fbbf24;
}
.thread polyline {
  fill: none;
  stroke: #fbbf24;
  stroke-width: 2;
  stroke-linejoin: round;
}
.thread .pulse {
  stroke: #fffbeb;
  stroke-width: 2.4;
  stroke-linecap: round;
  stroke-dasharray: 5 60;
  opacity: 0;
}
.lively .pulse {
  opacity: 1;
  animation: pulse 2.4s linear infinite;
}

.approach {
  position: absolute;
  top: 0;
  height: 100%;
  cursor: zoom-in;
}
.painting {
  position: absolute;
  padding: 0.03em;
  background: #94a3b8;
  transform-origin: 0 0;
  box-shadow: 0.02em 0.06em 0.09em rgb(4 6 20 / 0.45);
  transition: background-color 200ms;
  /* The frame grows outwards, so the picture keeps its place on the wall. */
  margin: -0.03em;
  box-sizing: content-box;
}
.now {
  background: #e0a83a;
}
.painting:hover,
.painting:focus-visible {
  background: #fde68a;
}
.painting:focus-visible,
.sheet:focus-visible,
.model:focus-visible {
  outline: 0.03em solid #fff;
  outline-offset: 0.02em;
}
/* The CV, standing on the desk: a page with a heading and lines of text. */
.sheet {
  position: absolute;
  transform-origin: 0 0;
  border-radius: 0.01em;
  background:
    linear-gradient(#047857, #047857) 0.035em 0.17em / 0.13em 0.014em no-repeat,
    repeating-linear-gradient(#cbd5e1 0 0.01em, transparent 0.01em 0.03em) 0.035em 0.21em / 0.235em 0.17em no-repeat,
    #fff;
  box-shadow: 0.015em 0.02em 0.05em rgb(4 6 20 / 0.4);
  transition: background-color 200ms;
}
.sheet span {
  position: absolute;
  left: 0.25em;
  top: 0.1em;
  font-size: 0.13em;
  font-weight: 700;
  line-height: 1.15;
  letter-spacing: -0.02em;
  color: #047857;
}
.sheet:hover {
  background-color: #fef3c7;
}
.model {
  position: absolute;
  width: 0.96em;
  /* The model's ground sits 62.2% down its drawing. */
  transform: translate(-50%, -58%);
}
.still :deep(*) {
  animation-play-state: paused;
}

.tag {
  position: absolute;
  z-index: 1;
  translate: 0 var(--drop);
  transform: translate(-50%, -130%) scale(var(--back));
  transform-origin: 50% 100%;
  white-space: nowrap;
  border-radius: 8px;
  padding: 4px 10px;
  font-size: 14px;
  font-weight: 600;
  background: rgb(4 10 28 / 0.92);
  color: #fff;
  opacity: 0;
  pointer-events: none;
  transition: opacity 180ms;
}
a:hover + .tag,
a:focus-visible + .tag {
  opacity: 1;
}

.story {
  position: absolute;
  z-index: 3;
  left: max(2rem, calc(37% - 25rem));
  top: 50%;
  width: min(27%, 23rem);
  translate: 0 calc(-50% - 1.5rem);
  animation: tell 600ms 150ms cubic-bezier(0.22, 1, 0.36, 1) backwards;
}
.story h2 {
  font-size: clamp(1.75rem, 2.9vw, 2.75rem);
  line-height: 1.1;
  color: #f8fafc;
}
.lead {
  margin-top: 1rem;
  line-height: 1.6;
  color: #e2e8f0;
}
.story dl {
  margin-top: 1.5rem;
  display: grid;
  gap: 1rem;
}
.story dt {
  font-weight: 600;
  color: #fff;
}
.story dt span {
  margin-right: 0.35rem;
  color: rgb(var(--accent-hi));
}
.story dd {
  margin-top: 0.15rem;
  font-size: 0.9375rem;
  line-height: 1.5;
  color: #e2e8f0;
}
.bar {
  position: absolute;
  z-index: 4;
  inset: auto 0 1.5rem;
  display: flex;
  justify-content: center;
}
.bar ul {
  display: grid;
  width: 96.1%;
  grid-template-columns: repeat(4, 1fr);
  justify-items: center;
}
.near .bar ul {
  display: flex;
  width: auto;
  gap: 0.35rem;
}
.bar button {
  display: inline-flex;
  min-height: 2.75rem;
  align-items: center;
  gap: 0.5rem;
  border-radius: 0.6rem;
  background: rgb(4 10 28 / 0.78);
  padding: 0 1rem;
  font-size: 0.9375rem;
  font-weight: 500;
  white-space: nowrap;
  color: #f1f5f9;
  transition: background-color 200ms;
}
.bar button:hover {
  background: rgb(4 10 28 / 0.96);
}
.bar button[aria-pressed='true'] {
  background: rgb(var(--accent));
  color: rgb(2 6 23);
}
.bar .whole {
  margin-right: 0.35rem;
}

@media (max-width: 900px) {
  .bar button {
    padding: 0 0.7rem;
    font-size: 0.8125rem;
  }
}
@media (min-width: 768px) {
  .near .intro {
    opacity: 0;
    translate: 0 -1rem;
    visibility: hidden;
    transition: opacity 250ms, translate 400ms, visibility 0s 250ms;
  }
}

/* On a phone the wall is swiped, one corner at a time. */
@media (max-width: 767px) {
  .room {
    display: flex;
    height: auto;
    min-height: 0;
    max-height: none;
    flex-direction: column;
    padding-bottom: 2.5rem;
    background: linear-gradient(var(--sea-far), var(--sea) 40%, var(--sea-far) 64%);
  }
  .room::after {
    display: none;
  }
  .frame {
    position: relative;
    inset: auto;
    display: block;
    place-items: start;
    height: 128vw;
    margin-top: 0.5rem;
    overflow: auto hidden;
    scroll-snap-type: x mandatory;
    scrollbar-width: none;
    overscroll-behavior-x: contain;
  }
  .frame::-webkit-scrollbar {
    display: none;
  }
  .stage {
    font-size: calc(100cqw / 2.8);
    overflow: hidden;
  }
  .stop {
    scroll-snap-align: center;
  }
  .approach,
  .bar .whole {
    display: none;
  }
  .bar {
    position: static;
    order: 1;
    padding: 0 1.25rem;
  }
  .bar ul,
  .near .bar ul {
    display: grid;
    width: 100%;
    grid-template-columns: 1fr 1fr;
    gap: 0.5rem;
  }
  .bar button {
    width: 100%;
    justify-content: center;
    padding: 0 0.5rem;
    font-size: 0.875rem;
  }
  .bar li {
    width: 100%;
  }
  .story {
    position: static;
    order: 2;
    width: auto;
    min-height: 19rem;
    padding: 1.75rem 1.25rem 0;
    translate: none;
  }
}

.paused :deep(*) {
  animation-play-state: paused !important;
}

@keyframes descend {
  from { transform: translate(-60%, -70%) scale(2.2); opacity: 0; }
}
@keyframes tell {
  from { opacity: 0; transform: translateY(14px); }
}
@keyframes settle {
  from { opacity: 0; }
}
@keyframes pulse {
  from { stroke-dashoffset: 5; }
  to { stroke-dashoffset: -60; }
}

@media (prefers-reduced-motion: reduce) {
  .gliding .stage,
  .intro,
  .room::after {
    transition: none !important;
  }
  .lively .pulse,
  .story,
  .arriving .stage,
  .arriving .intro,
  .arriving .bar {
    animation: none;
  }
}
</style>
