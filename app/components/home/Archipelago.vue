<script setup lang="ts">
import { NuxtLink } from '#components'

const props = defineProps<{ world?: World; harbor?: HarborControls }>()
const world = props.world ?? QUIET_WORLD

const VIEW = { x: -410, y: -440, w: 820, h: 880 }
// Labels above the island, where the one in front would cover them below. Value: their lower edge.
const TAG_ABOVE: Partial<Record<IslandKey, string>> = { core: '10%', crm: '17%', portfolio: '14%', playground: '18%' }
const pct = (n: number, of: number) => `${(n / of) * 100}%`

// Things further down the screen are nearer. Visitors' boats use the same scale.
const depth = (sum: number) => 500 + Math.round(sum * 10)

const all = [CORE, ...ISLANDS]
  .map((island) => {
    const [cx, cy] = iso(island.x, island.y)
    return {
      ...island,
      fact: islandFact(island, world),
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
const BOATS = ['#fb7185', '#fbbf24', '#38bdf8']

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
  if (!props.harbor || !el || (e.target as Element).closest('.link')) return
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

const flight = ref<{ key: IslandKey; origin: string } | null>(null)
async function fly(e: MouseEvent, island: (typeof all)[number]) {
  if (!island.to || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
  e.preventDefault()
  if (calm.value !== 'reduce') {
    flight.value = {
      key: island.key,
      origin: `${pct(island.cx - VIEW.x, VIEW.w)} ${pct(island.cy - 40 - VIEW.y, VIEW.h)}`,
    }
    await new Promise((r) => setTimeout(r, 420))
  }
  await navigateTo(island.to)
}
</script>

<template>
  <div
    ref="scene"
    class="scene relative mx-auto w-full"
    :class="{ paused: !visible, flying: flight }"
    :style="{ aspectRatio: `${VIEW.w} / ${VIEW.h}`, transformOrigin: flight?.origin }"
    @pointermove="tilt"
    @click="sail"
  >
    <div ref="waters" class="world absolute inset-0" :class="{ navigable: harbor?.me.value }">
      <template v-for="(row, n) in rows" :key="n">
        <component
          :is="i.to ? NuxtLink : 'div'"
          v-for="i in row.isles"
          :key="i.key"
          :to="i.to"
          class="isle absolute"
          :class="{ link: i.to }"
          :style="i.style"
          @click="fly($event, i)"
        >
          <span class="rise block">
            <HomeIslandArt :island="i" :world="world" water class="art" />
          </span>
          <span
            class="tag"
            :class="{ above: TAG_ABOVE[i.key], quiet: i.key === 'core' }"
            :style="{ '--c': i.color, '--edge': TAG_ABOVE[i.key] }"
          >
            <span class="block">
              {{ i.name }}
              <span v-if="i.state === 'building'" class="hidden font-normal text-slate-300 sm:inline">đang xây</span>
            </span>
            <span class="fact">{{ i.fact }}</span>
          </span>
        </component>
        <template v-for="side in row.sides" :key="side">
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

      <template v-if="harbor">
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
.link {
  cursor: pointer;
  outline: none;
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
.link:focus-visible .tag {
  background: rgb(4 10 28 / 0.94);
  opacity: 1;
}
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

@keyframes rise {
  from {
    transform: translateY(18%);
    opacity: 0;
  }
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
  .rise, .buoy, .gull, .gull path {
    animation: none;
  }
  .gull {
    display: none;
  }
  .world, .art, .scene {
    transition: none;
  }
}
</style>
