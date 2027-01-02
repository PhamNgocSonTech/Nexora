<script setup lang="ts">
const props = defineProps<{ island?: Island; past?: PastIsland; world?: World; water?: boolean; open?: boolean; toppled?: boolean; shut?: boolean }>()

const layers = computed(() => (props.past ? pastLayers(props.past) : islandLayers(props.island!, props.world)))
const coast = computed(() => (props.past ? PAST_COAST : coastOf(props.island!, props.world)))
const lift = computed(() => `translate(0 ${-(props.past ? PAST_RISE : riseOf(props.island!, props.world)) * UNIT})`)

// What moves and what stands still go in separate pictures, in the order they are painted. In one
// picture, every ripple would make the browser paint the whole island again.
const moves = (l: Layer) => 'slot' in l || ('cls' in l && /\b(float|blink|drop)\b/.test(l.cls ?? ''))
const sheets = computed(() => {
  const out: { live: boolean; layers: Layer[] }[] = []
  for (const layer of layers.value) {
    const live = moves(layer)
    if (out.at(-1)?.live !== live) out.push({ live, layers: [] })
    out.at(-1)!.layers.push(layer)
  }
  return out
})
const ring = (k: number) => floor(scale(coast.value, k), 0, '').p

const SPARKS = [[-54, -160], [50, -176], [-38, -222], [64, -118], [-68, -98], [30, -228]]
const glowId = useId()
const bud = (x: number, z: number) => iso(x, 0.75, z)
const budL = bud(-1.35, 5.1)
const budR = bud(1.35, 5.1)
</script>

<template>
  <span aria-hidden="true" class="stack" :class="{ open, toppled, shut }">
    <template v-if="water">
      <svg viewBox="-160 -230 320 370" class="sheet quiet shallows">
        <polygon :points="ring(1.34)" class="shelf" opacity="0.22" />
        <polygon :points="ring(1.2)" class="shelf" opacity="0.4" />
      </svg>
      <svg viewBox="-160 -230 320 370" class="sheet quiet foam"><polygon :points="ring(1.1)" /></svg>
      <svg viewBox="-160 -230 320 370" class="sheet quiet foam foam-b"><polygon :points="ring(1.05)" /></svg>
    </template>

    <svg v-for="(sheet, n) in sheets" :key="n" viewBox="-160 -230 320 370" class="sheet" :class="{ live: sheet.live && water }">
      <defs v-if="sheet.layers.some((l) => 'glow' in l)">
        <radialGradient :id="glowId">
          <stop offset="0" stop-color="#ffd27a" stop-opacity="0.75" />
          <stop offset="1" stop-color="#ffd27a" stop-opacity="0" />
        </radialGradient>
      </defs>
      <g :transform="lift">
        <template v-for="(layer, i) in sheet.layers" :key="i">
          <g v-if="'faces' in layer" :class="layer.cls">
            <polygon
              v-for="(f, j) in layer.faces"
              :key="j"
              :points="f.p"
              :class="['face', f.lit ? 'lit' : f.kind]"
              :style="f.lit ? undefined : `--f:${f.f}`"
            />
          </g>

          <g v-else-if="'glow' in layer" class="glow">
            <g v-for="([x, y, r], n) in layer.glow" :key="n" :transform="planeAt(x, y, 0)">
              <circle :r="r" :fill="`url(#${glowId})`" />
            </g>
          </g>

          <g v-else-if="layer.slot === 'beam'" :transform="planeAt(-1.1, -1.2, 6.1)" class="beam">
            <defs>
              <radialGradient id="beam-fade" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="10">
                <stop offset="0" stop-color="#fff3b0" stop-opacity="0.9" />
                <stop offset="1" stop-color="#fef08a" stop-opacity="0" />
              </radialGradient>
            </defs>
            <g class="sweep" :class="{ fast: layer.fast }">
              <path d="M0 0 L10 -2 L10 2 Z" fill="url(#beam-fade)" />
            </g>
          </g>

          <g v-else-if="layer.slot === 'jib'" :transform="planeAt(-2.5, -2.5, 4.75)">
            <g class="slew">
              <rect x="-1.4" y="-0.2" width="5.6" height="0.4" class="face" style="--f:#a3e635" />
              <rect x="-1.5" y="-0.36" width="0.8" height="0.72" class="face" style="--f:#64748b" />
              <circle cx="4" cy="0" r="0.26" class="face" style="--f:#fbbf24" />
            </g>
          </g>

          <g v-else-if="layer.slot === 'crest'" :transform="`translate(${iso(-1.2, -2.5, 0).join(' ')})`">
            <g class="rays">
              <path d="M-8 -150 L-40 -262 L-16 -262 Z M8 -150 L40 -262 L16 -262 Z" fill="url(#crest-ray)" />
            </g>
            <g :transform="planeAt(0, 0, 8.1)" fill="none" stroke="#fcd34d">
              <circle r="1.7" stroke-width="0.11" stroke-dasharray="1.9 0.75" class="halo" />
              <circle r="2.25" stroke-width="0.06" stroke-dasharray="0.5 0.9" class="halo back" />
            </g>
            <g class="float">
              <circle cy="-186" r="42" fill="url(#crest-glow)" />
              <BrandMark x="-29" y="-207" width="58" height="42" />
            </g>
            <path v-for="([x, y], n) in SPARKS" :key="n" :transform="`translate(${x} ${y})`" d="M0 -6 Q0.8 -0.8 6 0 Q0.8 0.8 0 6 Q-0.8 0.8 -6 0 Q-0.8 -0.8 0 -6Z" fill="#fff7d6" class="spark" :style="{ '--n': n }" />
            <defs>
              <radialGradient id="crest-glow">
                <stop offset="0" stop-color="#fffbeb" stop-opacity="0.95" />
                <stop offset="0.45" stop-color="#fde68a" stop-opacity="0.5" />
                <stop offset="1" stop-color="#fbbf24" stop-opacity="0" />
              </radialGradient>
              <linearGradient id="crest-ray" x1="0" y1="1" x2="0" y2="0">
                <stop offset="0" stop-color="#fde68a" stop-opacity="0.55" />
                <stop offset="1" stop-color="#c4b5fd" stop-opacity="0" />
              </linearGradient>
            </defs>
          </g>

          <g v-else class="buds">
            <g :transform="planeAt(0, 0.75, 4.5)" fill="none" stroke="#fff1f2" stroke-width="0.12">
              <circle v-for="n in 3" :key="n" r="3.4" class="ring" :style="{ '--n': n }" />
            </g>
            <g v-for="(b, n) in [budL, budR]" :key="n" class="float" :style="{ animationDelay: `${-n * 1.6}s` }">
              <g :transform="`translate(${b[0]} ${b[1]}) scale(${n ? -1 : 1} 1)`">
                <ellipse cx="11" cy="13" rx="8.5" ry="7.5" class="face" style="--f:#3f3b49" transform="rotate(38 11 13)" />
                <ellipse cx="15" cy="17" rx="6" ry="5" class="face" style="--f:#211e29" transform="rotate(38 15 17)" />
                <circle r="16" class="face" style="--f:#8f8998" />
                <path d="M-16 0 A16 16 0 0 1 10 -12.5 A19 19 0 0 0 -11 11.6 A16 16 0 0 1 -16 0Z" class="face" style="--f:#d9d4de" />
                <circle cx="1" cy="0" r="5" class="face" style="--f:#5b5665" />
              </g>
            </g>
          </g>
        </template>
      </g>
    </svg>
    <!-- What an occasion adds, standing on the island. -->
    <svg v-if="$slots.default" viewBox="-160 -230 320 370" class="sheet quiet">
      <g :transform="lift"><slot /></g>
    </svg>
  </span>
</template>

<style scoped>
/* Weak on purpose: whoever places an island decides its position and size. */
:where(.stack) {
  position: relative;
  display: block;
  width: 100%;
  aspect-ratio: 320 / 370;
}
.sheet {
  position: absolute;
  inset: 0;
  display: block;
  width: 100%;
  height: 100%;
  overflow: visible;
}
.quiet {
  pointer-events: none;
}
.live {
  will-change: transform;
}
.face {
  --paint: color-mix(in oklab, var(--f), var(--amb) var(--amb-amt));
  fill: var(--paint);
  stroke: var(--paint);
  stroke-width: 0.6;
  stroke-linejoin: round;
}
.slew .face {
  stroke: none;
}
.lit {
  --paint: var(--lit);
}
.glow,
.beam {
  pointer-events: none;
}
.shelf {
  fill: var(--shelf);
}
.foam {
  /* Around the middle of the island, which is 0,0 in the drawing. */
  transform-origin: 50% 62.16%;
  animation: foam 5s ease-in-out infinite alternate;
}
.foam polygon {
  fill: none;
  stroke: var(--foam);
  stroke-width: 2.4;
  stroke-linejoin: round;
}
.foam-b {
  animation-delay: -2.5s;
}
.foam-b polygon {
  stroke-width: 1.6;
}
.glow {
  opacity: var(--glow);
}
.beam {
  opacity: var(--beam);
}
/* The painted sea (HomeWater) has shallows and foam of its own. */
.live-water .shallows,
.live-water .foam {
  display: none;
}
/* Each half slides along the building's length, as the ground plane draws it. */
.roof {
  transition: transform 620ms cubic-bezier(0.5, 0, 0.2, 1), opacity 260ms 360ms;
}
.open .roof {
  opacity: 0;
}
.open .roof-l {
  transform: translate(-60px, -58px);
}
.open .roof-r {
  transform: translate(64px, 14px);
}
/* The earbuds sink into the case, then the lid comes down over them; opening runs it backwards. */
.buds {
  transition: transform 320ms cubic-bezier(0.16, 1, 0.3, 1) 260ms, opacity 160ms 260ms;
}
.lid-up {
  transform-box: fill-box;
  transform-origin: 50% 100%;
  transition: transform 260ms cubic-bezier(0.16, 1, 0.3, 1) 120ms, opacity 1ms 120ms;
}
.lid-down {
  opacity: 0;
  transform: translateY(-26px);
  transition: transform 200ms, opacity 120ms;
}
.shut .buds {
  opacity: 0;
  transform: translateY(64px);
  transition: transform 320ms cubic-bezier(0.5, 0, 0.75, 0), opacity 120ms 220ms;
}
.shut .lid-up {
  opacity: 0;
  transform: scaleY(0.1);
  transition: transform 220ms cubic-bezier(0.5, 0, 0.75, 0) 260ms, opacity 1ms 470ms;
}
.shut .lid-down {
  opacity: 1;
  transform: none;
  transition: transform 240ms cubic-bezier(0.16, 1, 0.3, 1) 440ms, opacity 80ms 440ms;
}
/* A cube seen this way looks like a cube again after every third of a turn, so it can roll flat. */
.drop {
  transform-box: fill-box;
  transform-origin: center;
}
.toppled .drop {
  animation: topple 900ms forwards;
}
.toppled .site {
  animation: jolt 420ms 560ms cubic-bezier(0.16, 1, 0.3, 1);
}
.blink {
  animation: blink 2.4s steps(1) infinite;
}
.blink-b {
  animation-delay: -1.1s;
}
.float {
  animation: float 3.6s ease-in-out infinite alternate;
}
.late {
  animation-delay: -1.8s;
}
.halo {
  animation: spin 14s linear infinite;
}
.halo.back {
  animation-direction: reverse;
  animation-duration: 20s;
}
.rays {
  animation: rays 4s ease-in-out infinite alternate;
}
.spark {
  animation: spark 2.6s ease-in-out infinite;
  animation-delay: calc(var(--n) * -0.43s);
}
.sweep {
  animation: spin 11s linear infinite;
}
.sweep.fast {
  animation-duration: 4s;
}
.slew {
  animation: slew 9s cubic-bezier(0.65, 0, 0.35, 1) infinite alternate;
}
.ring {
  animation: ring 3.6s cubic-bezier(0.16, 1, 0.3, 1) infinite;
  animation-delay: calc(var(--n) * -1.2s);
}
.drop {
  animation: drop 5s cubic-bezier(0.16, 1, 0.3, 1) infinite;
}

@keyframes foam {
  from { transform: scale(0.985); opacity: 0.85; }
  to { transform: scale(1.05); opacity: 0.25; }
}
@keyframes blink {
  0%, 60% { opacity: 1; }
  61%, 100% { opacity: 0.25; }
}
@keyframes float {
  from { transform: translateY(3px); }
  to { transform: translateY(-7px); }
}
@keyframes spin {
  to { transform: rotate(360deg); }
}
@keyframes rays {
  from { opacity: 0.45; }
  to { opacity: 0.95; }
}
@keyframes spark {
  0%, 100% { opacity: 0; }
  50% { opacity: 1; }
}
@keyframes slew {
  from { transform: rotate(-38deg); }
  to { transform: rotate(22deg); }
}
@keyframes ring {
  from { transform: scale(0.25); opacity: 0.9; }
  to { transform: scale(1.1); opacity: 0; }
}
@keyframes topple {
  0% { transform: none; animation-timing-function: cubic-bezier(0.3, 0, 0.7, 0.6); }
  25% { transform: translate(-12px, -10px) rotate(-40deg); animation-timing-function: cubic-bezier(0.5, 0, 0.9, 0.7); }
  68% { transform: translate(-42px, 105.6px) rotate(-210deg); animation-timing-function: ease-out; }
  84% { transform: translate(-46px, 94px) rotate(-228deg); animation-timing-function: ease-in; }
  100% { transform: translate(-49.5px, 105.6px) rotate(-240deg); }
}
@keyframes jolt {
  30% { transform: translateY(-7px); }
}
@keyframes drop {
  0% { transform: translateY(-34px); opacity: 0; }
  8% { opacity: 1; }
  28%, 88% { transform: none; opacity: 1; }
  100% { transform: none; opacity: 0; }
}

[data-motion='off'] .toppled .drop { transform: translate(-49.5px, 105.6px) rotate(-240deg); }
[data-motion='off'] .sweep { transform: rotate(-20deg); }
[data-motion='off'] .ring { transform: scale(calc(var(--n) * 0.3)); opacity: 0.4; }
@media (prefers-reduced-motion: reduce) {
  .foam, .blink, .float, .halo, .rays, .spark, .sweep, .slew, .ring, .drop {
    animation: none;
  }
  .buds, .lid-up, .lid-down, .shut .buds, .shut .lid-up, .shut .lid-down {
    transition: none;
  }
  .toppled .drop, .toppled .site { animation: none; }
  .toppled .drop { transform: translate(-49.5px, 105.6px) rotate(-240deg); }
  .sweep { transform: rotate(-20deg); }
  .ring { transform: scale(calc(var(--n) * 0.3)); opacity: 0.4; }
}
</style>
