<script setup lang="ts">
const props = defineProps<{ name: string }>()
// Belongs to the row, not to the data: exactly what gets left behind with a wrong key.
const note = ref(`của ${props.name}`)
const astray = computed(() => note.value.startsWith('của ') && note.value !== `của ${props.name}`)
</script>

<template>
  <li class="grid grid-cols-[5.5rem_minmax(0,1fr)] items-center gap-3">
    <span class="text-slate-50">{{ name }}</span>
    <input
      v-model="note" :aria-label="`Ghi chú ${name}`" :data-astray="astray"
      class="w-full rounded-md border bg-slate-950 px-3 py-2 text-sm transition-colors"
      :class="astray ? 'border-amber-300 text-amber-300' : 'border-slate-700 text-slate-100'"
    >
  </li>
</template>
