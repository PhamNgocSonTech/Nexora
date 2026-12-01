<script setup lang="ts">
defineProps<{
  slug: string
  title: string
  description: string | null
  techStack: string[] | null
  index: number
}>()
</script>

<template>
  <NuxtLink
    :to="`/portfolio/${slug}`"
    class="group relative block rounded-2xl border border-slate-800 bg-slate-900/40 p-6 transition-all duration-300 hover:border-slate-700 hover:bg-slate-900/80"
  >
    <div class="flex items-start justify-between gap-4">
      <h2
        class="text-xl font-semibold tracking-display text-slate-100 group-hover:text-accent-hi transition-colors"
      >
        {{ title }}
      </h2>
      <Icon
        name="lucide:arrow-up-right"
        class="h-5 w-5 flex-none text-slate-600 transition-all duration-300 group-hover:text-accent-hi group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
      />
    </div>

    <p v-if="description" class="mt-3 text-sm leading-relaxed text-slate-400 max-w-[65ch]">
      {{ description }}
    </p>

    <ul v-if="techStack?.length" class="mt-5 flex flex-wrap gap-1.5">
      <li
        v-for="t in techStack"
        :key="t"
        class="font-mono text-[11px] tracking-tight px-2 py-0.5 rounded-md bg-slate-800/60 text-slate-300"
      >
        {{ t }}
      </li>
    </ul>
  </NuxtLink>
</template>
