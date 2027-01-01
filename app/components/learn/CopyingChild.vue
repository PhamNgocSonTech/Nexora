<script setup lang="ts">
// The mistake this demo is about, made on purpose.
const props = defineProps<{ sails: number }>()
const emit = defineEmits<{ apart: [boolean] }>()
const mine = ref(props.sails)
watch([mine, () => props.sails], ([a, b]) => emit('apart', a !== b))
</script>

<template>
  <div class="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-md bg-slate-950 p-3">
    <p class="tabular" :class="mine === sails ? 'text-slate-200' : 'text-amber-300'">Con: <strong class="font-semibold" data-child>{{ mine }}</strong></p>
    <LearnButton quiet @click="mine++">Con thêm</LearnButton>
  </div>
</template>
