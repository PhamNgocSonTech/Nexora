<script setup lang="ts">
const x = ref(10)
defineExpose({ set: (now: number) => (x.value = now), read: () => x.value })
</script>

<template>
  <div>
    <LearnSeaStrip color="#fb923c" :at="x" />
    <p class="tabular mt-3 text-sm text-slate-300">Màn hình đang vẽ: <strong class="font-semibold text-slate-50" data-screen="ref">{{ x }}</strong></p>
  </div>
</template>
