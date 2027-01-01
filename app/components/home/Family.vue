<script setup lang="ts">
import { NuxtLink } from '#components'

const tiles = ISLANDS.map((island) => ({ island, product: productOf(island.key)! }))
</script>

<template>
  <ul class="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
    <!-- Seven tiles: the first takes two places, so no row ends short. -->
    <li v-for="{ island, product } in tiles" :key="island.key" class="sm:first:col-span-2">
      <component
        :is="island.to ? NuxtLink : 'div'"
        :to="island.to"
        class="tile dark-scene h-72"
        :style="{ '--c': product.color }"
      >
        <span class="hill hill-a" />
        <span class="hill hill-b" />
        <span class="art"><HomeIslandArt :island="island" /></span>
        <span class="relative block">
          <BrandLogo :product="product" class="text-2xl text-slate-50" />
          <span class="mt-4 block text-sm text-slate-200">{{ product.motto }}</span>
        </span>
      </component>
    </li>
  </ul>
</template>

<style scoped>
.tile {
  position: relative;
  display: block;
  overflow: hidden;
  border-radius: 1.25rem;
  padding: 1.6rem 1.5rem;
  background: color-mix(in oklab, var(--c) 17%, #060814);
  transition: background-color 300ms;
}
a.tile:hover {
  background: color-mix(in oklab, var(--c) 23%, #060814);
}
.hill {
  position: absolute;
  aspect-ratio: 1;
  border-radius: 50%;
}
.hill-a {
  width: 85%;
  right: -24%;
  top: 34%;
  background: color-mix(in oklab, var(--c) 27%, #060814);
}
.hill-b {
  width: 62%;
  right: -20%;
  top: 58%;
  background: color-mix(in oklab, var(--c) 40%, #060814);
}
.art {
  position: absolute;
  right: -7%;
  bottom: -13%;
  width: min(66%, 17rem);
  transition: transform 600ms cubic-bezier(0.16, 1, 0.3, 1);
}
/* Tiles rest still and wake up under the pointer, so only the hero moves on its own. */
.art :deep(*) {
  animation-play-state: paused;
}
.tile:hover .art :deep(*),
.tile:focus-visible .art :deep(*) {
  animation-play-state: running;
}
a.tile:hover .art {
  transform: translate(-3%, -5%);
}
@media (prefers-reduced-motion: reduce) {
  .art {
    transition: none;
  }
}
</style>
