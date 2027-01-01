<script setup lang="ts">
defineProps<{ quiet?: boolean }>()
</script>

<template>
  <button
    type="button" class="rounded-lg px-4 py-2.5 text-sm font-medium transition-colors disabled:opacity-50"
    :class="quiet ? 'border border-slate-600 text-slate-100 enabled:hover:border-slate-400' : 'bg-accent text-slate-950 enabled:hover:bg-accent-hi'"
  >
    <slot />
  </button>
</template>
