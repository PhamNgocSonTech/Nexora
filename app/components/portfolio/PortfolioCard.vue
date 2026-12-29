<script setup lang="ts">
defineProps<{ item: PortfolioItem }>()
</script>

<template>
  <article class="group relative">
    <div class="aspect-[4/3] overflow-hidden rounded-2xl bg-slate-900">
      <img
        v-if="item.imageUrl"
        :src="item.imageUrl"
        alt=""
        width="1280"
        height="960"
        loading="lazy"
        class="h-full w-full object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.04] motion-reduce:transition-none"
      />
      <span v-else class="flex h-full items-end p-6 text-3xl font-semibold tracking-display text-slate-500">
        {{ item.title }}
      </span>
    </div>
    <div class="mt-4 flex items-baseline justify-between gap-4">
      <h3 class="text-xl font-semibold tracking-tight text-slate-50 transition-colors group-hover:text-accent-hi">
        <NuxtLink :to="`/portfolio/${item.slug}`" class="after:absolute after:inset-0 after:rounded-2xl">
          {{ item.title }}
        </NuxtLink>
      </h3>
      <span v-if="item.year" class="tabular text-sm text-slate-400">{{ item.year }}</span>
    </div>
    <p v-if="item.description" class="mt-2 line-clamp-2 leading-relaxed text-slate-400">{{ item.description }}</p>
    <ul v-if="item.techStack?.length" class="mt-3 flex flex-wrap gap-x-3 gap-y-1 text-sm text-slate-300">
      <li v-for="t in item.techStack.slice(0, 4)" :key="t">{{ t }}</li>
    </ul>
  </article>
</template>
