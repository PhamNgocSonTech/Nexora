<script setup lang="ts">
defineProps<{ mono?: boolean }>()

const id = useId()
// The N is solid. Two faint hooks carry its legs back to the centre and hint at an infinity sign.
const N = 'M8.5 55.5 V17.5 A9 9 0 0 1 23.98 11.25 L64.02 52.75 A9 9 0 0 0 79.5 46.5 V8.5'
const FRONT = 'M8.5 32 V17.5 A9 9 0 0 1 23.98 11.25 L64.02 52.75 A9 9 0 0 0 79.5 46.5 V32'
const LEG_LEFT = 'M8.5 31 V55.5'
const LEG_RIGHT = 'M79.5 33 V8.5'
const HOOK_LEFT = 'M8.5 46.5 A9 9 0 0 0 23.98 52.75 L44 32'
const HOOK_RIGHT = 'M79.5 17.5 A9 9 0 0 0 64.02 11.25 L44 32'
</script>

<template>
  <svg viewBox="0 0 88 64" fill="none" stroke-width="15" aria-hidden="true">
    <defs>
      <radialGradient :id="`${id}-v`" gradientUnits="userSpaceOnUse" cx="44" cy="32" r="36">
        <stop offset="0.2" stop-color="#fff" stop-opacity="0.22" />
        <stop offset="1" stop-color="#fff" stop-opacity="0.5" />
      </radialGradient>
      <mask :id="`${id}-m`" maskUnits="userSpaceOnUse" x="0" y="0" width="88" height="64">
        <rect width="88" height="64" :fill="`url(#${id}-v)`" />
        <path :d="N" stroke="#000" stroke-linecap="round" :stroke-width="mono ? 18 : 15" />
      </mask>
      <template v-if="!mono">
        <linearGradient :id="`${id}-f`" gradientUnits="userSpaceOnUse" x1="0" y1="1" x2="0" y2="63">
          <stop offset="0" stop-color="#cdb6ff" />
          <stop offset="0.5" stop-color="#8a5cff" />
          <stop offset="1" stop-color="#5a36f0" />
        </linearGradient>
        <linearGradient :id="`${id}-l`" gradientUnits="userSpaceOnUse" x1="0" y1="32" x2="0" y2="63">
          <stop offset="0" stop-color="#8a5cff" />
          <stop offset="0.55" stop-color="#4b5cff" />
          <stop offset="1" stop-color="#3f7dff" />
        </linearGradient>
        <linearGradient :id="`${id}-r`" gradientUnits="userSpaceOnUse" x1="0" y1="32" x2="0" y2="1">
          <stop offset="0" stop-color="#8a5cff" />
          <stop offset="0.45" stop-color="#4a78ff" />
          <stop offset="1" stop-color="#36cbff" />
        </linearGradient>
      </template>
    </defs>

    <g :mask="`url(#${id}-m)`">
      <path :d="HOOK_LEFT" :stroke="mono ? 'currentColor' : `url(#${id}-l)`" />
      <path :d="HOOK_RIGHT" :stroke="mono ? 'currentColor' : `url(#${id}-r)`" />
    </g>
    <path v-if="mono" :d="N" stroke="currentColor" stroke-linecap="round" />
    <template v-else>
      <path :d="LEG_LEFT" :stroke="`url(#${id}-l)`" stroke-linecap="round" />
      <path :d="LEG_RIGHT" :stroke="`url(#${id}-r)`" stroke-linecap="round" />
      <path :d="FRONT" :stroke="`url(#${id}-f)`" />
    </template>
  </svg>
</template>
