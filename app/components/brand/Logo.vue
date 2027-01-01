<script setup lang="ts">
// Everything is sized in em, so callers scale the whole lockup with font-size.
defineProps<{ product?: Product; mono?: boolean; onLight?: boolean }>()
</script>

<template>
  <span class="logo" :class="{ mono }" :style="product && !mono ? { '--ink': onLight ? product.ink : product.color, '--ink-light': product.ink } : undefined">
    <BrandMark :mono="mono" class="mark" />
    <template v-if="product">
      <span class="rule" aria-hidden="true" />
      <span class="script">
        <span class="sr-only">Nexora </span>{{ product.name }}
        <svg viewBox="0 0 120 14" class="swash" aria-hidden="true">
          <path :d="product.stroke" />
        </svg>
      </span>
    </template>
    <span v-else class="word">NEXORA</span>
  </span>
</template>

<style scoped>
.logo {
  display: inline-flex;
  align-items: center;
  white-space: nowrap;
  line-height: 1;
}
.mark {
  width: 1.7em;
  flex: none;
}
.word {
  margin-left: 0.5em;
  font-family: 'Outfit', 'Inter', sans-serif;
  font-weight: 600;
  letter-spacing: 0.06em;
}
.rule {
  width: 1px;
  height: 1.25em;
  margin: 0 0.5em 0 0.55em;
  background: currentColor;
  opacity: 0.3;
}
.script {
  position: relative;
  padding-bottom: 0.18em;
  font-family: 'Oooh Baby', cursive;
  font-size: 1.5em;
  line-height: 1.05;
  color: var(--ink, currentColor);
  -webkit-text-stroke: 0.032em currentColor;
}
.light .logo:not(.dark-scene *) .script {
  color: var(--ink-light, currentColor);
}
.swash {
  position: absolute;
  left: 0;
  bottom: -0.06em;
  width: 100%;
  overflow: visible;
}
.swash path {
  fill: none;
  stroke: currentColor;
  stroke-width: 0.075em;
  vector-effect: non-scaling-stroke;
  stroke-linecap: round;
  stroke-linejoin: round;
}
</style>
