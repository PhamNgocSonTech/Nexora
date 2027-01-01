<script setup lang="ts">
// Short code where some lines are lit: the ones running, or the ones being talked about.
defineProps<{ lines: string[]; lit?: number[] }>()
</script>

<template>
  <pre class="overflow-x-auto rounded-lg bg-slate-950 py-3 text-[13px] leading-[1.7]" tabindex="0"><code class="block w-max min-w-full"><span
    v-for="(l, i) in lines" :key="i" class="block px-4 transition-colors duration-200"
    :class="lit?.includes(i) ? 'bg-accent/20 text-slate-50' : lit ? 'text-slate-400' : 'text-slate-200'"
  >{{ l || ' ' }}</span></code></pre>
</template>
