<script setup lang="ts">
import { NuxtLink } from '#components'

const props = defineProps<{ world?: World; harbor?: HarborControls; eras?: Era[]; step?: number; season?: Season | null }>()

// Where the time machine stands. Without one, everything is as it is today.
const era = computed(() => props.eras?.[props.step ?? props.eras.length - 1])
const reached = (slug: string) => {
  const at = props.eras?.findIndex((e) => e.slug === slug) ?? -1
  return at < 0 || (props.step ?? Infinity) >= at
}
const modern = computed(() => reached('nexora'))
const stands = (key: IslandKey) => key === 'core' || (key === 'buddio' ? reached('buddio') : modern.value)
const rank = computed<Rank>(() => (era.value ? rankOf(era.value.level) : 4))
const world = computed<World>(() => ({ ...(props.world ?? QUIET_WORLD), rank: rank.value }))

// Labels above the island, where the one in front would cover them below. Value: their lower edge.
const TAG_ABOVE: Partial<Record<IslandKey, string>> = { core: '10%', crm: '17%', portfolio: '14%', playground: '18%', learn: '30%' }
const pct = (n: number, of: number) => `${(n / of) * 100}%`

// Things further down the screen are nearer. Visitors' boats use the same scale.
const depth = (sum: number) => 500 + Math.round(sum * 10)

const all = [CORE, ...ISLANDS]
  .map((island) => {
    const [cx, cy] = iso(island.x, island.y)
    return {
      ...island,
      cx,
      cy,
      style: {
        left: pct(cx - 160 - VIEW.x, VIEW.w),
        top: pct(cy - 230 - VIEW.y, VIEW.h),
        width: pct(320, VIEW.w),
        zIndex: depth(island.x + island.y),
        '--delay': `${Math.hypot(island.x, island.y) * 18}ms`,
      },
    }
  })
  .sort((a, b) => a.x + a.y - (b.x + b.y))

// Painter's order: the far lanes run behind the harbour, the near ones in front of it.
const rows = [
  { isles: all.filter((i) => i.x + i.y < 0), sides: [0, 3] as const, lane: depth(-6.2) },
  { isles: all.filter((i) => i.x + i.y === 0), sides: [1, 2] as const, lane: depth(6.2) },
  { isles: all.filter((i) => i.x + i.y > 0), sides: [] as const, lane: 0 },
]
// How small earlier projects get once they move to the edge.
const ISLET_SIZE = 0.42
const BOATS = ['#fb7185', '#fbbf24', '#38bdf8']

const past = computed(() =>
  PAST.flatMap((p) => {
    const e = props.eras?.find((x) => x.slug === p.slug)
    if (!e) return []
    const [sx, sy] = iso(...p.slot)
    const [rx, ry] = iso(...p.rest)
    return [
      {
        ...p,
        title: e.title,
        year: e.year,
        far: depth(p.slot[0] + p.slot[1]),
        near: depth(p.rest[0] + p.rest[1]),
        dx: `${((rx - sx) / VIEW.w) * 100}cqw`,
        dy: `${((ry - sy) / VIEW.w) * 100}cqw`,
        style: {
          left: pct(sx - 160 - VIEW.x, VIEW.w),
          top: pct(sy - 230 - VIEW.y, VIEW.h),
          width: pct(320, VIEW.w),
        },
      },
    ]
  }),
)

// The coastline as it is right now, for the painted sea and for what falls on the islands.
const shores = computed(() => [
  ...all.map((i) => {
    const s = shoreOf(i.key, world.value)
    return stands(i.key) ? s : sunk(s)
  }),
  ...past.value.map((p) => {
    const s = isletShore(p.slug, modern.value ? p.rest : p.slot, modern.value ? ISLET_SIZE : 1)
    return reached(p.slug) ? s : sunk(s)
  }),
])

const scene = useTemplateRef<HTMLElement>('scene')
const visible = ref(true)
useIntersectionObserver(scene, ([entry]) => {
  visible.value = entry?.isIntersecting ?? true
})

const calm = usePreferredReducedMotion()
const tilt = (e: PointerEvent) => {
  const el = scene.value
  if (!el || e.pointerType !== 'mouse' || calm.value === 'reduce') return
  const r = el.getBoundingClientRect()
  el.style.setProperty('--mx', String((e.clientX - r.left) / r.width - 0.5))
  el.style.setProperty('--my', String((e.clientY - r.top) / r.height - 0.5))
}

const waters = useTemplateRef<HTMLElement>('waters')
function sail(e: MouseEvent) {
  const el = waters.value
  if (!props.harbor || !modern.value || !el || (e.target as Element).closest('.link, .toy')) return
  const r = el.getBoundingClientRect()
  const sx = ((e.clientX - r.left) / r.width) * VIEW.w + VIEW.x
  const sy = ((e.clientY - r.top) / r.height) * VIEW.h + VIEW.y
  const across = sx / (UNIT * 0.866)
  const down = sy / (UNIT * 0.5)
  props.harbor.sailTo([(down + across) / 2, (down - across) / 2])
}
const buoy = computed(() => {
  const at = props.harbor?.target.value
  if (!at) return undefined
  const [x, y] = iso(...at)
  return { left: pct(x - VIEW.x, VIEW.w), top: pct(y - VIEW.y, VIEW.h), zIndex: depth(at[0] + at[1]) - 1 }
})

const route = useRoute()
const emit = defineEmits<{ depart: [] }>()
const { arriving, opened } = useGalleryDoor()
const flight = ref<{ key: IslandKey; origin: string; entering: boolean; dx: string; dy: string } | null>(null)

// Resolves early when the visitor would rather not watch.
const watching = (ms: number) =>
  new Promise<void>((done) => {
    const stop = () => {
      clearTimeout(timer)
      removeEventListener('pointerdown', stop, true)
      removeEventListener('keydown', stop, true)
      done()
    }
    const timer = setTimeout(stop, ms)
    addEventListener('pointerdown', stop, true)
    addEventListener('keydown', stop, true)
  })

async function visit(key: IslandKey) {
  const island = all.find((i) => i.key === key)
  if (!island?.to || flight.value) return
  const entering = key === 'portfolio'
  if (entering) opened.value = null
  if (calm.value !== 'reduce') {
    const across = (island.cx - VIEW.x) / VIEW.w
    const down = (island.cy - (entering ? 62 : 40) - VIEW.y) / VIEW.h
    const r = scene.value!.getBoundingClientRect()
    flight.value = {
      key,
      origin: `${across * 100}% ${down * 100}%`,
      entering,
      // Brings the open roof to the middle of the screen.
      dx: `${innerWidth / 2 - r.left - across * r.width}px`,
      dy: `${innerHeight / 2 - r.top - down * r.height}px`,
    }
    emit('depart')
    preloadRouteComponents(island.to)
    await watching(entering ? 1000 : 420)
    arriving.value = entering
  }
  // Keeps a previewed sky (`?sky=`) on the way in.
  await navigateTo({ path: island.to, query: route.query.sky ? { sky: route.query.sky } : undefined })
}
defineExpose({ visit, shores, waters })

// The blocks on the building site fall over, and the workers put them back.
const toppled = ref(false)
const { start: rebuild, stop: wait } = useTimeoutFn(() => (toppled.value = false), 3200, { immediate: false })
function topple() {
  toppled.value = !toppled.value
  if (toppled.value) rebuild()
  else wait()
}

// Listens on capture: the link itself would otherwise navigate first.
function fly(e: MouseEvent, island: (typeof all)[number]) {
  if (!island.to || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
  e.preventDefault()
  visit(island.key)
}
</script>

<template>
  <div
    ref="scene"
    class="scene relative mx-auto w-full"
    :class="{ paused: !visible, flying: flight && !flight.entering, entering: flight?.entering }"
    :style="{ aspectRatio: `${VIEW.w} / ${VIEW.h}`, transformOrigin: flight?.origin, '--fly-x': flight?.dx, '--fly-y': flight?.dy }"
    @pointermove="tilt"
    @click="sail"
  >
    <div ref="waters" class="world dark-scene absolute inset-0" :class="{ navigable: harbor?.me.value }">
      <template v-for="(row, n) in rows" :key="n">
        <component
          :is="i.to ? NuxtLink : i.key === 'playground' ? 'button' : 'div'"
          v-for="i in row.isles"
          :key="i.key"
          :to="i.to"
          :type="i.key === 'playground' ? 'button' : undefined"
          class="isle absolute"
          :class="{ link: i.to, toy: i.key === 'playground', sunk: !stands(i.key) }"
          :inert="!stands(i.key)"
          :style="i.style"
          @click.capture="i.key === 'playground' ? topple() : fly($event, i)"
        >
          <span class="rise block">
            <Transition name="grow" mode="out-in">
              <HomeIslandArt :key="i.key === 'core' ? rank : i.key" :island="i" :world="world" :open="flight?.entering && i.key === 'portfolio'" :toppled="toppled && i.key === 'playground'" water class="art" :class="{ 'season-isle': season }">
                <LazySeasonIsland v-if="season && (i.key !== 'core' || rank === 4)" :season="season.key" :island="i.key" />
              </HomeIslandArt>
            </Transition>
          </span>
          <span
            class="tag"
            :class="{ above: TAG_ABOVE[i.key], quiet: i.key === 'core' && !modern }"
            :style="{ '--c': i.color, '--edge': TAG_ABOVE[i.key] }"
          >
            <span class="block">
              {{ i.key === 'core' ? (modern ? 'Nexora' : `Cấp ${era!.level}`) : i.name }}
              <span v-if="i.state === 'building'" class="hidden font-normal text-slate-300 sm:inline">đang xây</span>
            </span>
            <span class="fact">{{ i.key === 'core' && !modern ? RANKS[rank] : islandFact(i, world) }}{{ i.key === 'playground' ? ', bấm để làm đổ khối' : '' }}</span>
            <span v-if="i.key === 'core' && modern" class="fact">Xem trang này chạy thế nào</span>
          </span>
        </component>
        <template v-for="side in modern ? row.sides : []" :key="side">
          <HomeBoat
            v-for="(cargo, b) in BOATS"
            :key="b"
            :side="side"
            :offset="b / BOATS.length"
            :cargo="cargo"
            :class="{ 'max-sm:hidden': b === 2 }"
            :style="{ zIndex: row.lane }"
          />
        </template>
      </template>

      <NuxtLink
        v-for="p in past"
        :key="p.slug"
        :to="p.to"
        class="isle past link absolute"
        :class="{ sunk: !reached(p.slug), resting: modern }"
        :inert="!reached(p.slug)"
        :style="{ zIndex: modern ? p.near : p.far, '--dx': p.dx, '--dy': p.dy, ...p.style }"
      >
        <span class="shrink block"><HomeIslandArt :past="p" water class="art" /></span>
        <span class="tag" :class="{ above: !modern && p.slot[0] + p.slot[1] < 0 }" :style="{ '--c': p.color, '--edge': '30%' }">
          <span class="block">{{ p.title }}</span>
          <span class="fact">{{ p.year }}</span>
        </span>
      </NuxtLink>

      <LazySeasonScene v-if="season && modern" :season="season" :shores="shores" />
      <span v-if="eras" :key="rank" class="levelup" aria-hidden="true" />
      <ClientOnly><HomeBottles v-if="harbor && modern" :boat="harbor.me.value" /></ClientOnly>

      <template v-if="harbor && modern">
        <span v-if="buoy" class="buoy" :style="buoy" />
        <HomeSailboat v-for="b in harbor.boats" :key="b.id" :boat="b" :mine="b === harbor.me.value" />
      </template>

      <svg v-for="n in 2" :key="n" viewBox="-10 -8 20 12" class="gull absolute" :class="`gull-${n}`" aria-hidden="true">
        <path d="M-8 -1 Q-4 -6 0 0 Q4 -6 8 -1" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" />
      </svg>
    </div>
  </div>
</template>

<style scoped>
.scene {
  --mx: 0;
  --my: 0;
  transition:
    transform 420ms cubic-bezier(0.5, 0, 0.75, 0),
    opacity 420ms cubic-bezier(0.5, 0, 0.75, 0);
}
.flying {
  transform: scale(2.8);
  opacity: 0;
}
/* Over the roof, wait for it to open, then down through it. */
.entering {
  animation: enter 1000ms forwards;
}
/* Everything else holds still. Pausing is not enough: a paused animation keeps a layer of its own,
   and each would be drawn again at every size. */
.entering :deep(*) {
  animation: none !important;
  will-change: auto !important;
}
.entering .tag,
.entering .gull,
.entering :deep(.boat) {
  display: none;
}
.world {
  transform: translate(calc(var(--mx) * -18px), calc(var(--my) * -12px));
  transition: transform 700ms cubic-bezier(0.16, 1, 0.3, 1);
}

/* Sizes boats in cqw, so moving one is a transform and never a layout. */
.world {
  container-type: inline-size;
}
.navigable {
  cursor: crosshair;
}
.buoy {
  position: absolute;
  width: 3.4%;
  aspect-ratio: 2;
  margin: -0.85% 0 0 -1.7%;
  border: 2px solid #fff;
  border-radius: 50%;
  pointer-events: none;
  animation: buoy 1.1s ease-out infinite;
}

.isle {
  pointer-events: none;
}
.isle :deep(.face),
.tag {
  pointer-events: auto;
}
.link,
.toy {
  cursor: pointer;
  outline: none;
}

.isle {
  transition: opacity 500ms, translate 800ms cubic-bezier(0.16, 1, 0.3, 1), visibility 0s;
}
.sunk {
  visibility: hidden;
  opacity: 0;
  translate: 0 6cqw;
  transition: opacity 350ms, translate 500ms cubic-bezier(0.5, 0, 0.75, 0), visibility 0s 500ms;
}
/* Old islands sail out to the rim once today's take their places. */
.past {
  transition: opacity 500ms, translate 1100ms cubic-bezier(0.16, 1, 0.3, 1), visibility 0s;
}
.shrink {
  transform-origin: 50% 62.2%;
  transition: scale 1100ms cubic-bezier(0.16, 1, 0.3, 1);
}
.resting {
  translate: var(--dx) var(--dy);
}
.resting .shrink {
  scale: v-bind(ISLET_SIZE);
}
/* Lifts the islet over its big neighbours while its label shows; the inline z-index needs beating. */
.resting:hover,
.resting:focus-visible {
  z-index: 1600 !important;
}
.resting .tag {
  top: 72%;
  opacity: 0;
}
.grow-enter-active {
  transition: transform 700ms cubic-bezier(0.16, 1, 0.3, 1), opacity 250ms;
}
.grow-leave-active {
  transition: transform 180ms, opacity 180ms;
}
.grow-enter-from {
  transform: translateY(9%) scale(0.8);
  opacity: 0;
}
.grow-leave-to {
  transform: scale(1.04);
  opacity: 0;
}
.levelup {
  position: absolute;
  /* Over the harbour, which is left of the middle. */
  left: 45.05%;
  top: 50%;
  z-index: 1400;
  width: 30.6%;
  aspect-ratio: 1.75;
  margin: -8.7% 0 0 -15.3%;
  border: 4px solid #fde68a;
  border-radius: 50%;
  opacity: 0;
  pointer-events: none;
  animation: levelup 1.1s cubic-bezier(0.16, 1, 0.3, 1);
}

.rise {
  animation: rise 800ms cubic-bezier(0.16, 1, 0.3, 1) backwards;
  animation-delay: var(--delay);
}
.art {
  transition: transform 450ms cubic-bezier(0.16, 1, 0.3, 1);
}
.link:hover .art,
.link:focus-visible .art {
  transform: translateY(-3%);
}

.tag {
  position: absolute;
  z-index: 1;
  left: 50%;
  top: 95%;
  transform: translateX(-50%);
  white-space: nowrap;
  border-radius: 8px;
  padding: 3px 10px;
  text-align: center;
  font-size: clamp(12px, 1.1vw, 14px);
  font-weight: 600;
  background: rgb(4 10 28 / 0.72);
  color: rgb(241 245 249);
  transition:
    background-color 200ms,
    opacity 200ms;
}
.above {
  top: auto;
  bottom: calc(100% - var(--edge));
}
.link .tag {
  color: var(--c);
}
.quiet {
  opacity: 0;
}
.isle:hover .tag,
.toy:focus-visible .tag,
.link:focus-visible .tag {
  background: rgb(4 10 28 / 0.94);
  opacity: 1;
}
.toy:focus-visible .tag,
.link:focus-visible .tag {
  outline: 2px solid var(--c);
  outline-offset: 3px;
}
.fact {
  position: absolute;
  opacity: 0;
  font-weight: 400;
  color: rgb(226 232 240);
  transition: opacity 200ms;
}
.isle:hover .fact,
.toy:focus-visible .fact,
.link:focus-visible .fact {
  position: static;
  display: block;
  opacity: 1;
}

.gull {
  width: 3.4%;
  z-index: 2000;
  opacity: var(--gull);
  pointer-events: none;
  animation: glide 34s linear infinite;
}
.gull path {
  animation: flap 900ms ease-in-out infinite alternate;
}
.gull-1 {
  left: -6%;
  top: 34%;
}
.gull-2 {
  left: -12%;
  top: 40%;
  width: 2.6%;
  animation-duration: 41s;
  animation-delay: -15s;
}

.paused :deep(*),
.paused * {
  animation-play-state: paused !important;
}

@keyframes enter {
  0% { transform: none; animation-timing-function: cubic-bezier(0.4, 0, 0.2, 1); }
  52% { transform: translate(var(--fly-x), var(--fly-y)) scale(2.6); opacity: 1; animation-timing-function: cubic-bezier(0.5, 0, 0.9, 0.5); }
  78% { opacity: 1; }
  100% { transform: translate(var(--fly-x), var(--fly-y)) scale(5); opacity: 0; }
}
@keyframes rise {
  from {
    transform: translateY(18%);
    opacity: 0;
  }
}
@keyframes levelup {
  from { transform: scale(0.35); opacity: 1; }
  to { transform: scale(1.9); opacity: 0; }
}
@keyframes buoy {
  from { transform: scale(0.4); opacity: 1; }
  to { transform: scale(1.5); opacity: 0; }
}
@keyframes glide {
  to { transform: translate(4600%, -900%); }
}
@keyframes flap {
  from { transform: scaleY(1.1); }
  to { transform: scaleY(0.35); }
}

@media (prefers-reduced-motion: reduce) {
  .rise, .levelup, .buoy, .gull, .gull path {
    animation: none;
  }
  .gull {
    display: none;
  }
  .world, .art, .scene, .isle, .sunk, .past, .shrink {
    transition: none;
  }
}
</style>
