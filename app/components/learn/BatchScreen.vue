<script setup lang="ts">
defineProps<{ speed: number }>()
const emit = defineEmits<{ drawn: [] }>()
onUpdated(() => emit('drawn'))
</script>

<template>
  <strong class="tabular text-2xl font-semibold text-slate-50">{{ speed }}</strong>
</template>
