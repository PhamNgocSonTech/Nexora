<script setup lang="ts">
const props = defineProps<{ item: PortfolioItem }>()
const island = islandOf(props.item.slug)
</script>

<template>
  <article class="group relative grid grid-cols-[5.5rem_1fr] items-center gap-x-5 py-4 sm:grid-cols-[7rem_1fr_auto] sm:gap-x-8">
    <div class="aspect-[4/3] overflow-hidden rounded-lg bg-slate-900" aria-hidden="true">
      <img
        v-if="item.imageUrl"
        :src="item.imageUrl"
        alt=""
        width="1280"
        height="960"
        loading="lazy"
        class="h-full w-full object-cover object-top"
      />
      <HomeIslandArt v-else-if="island" :island="island" class="still mx-auto max-w-[75%]" />
      <span v-else class="flex h-full items-center justify-center text-slate-500"><Icon name="lucide:archive" class="h-6 w-6" /></span>
    </div>
    <div>
      <h3 class="text-xl font-semibold tracking-tight text-slate-50 transition-colors group-hover:text-accent-hi">
        <NuxtLink :to="`/portfolio/${item.slug}`" class="after:absolute after:inset-0">{{ item.title }}</NuxtLink>
      </h3>
      <p v-if="item.description" class="mt-1 line-clamp-2 max-w-[68ch] leading-relaxed text-slate-400">{{ item.description }}</p>
      <p v-if="item.techStack?.length" class="mt-1.5 text-sm text-slate-300">{{ item.techStack.slice(0, 5).join(', ') }}</p>
    </div>
    <span v-if="item.year" class="tabular hidden text-slate-400 sm:block">{{ item.year }}</span>
  </article>
</template>

<style scoped>
.still :deep(*) {
  animation-play-state: paused;
}
</style>
