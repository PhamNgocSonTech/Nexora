<script setup lang="ts">
defineProps<{ sources: { label: string; url: string }[] }>()
</script>

<template>
  <ul class="flex flex-wrap gap-x-6">
    <li v-for="l in sources" :key="l.url">
      <a :href="l.url" target="_blank" rel="noopener" class="inline-block py-1.5 text-sm text-slate-200 underline decoration-slate-600 underline-offset-4 transition-colors hover:text-accent-hi hover:decoration-accent-hi">{{ l.label }}</a>
    </li>
  </ul>
</template>
