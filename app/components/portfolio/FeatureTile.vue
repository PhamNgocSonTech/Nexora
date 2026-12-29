<script setup lang="ts">
const props = defineProps<{ item: PortfolioItem }>()

const island = islandOf(props.item.slug)
const product = productOf(props.item.slug)
</script>

<template>
  <article class="tile group" :style="{ '--c': island?.color ?? '#34d399' }">
    <span class="hill hill-a" />
    <span class="hill hill-b" />
    <div class="relative z-10 max-w-[19rem]">
      <h3 class="text-3xl text-slate-50">
        <NuxtLink :to="`/portfolio/${item.slug}`" class="after:absolute after:inset-0">
          <BrandLogo :product="product" />
        </NuxtLink>
      </h3>
      <p class="mt-5 leading-relaxed text-slate-200">{{ item.description }}</p>
      <p class="mt-5 inline-flex items-center gap-2 text-sm font-medium text-[color:var(--c)]">
        Xem chi tiết
        <Icon name="lucide:arrow-right" class="h-4 w-4 transition-transform group-hover:translate-x-1" />
      </p>
    </div>
    <div v-if="island" class="art"><HomeIslandArt :island="island" /></div>
  </article>
</template>

<style scoped>
.tile {
  position: relative;
  min-height: 31rem;
  overflow: hidden;
  border-radius: 1.25rem;
  padding: 2rem 1.75rem;
  background: color-mix(in oklab, var(--c) 17%, #060814);
  transition: background-color 300ms;
}
.tile:hover {
  background: color-mix(in oklab, var(--c) 23%, #060814);
}
.tile:focus-within {
  outline: 2px solid var(--c);
  outline-offset: 3px;
}
.hill {
  position: absolute;
  aspect-ratio: 1;
  border-radius: 50%;
}
.hill-a {
  width: 88%;
  right: -18%;
  top: 44%;
  background: color-mix(in oklab, var(--c) 27%, #060814);
}
.hill-b {
  width: 62%;
  right: -16%;
  top: 64%;
  background: color-mix(in oklab, var(--c) 40%, #060814);
}
.art {
  position: absolute;
  right: 0;
  bottom: -5%;
  width: min(74%, 24rem);
  pointer-events: none;
  transition: transform 600ms cubic-bezier(0.16, 1, 0.3, 1);
}
.art :deep(*) {
  animation-play-state: paused;
}
.tile:hover .art :deep(*) {
  animation-play-state: running;
}
.tile:hover .art {
  transform: translateY(-2.5%);
}
@media (prefers-reduced-motion: reduce) {
  .art {
    transition: none;
  }
}
</style>
