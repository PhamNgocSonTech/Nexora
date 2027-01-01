<script setup lang="ts" generic="T extends string | number | boolean">
// One choice out of a few. The chosen one keeps the accent colour.
defineProps<{ label: string; options: { value: T; text: string }[]; code?: boolean }>()
const value = defineModel<T>({ required: true })
</script>

<template>
  <div class="flex max-w-full flex-wrap gap-1 rounded-lg bg-slate-950 p-1 sm:w-fit" role="group" :aria-label="label">
    <button
      v-for="o in options" :key="String(o.value)" type="button" :aria-pressed="o.value === value"
      class="rounded-md px-3.5 py-2 text-left text-sm font-medium transition-colors"
      :class="[o.value === value ? 'bg-accent text-slate-950' : 'text-slate-300 hover:text-slate-50', code && 'font-mono']"
      @click="value = o.value"
    >
      {{ o.text }}
    </button>
  </div>
</template>
