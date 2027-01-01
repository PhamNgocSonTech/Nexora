<script setup lang="ts">
// A plain variable, drawn once. Keep this component free of anything reactive.
let x = 10
defineExpose({ set: (now: number) => (x = now), read: () => x })
</script>

<template>
  <div>
    <LearnSeaStrip color="#94a3b8" :at="x" />
    <p class="tabular mt-3 text-sm text-slate-300">Màn hình đang vẽ: <strong class="font-semibold text-slate-50" data-screen="plain">{{ x }}</strong></p>
  </div>
</template>
