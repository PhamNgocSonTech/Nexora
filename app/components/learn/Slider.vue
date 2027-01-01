<script setup lang="ts">
defineProps<{ label: string; min?: number; max: number; shown?: string }>()
const value = defineModel<number>({ required: true })
</script>

<template>
  <label class="block min-w-0">
    <span class="flex items-baseline justify-between gap-4 text-sm">
      <span class="font-mono text-slate-200">{{ label }}</span>
      <span class="tabular font-medium text-slate-50">{{ shown ?? value }}</span>
    </span>
    <input v-model.number="value" type="range" :min="min ?? 0" :max="max" :aria-valuetext="shown" class="slider mt-1 h-8 w-full cursor-pointer">
  </label>
</template>

<style scoped>
.slider {
  appearance: none;
  background: transparent;
}
.slider::-webkit-slider-runnable-track {
  height: 6px;
  border-radius: 3px;
  background: rgb(var(--slate-700));
}
.slider::-moz-range-track {
  height: 6px;
  border-radius: 3px;
  background: rgb(var(--slate-700));
}
.slider::-webkit-slider-thumb {
  appearance: none;
  width: 22px;
  height: 22px;
  margin-top: -8px;
  border-radius: 50%;
  background: rgb(var(--accent));
}
.slider::-moz-range-thumb {
  width: 22px;
  height: 22px;
  border: 0;
  border-radius: 50%;
  background: rgb(var(--accent));
}
.slider:hover::-webkit-slider-thumb {
  background: rgb(var(--accent-hi));
}
</style>
