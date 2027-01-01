<script setup lang="ts">
defineProps<{ kind: Weather['kind'] }>()
</script>

<template>
  <!-- Gloom lies on the sea, under the islands, so their lights stay bright. Rain falls over them. -->
  <div v-if="kind !== 'clear'" class="weather low" :class="kind" aria-hidden="true">
    <span class="gloom" />
    <span class="shadow a" />
    <span class="shadow b" />
  </div>
  <div v-if="kind === 'drizzle' || kind === 'rain' || kind === 'storm'" class="weather" aria-hidden="true">
    <span class="rain" />
    <span v-if="kind !== 'drizzle'" class="rain near" />
    <span v-if="kind === 'storm'" class="flash" />
  </div>
</template>

<style scoped>
.weather,
.weather span {
  position: absolute;
  inset: 0;
  pointer-events: none;
}
.weather {
  z-index: 11;
  overflow: hidden;
}
.weather.low {
  z-index: 1;
}
.gloom {
  background: rgb(8 14 34);
  opacity: 0.1;
}
.rain .gloom {
  opacity: 0.24;
}
.storm .gloom {
  opacity: 0.4;
}
.weather .shadow {
  inset: auto;
  border-radius: 50%;
  background: radial-gradient(closest-side, rgb(3 8 24 / 0.34) 30%, transparent 96%);
  animation: pass 70s linear infinite;
}
.weather .a {
  left: -40%;
  top: 8%;
  width: 34rem;
  height: 12rem;
}
.weather .b {
  left: -55%;
  top: 48%;
  width: 46rem;
  height: 15rem;
  animation-duration: 95s;
  animation-delay: -48s;
}
/* One tile taller and wider than the sky, sliding by exactly one tile. */
.weather span.rain {
  inset: -160px -60px 0 0;
  opacity: 0.35;
  background: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='60' height='160' stroke='%23dbeafe' stroke-width='1.3' stroke-linecap='round'%3E%3Cpath d='M20 6l-6 16M50 52l-6 16M30 96l-6 16M56 130l-5 13M8 66l-4 11'/%3E%3C/svg%3E");
  animation: fall 0.75s linear infinite;
}
.weather span.near {
  background-size: 96px 256px;
  inset: -256px -96px 0 0;
  opacity: 0.45;
  animation: fall-near 0.7s linear infinite;
}
.flash {
  background: #e0e7ff;
  opacity: 0;
  animation: flash 11s linear infinite;
}
/* On the light sea clouds only dim the water, and rain has to be darker than it. */
.light .gloom {
  background: rgb(71 100 140);
  opacity: 0.08;
}
.light .rain .gloom {
  opacity: 0.16;
}
.light .storm .gloom {
  opacity: 0.28;
}
.light .weather .shadow {
  background: radial-gradient(closest-side, rgb(50 84 130 / 0.16) 30%, transparent 96%);
}
.light .weather span.rain {
  filter: brightness(0.55);
}
@keyframes pass {
  to { transform: translateX(260vw); }
}
@keyframes fall {
  to { transform: translate(-60px, 160px); }
}
@keyframes fall-near {
  to { transform: translate(-96px, 256px); }
}
@keyframes flash {
  0%, 91%, 93.5%, 100% { opacity: 0; }
  92% { opacity: 0.32; }
  94% { opacity: 0.18; }
}
@media (prefers-reduced-motion: reduce) {
  .weather span {
    animation: none;
  }
}
</style>
