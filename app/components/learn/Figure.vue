<script setup lang="ts">
// The frame around anything to play with. Controls go in the default slot, next to what they change.
defineProps<{ title: string }>()
</script>

<template>
  <figure class="rounded-xl bg-slate-900 p-5 sm:p-7">
    <figcaption class="text-lg font-semibold text-slate-50">{{ title }}</figcaption>
    <slot />
    <p v-if="$slots.says" class="mt-5 min-h-[3.5em] max-w-[62ch] leading-relaxed text-slate-300" aria-live="polite"><slot name="says" /></p>
  </figure>
</template>
