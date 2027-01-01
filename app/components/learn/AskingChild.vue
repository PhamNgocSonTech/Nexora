<script setup lang="ts">
defineProps<{ sails: number }>()
defineEmits<{ change: [number] }>()
</script>

<template>
  <div class="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-md bg-slate-950 p-3">
    <p class="tabular text-slate-200">Con: <strong class="font-semibold text-slate-50" data-child>{{ sails }}</strong></p>
    <LearnButton quiet @click="$emit('change', sails + 1)">Con thêm</LearnButton>
  </div>
</template>
