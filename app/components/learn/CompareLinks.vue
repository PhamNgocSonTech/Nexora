<script setup lang="ts">
defineProps<{ compares: { id: string; from: string; to: string; verdict: string }[] }>()
</script>

<template>
  <ul class="divide-y divide-slate-800 border-y border-slate-800">
    <li v-for="c in compares" :key="c.id">
      <NuxtLink :to="`/learn/compare/${c.id}`" class="group grid gap-x-10 gap-y-1 py-5 md:grid-cols-[19rem_minmax(0,1fr)]">
        <span class="text-lg font-medium text-slate-50 transition-colors group-hover:text-accent-hi">
          {{ c.from }} và {{ c.to }}
        </span>
        <span class="max-w-[62ch] leading-relaxed text-slate-300">{{ c.verdict }}</span>
      </NuxtLink>
    </li>
  </ul>
</template>
